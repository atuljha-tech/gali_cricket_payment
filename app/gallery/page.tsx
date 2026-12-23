import GalleryClient from './GalleryClient'
import dbConnect from '@/lib/mongodb'
import GalleryPhoto from '@/models/GalleryPhoto'

export const dynamic = 'force-dynamic'

export default async function GalleryPage() {
  let initialData: {
    photos: Array<{
      _id: string
      thumbnailUrl: string
      publicId?: string
      uploadedAt: string
      uploaderName?: string
    }>
    total: number
    pages: number
  } | undefined

  try {
    await dbConnect()
    const limit = 12
    const [rawPhotos, total] = await Promise.all([
      GalleryPhoto.find({})
        .sort({ uploadedAt: -1 })
        .limit(limit)
        .select('thumbnailUrl thumbnail publicId uploadedAt uploaderName')
        .lean<Array<Record<string, unknown>>>(),
      GalleryPhoto.countDocuments(),
    ])

    const photos = rawPhotos
      .map(p => ({
        _id:          String(p._id),
        thumbnailUrl: (p.thumbnailUrl || p.thumbnail || '') as string,
        publicId:     (p.publicId || '') as string,
        uploadedAt:   p.uploadedAt instanceof Date ? p.uploadedAt.toISOString() : String(p.uploadedAt || ''),
        uploaderName: (p.uploaderName || 'Anonymous') as string,
      }))
      .filter(p => p.thumbnailUrl !== '')

    if (photos.length > 0 || total === 0) {
      initialData = { photos, total, pages: Math.ceil(total / limit) }
    }
  } catch (err) {
    console.error('[gallery/page] SSR prefetch error:', err)
  }

  return <GalleryClient initialData={initialData} />
}
