'use client';

import { useState } from 'react';
import { Camera, ImageIcon, Upload } from 'lucide-react';
import type { JobPhoto } from '@/lib/crm/types';
import { formatRelative } from '@/lib/crm/helpers';

interface JobPhotoGalleryProps {
  jobId: string;
  initialPhotos: JobPhoto[];
}

export default function JobPhotoGallery({ jobId, initialPhotos }: JobPhotoGalleryProps) {
  const [photos, setPhotos] = useState(initialPhotos);
  const [uploading, setUploading] = useState(false);

  const handleMockUpload = () => {
    setUploading(true);
    setTimeout(() => {
      const newPhoto: JobPhoto = {
        id: `ph-${Date.now()}`,
        url: `https://images.unsplash.com/photo-1563452618590-921d91b63479?w=400&h=300&fit=crop&sig=${Date.now()}`,
        caption: 'Field photo (mock upload)',
        uploadedAt: new Date().toISOString(),
      };
      setPhotos((prev) => [...prev, newPhoto]);
      setUploading(false);
    }, 600);
  };

  return (
    <section className="space-y-4">
      <button
        type="button"
        onClick={handleMockUpload}
        disabled={uploading}
        className="group w-full flex flex-col items-center justify-center gap-3 p-10 rounded-2xl border-2 border-dashed border-slate-200 bg-gradient-to-b from-slate-50 to-white hover:border-primary-300 hover:from-primary-50/50 hover:to-white transition-all disabled:opacity-50"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-100 text-primary-600 group-hover:scale-105 transition-transform">
          {uploading ? <Camera size={22} className="animate-pulse" /> : <Upload size={22} />}
        </span>
        <span className="text-sm font-semibold text-slate-800">
          {uploading ? 'Uploading…' : 'Add field photo'}
        </span>
        <span className="text-xs text-slate-400">Tap to simulate upload from site</span>
      </button>

      {photos.length === 0 ? (
        <div className="text-center py-8 rounded-xl bg-slate-50 ring-1 ring-slate-100">
          <ImageIcon size={28} className="mx-auto text-slate-300 mb-2" />
          <p className="text-sm text-slate-500">No photos yet for this job</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {photos.map((photo) => (
            <figure
              key={photo.id}
              className="group rounded-xl overflow-hidden ring-1 ring-slate-200/80 bg-white shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.url}
                  alt={photo.caption}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <figcaption className="p-3">
                <p className="text-xs font-medium text-slate-800 line-clamp-2">{photo.caption}</p>
                <p className="text-[10px] text-slate-400 mt-1">{formatRelative(photo.uploadedAt)}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}

