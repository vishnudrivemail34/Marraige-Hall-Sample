import { useCallback, useEffect, useState, type ChangeEvent } from 'react';
import { Eye, EyeOff, Loader2, Trash2, Upload, X } from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import { GALLERY_CATEGORIES } from '../../lib/constants.ts';
import { SafeImage } from '../SafeImage.tsx';
import type { GalleryImage } from '../../types.ts';

const UPLOAD_CATEGORIES = GALLERY_CATEGORIES.filter((c) => c !== 'All');

export function GalleryTab() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(UPLOAD_CATEGORIES[0]);
  const [externalUrl, setExternalUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/admin/gallery');
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || 'Failed to load gallery.');
      setImages(payload.galleryImages || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch gallery.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await authFetch('/api/admin/gallery/upload', {
        method: 'POST',
        body: formData,
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || 'Image upload failed.');

      const imageTitle = title.trim() || file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
      const saveRes = await authFetch('/api/admin/gallery', {
        method: 'POST',
        body: JSON.stringify({
          title: imageTitle.slice(0, 120),
          imageUrl: payload.imageUrl,
          category,
          isPublished: true,
        }),
      });
      const savedPayload = await saveRes.json();
      if (!saveRes.ok) throw new Error(savedPayload?.error || 'Failed to publish uploaded photo.');
      setTitle('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddUrl = async () => {
    if (!title.trim() || !externalUrl.trim()) {
      setError('Please enter both a photo title and a valid image URL.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await authFetch('/api/admin/gallery', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          imageUrl: externalUrl.trim(),
          category,
          isPublished: true,
        }),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || 'Failed to add photo.');
      setTitle('');
      setExternalUrl('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add photo.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (img: GalleryImage) => {
    try {
      const res = await authFetch(`/api/admin/gallery/${img.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isPublished: !img.isPublished }),
      });
      if (!res.ok) throw new Error('Update failed.');
      setImages((prev) =>
        prev.map((i) => (i.id === img.id ? { ...i, isPublished: !i.isPublished } : i))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const handleUpdateMeta = async (id: number, nextTitle: string, nextCategory: string) => {
    try {
      const res = await authFetch(`/api/admin/gallery/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ title: nextTitle, category: nextCategory }),
      });
      if (!res.ok) throw new Error('Update failed.');
      setImages((prev) =>
        prev.map((i) => (i.id === id ? { ...i, title: nextTitle, category: nextCategory } : i))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update metadata.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this photo from the gallery permanently?')) return;
    try {
      const res = await authFetch(`/api/admin/gallery/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed.');
      setImages((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete photo.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl md:text-4xl font-semibold text-[#35271F]">
          Photo Gallery Manager
        </h1>
        <p className="mt-1 text-sm text-[#655246]">
          Upload verified venue photographs (JPG, PNG, or WebP up to 5 MB), stored securely in the database.
        </p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs flex items-center justify-between">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Upload & Add panel */}
      <div className="bg-white border border-[#EDE3D2] p-6 space-y-4">
        <div className="grid sm:grid-cols-3 gap-3 text-sm">
          <label className="block">
            <span className="text-xs text-[#655246]">Photo Title</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Floral Reception Stage"
              className="mt-1 w-full px-3 py-2 border border-[#EDE3D2]"
            />
          </label>
          <label className="block">
            <span className="text-xs text-[#655246]">Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-[#EDE3D2] bg-white"
            >
              {UPLOAD_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-end">
            <label className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium bg-[#35271F] text-[#FFFDF7] hover:bg-[#241913] cursor-pointer">
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              <span>{uploading ? 'Uploading...' : 'Upload Image File'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileUpload}
                disabled={uploading}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        <div className="pt-3 border-t border-[#EDE3D2] flex flex-col sm:flex-row gap-2">
          <input
            value={externalUrl}
            onChange={(e) => setExternalUrl(e.target.value)}
            placeholder="Or paste an image URL (https://... or /src/assets/...)"
            className="flex-1 px-3 py-2 text-sm border border-[#EDE3D2]"
          />
          <button
            type="button"
            disabled={saving}
            onClick={handleAddUrl}
            className="px-5 py-2 text-xs font-medium border border-[#C5A46D] text-[#35271F] hover:bg-[#F7F1E5] cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            {saving ? 'Adding...' : 'Add From URL'}
          </button>
        </div>
      </div>

      {/* Gallery Grid */}
      {loading ? (
        <div className="py-16 flex items-center justify-center gap-2 text-sm text-[#655246]">
          <Loader2 className="w-4 h-4 animate-spin text-[#A6844C]" />
          Loading gallery...
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {images.map((img) => (
            <div key={img.id} className="bg-white border border-[#EDE3D2] overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-[#EDE3D2] relative">
                <SafeImage
                  src={img.imageUrl}
                  alt={img.title}
                  className="w-full h-full object-cover"
                  fallbackTitle={img.title}
                />
                {!img.isPublished && (
                  <div className="absolute inset-0 bg-[#241913]/55 flex items-center justify-center text-xs font-medium text-[#FFFDF7]">
                    Hidden from public site
                  </div>
                )}
              </div>
              <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <input
                    defaultValue={img.title}
                    onBlur={(e) => {
                      const val = e.target.value.trim();
                      if (val && val !== img.title) handleUpdateMeta(img.id, val, img.category);
                    }}
                    className="w-full text-sm font-medium text-[#35271F] border-b border-transparent focus:border-[#C5A46D] focus:outline-none pb-0.5"
                    aria-label="Edit photo title"
                  />
                  <select
                    value={img.category}
                    onChange={(e) => handleUpdateMeta(img.id, img.title, e.target.value)}
                    className="w-full text-xs text-[#655246] border border-[#EDE3D2] px-2 py-1.5 bg-white"
                  >
                    {UPLOAD_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pt-2 border-t border-[#EDE3D2] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(img)}
                    className="inline-flex items-center gap-1.5 text-xs text-[#35271F] hover:text-[#A6844C] cursor-pointer"
                  >
                    {img.isPublished ? (
                      <>
                        <Eye className="w-3.5 h-3.5" /> Published
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" /> Hidden
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(img.id)}
                    className="p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                    aria-label={`Delete ${img.title}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
