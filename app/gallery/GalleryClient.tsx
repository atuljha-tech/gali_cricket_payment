'use client'
import { useEffect, useState, useRef, useCallback } from 'react'
import AdminLayout from '@/components/AdminLayout'
import Link from 'next/link'
import {
  Upload, X, Image as ImageIcon, Loader2,
  Camera, Star, Trophy, ArrowLeft,
  ChevronLeft, ChevronRight, Trash2
} from 'lucide-react'

interface Photo {
  _id: string
  url?: string
  thumbnailUrl: string
  uploadedAt: string
  uploaderName?: string
}

// Cache full-res URLs in memory so revisiting a photo in the lightbox is instant
const fullImageCache = new Map<string, string>()

function Lightbox({
  photos, index, onClose, onNav, isAdmin, onDelete,
}: {
  photos: Photo[]
  index: number
  onClose: () => void
  onNav: (i: number) => void
  isAdmin: boolean
  onDelete: (id: string) => void
}) {
  const photo   = photos[index]
  const hasPrev = index > 0
  const hasNext = index < photos.length - 1
  const [deleting,   setDeleting]   = useState(false)
  const [isVisible,  setIsVisible]  = useState(false)
  const [imgSrc,     setImgSrc]     = useState(photo.url || fullImageCache.get(photo._id) || photo.thumbnailUrl)
  const [loadingHd,  setLoadingHd]  = useState(false)
  const touchStartX = useRef(0)

  useEffect(() => { setIsVisible(true) }, [])

  useEffect(() => {
    const cached = photo.url || fullImageCache.get(photo._id)
    if (cached) {
      setImgSrc(cached)
      setLoadingHd(false)
      return
    }

    setImgSrc(photo.thumbnailUrl)
    let cancelled = false
    setLoadingHd(true)

    fetch(`/api/gallery/${photo._id}`)
      .then(r => r.ok ? r.json() : null)
      .then(d => {
        if (cancelled || !d?.url) return
        fullImageCache.set(photo._id, d.url)
        const img = new window.Image()
        img.onload = () => {
          if (!cancelled) {
            setImgSrc(d.url)
            setLoadingHd(false)
          }
        }
        img.onerror = () => { if (!cancelled) setLoadingHd(false) }
        img.src = d.url
      })
      .catch(() => { if (!cancelled) setLoadingHd(false) })

    return () => { cancelled = true }
  }, [photo._id, photo.url, photo.thumbnailUrl])

  const handleClose = useCallback(() => {
    setIsVisible(false)
    setTimeout(onClose, 200)
  }, [onClose])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape')      handleClose()
      if (e.key === 'ArrowLeft'  && hasPrev) onNav(index - 1)
      if (e.key === 'ArrowRight' && hasNext) onNav(index + 1)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [handleClose, hasPrev, hasNext, index, onNav])

  const handleDelete = async () => {
    if (deleting) return
    if (!confirm('Delete this photo? This cannot be undone.')) return
    setDeleting(true)
    await onDelete(photo._id)
  }

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-200 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
      style={{ backgroundColor: 'rgba(15,23,42,0.92)' }}
      onClick={handleClose}
      onTouchStart={e => { touchStartX.current = e.touches[0].clientX }}
      onTouchEnd={e => {
        const diff = touchStartX.current - e.changedTouches[0].clientX
        if (diff > 50  && hasNext) onNav(index + 1)
        if (diff < -50 && hasPrev) onNav(index - 1)
      }}
    >
      <button onClick={handleClose}
        className="absolute top-6 right-6 z-20 w-12 h-12 flex items-center justify-center rounded-full bg-white/15 hover:bg-white/25 text-white transition-all">
        <X size={24} />
      </button>

      <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 text-sm font-bold text-white bg-black/50 px-4 py-1.5 rounded-full">
        <span>{index + 1} / {photos.length}</span>
        {loadingHd && <Loader2 size={13} className="animate-spin text-[#ffc700]" />}
      </div>

      {hasPrev && (
        <button onClick={e => { e.stopPropagation(); onNav(index - 1) }}
          className="absolute left-4 md:left-8 z-20 w-12 h-12 flex items-center justify-center rounded-full bg-white/15 hover:bg-white/30 text-white transition-all active:scale-95">
          <ChevronLeft size={28} />
        </button>
      )}

      <div className={`transition-transform duration-200 ${isVisible ? 'scale-100' : 'scale-95'}`}>
        <img src={imgSrc} alt={photo.uploaderName || 'GOC memory'}
          className="max-w-[92vw] max-h-[80vh] object-contain rounded-3xl shadow-2xl select-none"
          onClick={e => e.stopPropagation()} draggable={false} />
      </div>

      {hasNext && (
        <button onClick={e => { e.stopPropagation(); onNav(index + 1) }}
          className="absolute right-4 md:right-8 z-20 w-12 h-12 flex items-center justify-center rounded-full bg-white/15 hover:bg-white/30 text-white transition-all active:scale-95">
          <ChevronRight size={28} />
        </button>
      )}

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-3 flex-wrap justify-center">
        {photo.uploaderName && photo.uploaderName !== 'Anonymous' && (
          <div className="text-sm font-semibold text-white bg-black/55 px-4 py-2 rounded-full">
            📸 {photo.uploaderName} · {new Date(photo.uploadedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
          </div>
        )}
        {isAdmin && (
          <button onClick={e => { e.stopPropagation(); handleDelete() }} disabled={deleting}
            className="text-sm font-bold text-white bg-red-600 hover:bg-red-500 px-5 py-2 rounded-full flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50">
            {deleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />} Delete
          </button>
        )}
      </div>
    </div>
  )
}

function UploadModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [previews,     setPreviews]     = useState<{ file: File; objectUrl: string }[]>([])
  const [uploaderName, setUploaderName] = useState('')
  const [loading,      setLoading]      = useState(false)
  const [done,         setDone]         = useState(0)
  const [error,        setError]        = useState('')
  const [dragOver,     setDragOver]     = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const fileToBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })

  function addFiles(files: FileList | File[]) {
    const arr = Array.from(files).filter(f => f.type.startsWith('image/'))
    if (arr.length < Array.from(files).length) setError('Non-image files skipped')
    setPreviews(prev => {
      const maxAllowed = 5
      const newOnes = arr.filter(f => !prev.some(p => p.file.name === f.name && p.file.size === f.size))
      const combined = [...prev, ...newOnes.map(f => ({ file: f, objectUrl: URL.createObjectURL(f) }))]
      if (combined.length > maxAllowed) {
        setError(`Maximum ${maxAllowed} photos allowed per upload`)
        return combined.slice(0, maxAllowed)
      }
      return combined
    })
  }

  function removePreview(idx: number) {
    setPreviews(prev => { URL.revokeObjectURL(prev[idx].objectUrl); return prev.filter((_, i) => i !== idx) })
  }

  async function handleUpload() {
    if (!previews.length) return
    setLoading(true); setError(''); setDone(0)
    const name   = uploaderName.trim() || 'Anonymous'
    const errors: string[] = []

    for (let i = 0; i < previews.length; i++) {
      try {
        const base64Data = await fileToBase64(previews[i].file)
        const res = await fetch('/api/gallery', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            image: base64Data,
            uploaderName: name,
          }),
        })
        if (!res.ok) {
          const d = await res.json().catch(() => ({}))
          throw new Error((d as {error?: string}).error || `Upload failed (${res.status})`)
        }
      } catch (err: unknown) {
        errors.push(`Photo ${i + 1}: ${err instanceof Error ? err.message : 'Failed'}`)
      }
      setDone(i + 1)
    }

    setLoading(false)
    if (errors.length > 0) {
      setError(`Some uploads failed: ${errors.join(' | ')}`)
    } else {
      onSuccess(); onClose()
    }
  }

  const progress = previews.length ? Math.round((done / previews.length) * 100) : 0

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md" onClick={onClose}>
      <div className="w-full max-w-2xl bg-white border border-slate-200/80 rounded-[28px] shadow-2xl max-h-[90vh] flex flex-col overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center">
              <Camera size={16} className="text-amber-600" />
            </div>
            <h2 className="font-black text-slate-900">Add to GOC Memories</h2>
            {previews.length > 0 && (
              <span className="text-xs bg-emerald-100 text-emerald-700 font-bold px-2.5 py-0.5 rounded-full">{previews.length} selected</span>
            )}
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-[#eef2f8] text-slate-500 hover:text-slate-900 transition-all"><X size={16} /></button>
        </div>

        <div className="px-6 py-5 space-y-4 overflow-y-auto flex-1">
          <div
            className={`border-2 border-dashed rounded-3xl transition-all cursor-pointer p-8 ${dragOver ? 'border-[#ff5e14] bg-orange-50' : 'border-slate-300 hover:border-[#ff5e14] bg-[#f8fafd]'}`}
            onDragOver={e => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={e => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files) }}
            onClick={() => fileRef.current?.click()}
          >
            <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={e => e.target.files && addFiles(e.target.files)} />
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="w-14 h-14 bg-orange-100 rounded-2xl flex items-center justify-center"><Upload size={22} className="text-[#ff5e14]" /></div>
              <div>
                <p className="text-sm font-extrabold text-slate-800">Drop photos here or click to browse</p>
                <p className="text-xs text-slate-500 font-medium mt-1">JPG · PNG · WEBP · upload up to 5 photos per batch!</p>
              </div>
              {previews.length > 0 && <p className="text-xs text-[#ff5e14] font-bold">Click to add more</p>}
            </div>
          </div>

          {previews.length > 0 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
              {previews.map((item, idx) => (
                <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden bg-slate-100 group border border-slate-200">
                  <img src={item.objectUrl} alt="" className="w-full h-full object-cover" />
                  <button onClick={() => removePreview(idx)}
                    className="absolute top-1 right-1 w-6 h-6 flex items-center justify-center rounded-full bg-red-600 text-white opacity-0 group-hover:opacity-100 transition-all">
                    <X size={11} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="label">Your Name (optional)</label>
            <input className="input-field text-sm"
              placeholder="e.g. Rahul Kumar" value={uploaderName} onChange={e => setUploaderName(e.target.value)} />
          </div>

          {loading && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-500">
                <span>Uploading {done}/{previews.length}…</span>
                <span className="text-emerald-600">{progress}%</span>
              </div>
              <div className="w-full bg-[#eef2f8] rounded-full h-3 overflow-hidden">
                <div className="bg-[#16c653] h-3 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          {error && <p className="text-xs font-bold text-red-600 bg-red-50 border border-red-200 rounded-2xl px-3 py-2">{error}</p>}
        </div>

        <div className="flex gap-3 px-6 pb-5 pt-3 border-t border-slate-100 flex-shrink-0">
          <button onClick={onClose} className="btn-ghost flex-1 text-sm">Cancel</button>
          <button onClick={handleUpload} disabled={!previews.length || loading}
            className="btn-primary flex-1 flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed">
            {loading ? <><Loader2 size={15} className="animate-spin" /> {progress}%</> : <><Upload size={15} /> Upload {previews.length > 0 ? `${previews.length} ` : ''}Photo{previews.length !== 1 ? 's' : ''}</>}
          </button>
        </div>
      </div>
    </div>
  )
}

function PublicGalleryHeader() {
  return (
    <header className="bg-white/90 border-b border-slate-200/70 backdrop-blur-xl sticky top-0 z-20 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-3.5 flex items-center gap-3">
        <Link href="/" className="w-9 h-9 flex items-center justify-center rounded-full bg-[#eef2f8] text-slate-700 hover:text-slate-900 transition-colors">
          <ArrowLeft size={16} />
        </Link>
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-gradient-to-br from-[#ffd426] to-[#ffb800] rounded-2xl flex items-center justify-center shadow-sm">
            <Star size={16} className="text-slate-950 fill-slate-950" />
          </div>
          <div>
            <p className="text-sm font-black text-slate-900">GOC Memories</p>
            <p className="text-[11px] text-slate-500 font-semibold">Gali Online Cricket · Gallery</p>
          </div>
        </div>
      </div>
    </header>
  )
}

export default function GalleryClient({ initialData }: { initialData?: { photos: Photo[], total: number, pages: number } }) {
  const [photos,      setPhotos]      = useState<Photo[]>(initialData?.photos || [])
  const [loading,     setLoading]     = useState(!initialData)
  const [loadingMore, setLoadingMore] = useState(false)
  const [isAdmin,     setIsAdmin]     = useState(false)
  const [adminName,   setAdminName]   = useState<string | undefined>()
  const [adminEmail,  setAdminEmail]  = useState<string | undefined>()
  const [showUpload,  setShowUpload]  = useState(false)
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null)
  const [page,        setPage]        = useState(1)
  const [pages,       setPages]       = useState(initialData?.pages || 1)
  const [total,       setTotal]       = useState(initialData?.total || 0)
  const [deletingId,  setDeletingId]  = useState<string | null>(null)

  const fetchPhotos = useCallback(async (p = 1) => {
    if (p === 1 && !initialData) setLoading(true); else setLoadingMore(true)
    try {
      const res  = await fetch(`/api/gallery?page=${p}`)
      const data = await res.json()
      if (!data.error) {
        setPhotos(prev => {
          if (p === 1) return data.photos || []
          const seen = new Set(prev.map(x => x._id))
          const next = (data.photos || []).filter((x: Photo) => !seen.has(x._id))
          return [...prev, ...next]
        })
        setTotal(data.total  || 0)
        setPages(data.pages  || 1)
      }
    } finally {
      if (p === 1) setLoading(false); else setLoadingMore(false)
    }
  }, [initialData])

  useEffect(() => {
    if (!initialData) fetchPhotos(1)
    fetch('/api/auth/me')
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d?.admin) { setIsAdmin(true); setAdminName(d.admin.name); setAdminEmail(d.admin.email) } })
      .catch(() => {})
  }, [fetchPhotos, initialData])

  useEffect(() => {
    if (loading || loadingMore) return
    if (page >= pages) return
    const timer = window.setTimeout(() => {
      setPage(p => p + 1)
    }, 50)
    return () => window.clearTimeout(timer)
  }, [loading, loadingMore, page, pages])

  useEffect(() => {
    if (page > 1) fetchPhotos(page)
  }, [page, fetchPhotos])

  const deletePhoto = async (id: string) => {
    setDeletingId(id)
    try {
      const res = await fetch(`/api/gallery/${id}`, { method: 'DELETE', credentials: 'include' })
      if (!res.ok) { const d = await res.json(); throw new Error(d.error || 'Delete failed') }
      setPhotos(prev => {
        const idx = prev.findIndex(p => p._id === id)
        if (lightboxIdx !== null && idx !== -1 && lightboxIdx >= idx) setLightboxIdx(l => l !== null ? Math.max(0, l - 1) : null)
        return prev.filter(p => p._id !== id)
      })
      setTotal(t => t - 1)
      if (photos.length <= 1) setLightboxIdx(null)
    } catch { /* silent */ }
    finally { setDeletingId(null) }
  }

  const Content = (
    <div className="min-h-screen">

      {/* Hero */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-6">
        <div className="relative overflow-hidden rounded-[32px] bubble-yellow p-7 md:p-10">
          <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-white/30" />
          <div className="absolute right-24 -bottom-14 w-36 h-36 rounded-full bg-[#ff5e14]/20" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-950 bg-white px-3.5 py-1 rounded-full mb-3 shadow-sm">
                <Star size={11} className="fill-[#ffc700] text-[#ffc700]" /> Community Gallery
              </span>
              <h1 className="text-4xl md:text-5xl font-black text-slate-950 tracking-tight">GOC Memories</h1>
              <p className="text-slate-900/80 font-semibold mt-2 max-w-md">Captured moments from the pitch. Every match, every celebration.</p>
              <div className="flex items-center gap-4 mt-4 text-sm font-bold text-slate-950/80">
                <span className="flex items-center gap-1.5"><Camera size={14} />{total} photo{total !== 1 ? 's' : ''}</span>
                <span className="flex items-center gap-1.5"><Trophy size={14} />Gali Online Cricket</span>
              </div>
            </div>
            <button onClick={() => setShowUpload(true)}
              className="flex items-center gap-2.5 px-6 py-3.5 bg-slate-950 hover:bg-slate-900 text-[#ffc700] font-black rounded-full shadow-xl transition-all active:scale-95 text-sm self-start md:self-auto">
              <Camera size={18} /> Add Your Memory
            </button>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        {loading && photos.length === 0 ? (
          <div className="space-y-4">
            <div className="mb-6 card p-4">
              <div className="flex justify-between items-end mb-2">
                <span className="text-sm font-black text-[#ff5e14] tracking-wide uppercase flex items-center gap-2">
                  <Loader2 size={14} className="animate-spin" /> Connecting to server...
                </span>
                <span className="text-xs font-black text-slate-900 bg-[#ffc700] px-2.5 py-0.5 rounded-full">
                  0%
                </span>
              </div>
              <div className="w-full h-3 bg-[#eef2f8] rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#ff5e14] to-[#ffc700] transition-all duration-700 w-[5%] rounded-full" />
              </div>
            </div>
            <div className="gallery-grid">{[...Array(12)].map((_, i) => <div key={i} className="aspect-square rounded-3xl skeleton" />)}</div>
          </div>
        ) : photos.length === 0 ? (
          <div className="card flex flex-col items-center justify-center py-28 text-center">
            <div className="w-24 h-24 bg-amber-50 border-2 border-dashed border-amber-200 rounded-3xl flex items-center justify-center mb-6"><ImageIcon size={36} className="text-amber-500" /></div>
            <h3 className="text-xl font-black text-slate-900 mb-2">No memories yet</h3>
            <p className="text-slate-500 text-sm font-medium max-w-xs mb-8">Be the first to share a moment from GOC!</p>
            <button onClick={() => setShowUpload(true)} className="btn-primary flex items-center gap-2">
              <Upload size={17} /> Share First Memory
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6 card p-4">
              <div className="flex justify-between items-end mb-2">
                <span className="text-sm font-black text-slate-900 tracking-wide uppercase flex items-center gap-2">
                  {photos.length < total ? <Loader2 size={14} className="animate-spin text-[#ff5e14]" /> : <Star size={14} className="fill-[#ffc700] text-[#ffc700]" />}
                  {photos.length < total ? 'Loading Memories...' : 'All Photos Loaded'}
                </span>
                <span className="text-xs font-black text-slate-950 bg-[#ffc700] px-3 py-0.5 rounded-full">
                  {photos.length} / {total}
                </span>
              </div>
              <div className="w-full h-3 bg-[#eef2f8] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#ff5e14] via-[#ffc700] to-[#16c653] transition-all duration-700 ease-out rounded-full"
                  style={{ width: `${total > 0 ? Math.min(100, Math.round((photos.length / total) * 100)) : 100}%` }}
                />
              </div>
            </div>

            <div className="gallery-grid">
              {photos.map((photo, idx) => (
                <div key={photo._id}
                  className="relative group aspect-square overflow-hidden rounded-3xl bg-white border border-slate-200/80 shadow-sm hover:shadow-lg transition-all duration-200 cursor-pointer"
                  onClick={() => setLightboxIdx(idx)}>
                  <img src={photo.thumbnailUrl || photo.url} alt={photo.uploaderName || 'GOC memory'}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading={idx < 12 ? 'eager' : 'lazy'} decoding="async"
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    {...({ fetchpriority: idx < 12 ? 'high' : 'auto' } as any)} />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-200 flex flex-col justify-between p-3">
                    <div className="flex justify-end">
                      {isAdmin && (
                        <button onClick={e => { e.stopPropagation(); deletePhoto(photo._id) }} disabled={deletingId === photo._id}
                          className="w-7 h-7 flex items-center justify-center rounded-full bg-red-600 hover:bg-red-500 text-white shadow-lg transition-all">
                          {deletingId === photo._id ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                        </button>
                      )}
                    </div>
                    <div>
                      {photo.uploaderName && photo.uploaderName !== 'Anonymous' && (
                        <p className="text-xs text-white font-bold truncate">{photo.uploaderName}</p>
                      )}
                      <p className="text-[10px] text-white/80 font-medium">{new Date(photo.uploadedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 card p-4">
              <div className="flex justify-between items-end mb-2">
                <span className="text-sm font-black text-slate-900 tracking-wide uppercase flex items-center gap-2">
                  {photos.length < total ? <Loader2 size={14} className="animate-spin text-[#ff5e14]" /> : <Star size={14} className="fill-[#ffc700] text-[#ffc700]" />}
                  {photos.length < total ? 'Loading Memories...' : 'All Photos Loaded'}
                </span>
                <span className="text-xs font-black text-slate-950 bg-[#ffc700] px-3 py-0.5 rounded-full">
                  {photos.length} / {total}
                </span>
              </div>
              <div className="w-full h-3 bg-[#eef2f8] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#ff5e14] via-[#ffc700] to-[#16c653] transition-all duration-700 ease-out rounded-full"
                  style={{ width: `${total > 0 ? Math.min(100, Math.round((photos.length / total) * 100)) : 100}%` }}
                />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )

  return (
    <>
      {isAdmin
        ? <AdminLayout adminName={adminName} adminEmail={adminEmail}>{Content}</AdminLayout>
        : <div className="min-h-screen bg-[#f4f7fc] pitch-bg text-slate-900"><PublicGalleryHeader />{Content}</div>
      }
      {showUpload && <UploadModal onClose={() => setShowUpload(false)} onSuccess={() => { setPage(1); fetchPhotos(1) }} />}
      {lightboxIdx !== null && (
        <Lightbox photos={photos} index={lightboxIdx}
          onClose={() => setLightboxIdx(null)} onNav={setLightboxIdx}
          isAdmin={isAdmin} onDelete={deletePhoto} />
      )}
    </>
  )
}
