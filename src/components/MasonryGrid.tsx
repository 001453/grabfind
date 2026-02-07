"use client";

import { ScreenshotCard } from "./ScreenshotCard";
import type { Screenshot } from "@/types";

interface Props {
  screenshots: Screenshot[];
  onUpdate: (id: string, updates: Partial<Screenshot>) => void;
  onDelete: (id: string) => void;
}

export function MasonryGrid({ screenshots, onUpdate, onDelete }: Props) {

  if (screenshots.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-24 h-24 rounded-full bg-zinc-800 flex items-center justify-center mb-4">
          <svg
            className="w-12 h-12 text-zinc-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-zinc-400 mb-2">
          Henüz ekran görüntüsü yok
        </h3>
        <p className="text-zinc-500 text-sm max-w-sm">
          Ekran görüntülerini ekleyerek başlayın. Daha sonra etiketleyip kolayca bulabilirsiniz.
        </p>
      </div>
    );
  }

  return (
    <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
      {screenshots.map((screenshot) => (
        <div key={screenshot.id} className="break-inside-avoid mb-4">
          <ScreenshotCard
            screenshot={screenshot}
            onUpdate={onUpdate}
            onDelete={onDelete}
          />
        </div>
      ))}
    </div>
  );
}
