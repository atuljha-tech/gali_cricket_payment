import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import GalleryPhoto from '@/models/GalleryPhoto'
import { verifyRequestToken } from '@/lib/auth'

export const dynamic = 'force-dynamic'

// ── GET /api/gallery/[id] ────────────────────────────────────────────────────
// Fetches the full-resolution image for a single photo on demand (used by Lightbox)
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect()
    const photo = await GalleryPhoto.findById(params.id)
      .select('imageUrl image url imageData thumbnailUrl')
      .lean<Record<string, unknown> | null>()

    if (!photo) {
      return NextResponse.json({ error: 'Photo not found' }, { status: 404 })
    }

    const fullUrl = (photo.imageUrl || photo.image || photo.url || photo.imageData || photo.thumbnailUrl || '') as string
    const res = NextResponse.json({ url: fullUrl })
    res.headers.set('Cache-Control', 'public, max-age=3600, s-maxage=3600')
    return res
  } catch (err) {
    console.error('[gallery/[id]] GET error:', err)
    return NextResponse.json({ error: 'Failed to load photo' }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = verifyRequestToken(req)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    await dbConnect()
    const { id } = params

    const photo = await GalleryPhoto.findByIdAndDelete(id)
    if (!photo) {
      return NextResponse.json({ error: 'Photo not found' }, { status: 404 })
    }

    return NextResponse.json({ message: 'Photo deleted successfully' })
  } catch (err) {
    console.error('Delete error:', err)
    return NextResponse.json({ error: 'Delete failed' }, { status: 500 })
  }
}
