'use client';

import { useState } from 'react';
import { Compass } from 'lucide-react';

export interface GalleryImage {
  url: string;
  altText?: string | null;
}

export function ImageGallery({
  images,
  fallbackTitle,
}: {
  images: GalleryImage[];
  fallbackTitle: string;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});

  if (images.length === 0) {
    return (
      <div className="aspect-[16/9] rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-gradient-to-br from-[#10243A] to-[#4C8C8A]/70 flex flex-col items-center justify-center gap-2 text-[#F7F4ED] p-6">
        <Compass className="h-8 w-8 text-[#D9C8A7]" aria-hidden="true" />
        <span className="text-sm font-medium">{fallbackTitle}</span>
      </div>
    );
  }

  const active = images[activeIdx] ?? images[0]!;
  const hasFailed = failedUrls[active.url];

  return (
    <div className="space-y-3">
      <div className="aspect-[16/9] overflow-hidden rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-[#10243A]">
        {hasFailed ? (
          <div className="h-full w-full flex flex-col items-center justify-center gap-2 text-[#F7F4ED]">
            <Compass className="h-8 w-8 text-[#D9C8A7]" aria-hidden="true" />
            <span className="text-sm">{fallbackTitle}</span>
          </div>
        ) : (
          <img
            src={active.url}
            alt={active.altText ?? fallbackTitle}
            referrerPolicy="no-referrer"
            onError={() => setFailedUrls((prev) => ({ ...prev, [active.url]: true }))}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        )}
      </div>

      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((img, idx) => (
            <button
              key={img.url + idx}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border transition-opacity ${
                idx === activeIdx
                  ? 'border-[#4C8C8A] opacity-100'
                  : 'border-transparent opacity-60 hover:opacity-100'
              }`}
            >
              <img
                src={img.url}
                alt={img.altText ?? fallbackTitle}
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
