import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import GalleryPhoto from '@/models/GalleryPhoto'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

// Shrink a base64 data-URL to a tiny thumbnail using Sharp (server-side only)
async function makeThumb(dataUrl: string): Promise<string> {
  try {
    const sharp = (await import('sharp')).default
    const base64 = dataUrl.split(',')[1]
    if (!base64) return dataUrl
    const buf = Buffer.from(base64, 'base64')
    const thumb = await sharp(buf)
      .resize(300, 300, { fit: 'cover', position: 'centre' })
      .jpeg({ quality: 60, progressive: true })
      .toBuffer()
    return `data:image/jpeg;base64,${thumb.toString('base64')}`
  } catch {
    return dataUrl
  }
}

function withCors(res: NextResponse) {
  res.headers.set('Access-Control-Allow-Origin', '*')
  res.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  return res
}

function jsonResponse(payload: unknown, status = 200) {
  const res = NextResponse.json(payload, { status })
  return withCors(res)
}

// ── GET /api/gallery ─────────────────────────────────────────────────────────
// Returns ONLY thumbnails for the grid (keeps payload ~500 KB instead of ~12 MB).
// Full-resolution images are fetched on demand via GET /api/gallery/[id].
export async function GET(req: NextRequest) {
  try {
    await dbConnect()
    const { searchParams } = new URL(req.url)
    const page  = Math.max(1, parseInt(searchParams.get('page') || '1'))
    const limit = 12

    const [rawPhotos, total] = await Promise.all([
      GalleryPhoto.find({})
        .sort({ uploadedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select('thumbnailUrl thumbnail publicId uploadedAt uploaderName')
        .lean<Array<Record<string, unknown>>>(),
      GalleryPhoto.countDocuments(),
    ])

    // Only fetch full images for legacy docs that somehow don't have a stored thumbnail yet
    const missingIds = rawPhotos
      .filter(p => !(p.thumbnailUrl || p.thumbnail))
      .map(p => p._id)

    const fallbackMap = new Map<string, string>()
    if (missingIds.length > 0) {
      const missingDocs = await GalleryPhoto.find({ _id: { $in: missingIds } })
        .select('imageUrl image url imageData')
        .lean<Array<Record<string, unknown>>>()

      await Promise.all(
        missingDocs.map(async doc => {
          const fullUrl = (doc.imageUrl || doc.image || doc.url || doc.imageData || '') as string
          if (!fullUrl) return
          let gridUrl = fullUrl
          if (fullUrl.startsWith('http')) {
            gridUrl = fullUrl.replace('/upload/', '/upload/w_300,h_300,c_fill,q_60,f_auto/')
          } else if (fullUrl.startsWith('data:')) {
            gridUrl = await makeThumb(fullUrl)
            if (gridUrl !== fullUrl) {
              GalleryPhoto.findByIdAndUpdate(doc._id, { thumbnailUrl: gridUrl }).exec().catch(() => {})
            }
          }
          fallbackMap.set(String(doc._id), gridUrl)
        })
      )
    }

    const photos = rawPhotos
      .map(p => {
        const thumb = (p.thumbnailUrl || p.thumbnail || fallbackMap.get(String(p._id)) || '') as string
        return {
          _id:          String(p._id),
          thumbnailUrl: thumb,
          publicId:     (p.publicId || '') as string,
          uploadedAt:   p.uploadedAt instanceof Date ? p.uploadedAt.toISOString() : String(p.uploadedAt || ''),
          uploaderName: (p.uploaderName || 'Anonymous') as string,
        }
      })
      .filter(p => p.thumbnailUrl !== '')

    const res = jsonResponse({ photos, total, page, pages: Math.ceil(total / limit) })
    res.headers.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300')
    return res
  } catch (err) {
    console.error('[gallery] GET error:', err)
    return jsonResponse({ error: 'Server error' }, 500)
  }
}

export async function OPTIONS() {
  return jsonResponse({}, 200)
}

// ── POST /api/gallery ─────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    await dbConnect()

    const body = await req.json().catch(() => null)
    if (!body) return jsonResponse({ error: 'Invalid request body' }, 400)

    const { image, uploaderName } = body
    const name = typeof uploaderName === 'string' ? uploaderName.trim() : ''

    if (typeof image !== 'string' || !image || !image.startsWith('data:image/')) {
      return jsonResponse({ error: 'Valid base64 image required' }, 400)
    }

    const thumbnailUrl = await makeThumb(image)

    const photo = await GalleryPhoto.create({
      image,
      imageUrl: image,
      thumbnailUrl,
      uploaderName: name || 'Anonymous',
      uploadedAt: new Date(),
    })

    return jsonResponse({
      photo: {
        _id: photo._id,
        thumbnailUrl: photo.thumbnailUrl,
        uploadedAt: photo.uploadedAt,
        uploaderName: photo.uploaderName,
      },
    }, 201)
  } catch (err) {
    console.error('[gallery] POST error:', err)
    return jsonResponse({ error: 'Upload failed' }, 500)
  }
}
