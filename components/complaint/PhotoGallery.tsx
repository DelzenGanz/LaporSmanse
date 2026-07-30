'use client';

import { useState } from 'react';
import Image from 'next/image';
import { type ComplaintAttachment } from '@/lib/types';
import PhotoLightbox from './PhotoLightbox';

interface PhotoGalleryProps {
  photos: ComplaintAttachment[];
}

export default function PhotoGallery({ photos }: PhotoGalleryProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [initialIndex, setInitialIndex] = useState(0);

  if (!photos || photos.length === 0) return null;

  const validPhotos = photos.filter(p => p.signed_url);
  if (validPhotos.length === 0) return null;

  const images = validPhotos.map(p => ({
    url: p.signed_url!,
    alt: p.file_name,
  }));

  const openLightbox = (index: number) => {
    setInitialIndex(index);
    setLightboxOpen(true);
  };

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {validPhotos.map((photo, index) => (
          <button
            key={photo.id}
            onClick={() => openLightbox(index)}
            className="relative aspect-square rounded-lg overflow-hidden border border-stone-200 group bg-stone-100"
          >
            <Image
              src={photo.signed_url!}
              alt={photo.file_name}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-110"
              sizes="(max-width: 768px) 50vw, 33vw"
            />
            <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/20 transition-colors" />
          </button>
        ))}
      </div>

      <PhotoLightbox
        images={images}
        initialIndex={initialIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
      />
    </>
  );
}
