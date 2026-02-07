"use client";

import { useState } from "react";
import type { Screenshot } from "@/types";

interface Props {
  screenshot: Screenshot;
  onUpdate: (id: string, updates: Partial<Screenshot>) => void;
  onDelete: (id: string) => void;
}

export function ScreenshotCard({ screenshot, onUpdate, onDelete }: Props) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(screenshot.title);
  const [editNote, setEditNote] = useState(screenshot.note ?? "");
  const [editTags, setEditTags] = useState(screenshot.tags.join(", "));

  const handleSave = () => {
    onUpdate(screenshot.id, {
      title: editTitle.trim() || "İsimsiz",
      note: editNote.trim() || undefined,
      tags: editTags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    });
    setIsEditing(false);
  };

  return (
    <div
      className="group relative rounded-xl overflow-hidden bg-zinc-900 shadow-lg hover:shadow-xl transition-all duration-200 cursor-pointer"
      onClick={() => !isEditing && setIsExpanded(true)}
    >
      <div className="aspect-[4/3] relative bg-zinc-800">
        <img
          src={screenshot.imageUrl ?? screenshot.imageData}
          alt={screenshot.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform">
          <p className="text-white font-medium truncate">{screenshot.title}</p>
          {screenshot.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1">
              {screenshot.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="text-xs bg-white/20 px-2 py-0.5 rounded-full"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Expanded modal */}
      {isExpanded && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => {
            if (isEditing) handleSave();
            setIsExpanded(false);
          }}
        >
          <div
            className="bg-zinc-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col md:flex-row">
              <div className="flex-1 relative bg-zinc-800 min-h-[200px]">
                <img
                  src={screenshot.imageUrl ?? screenshot.imageData}
                  alt={screenshot.title}
                  className="w-full h-auto object-contain max-h-[60vh]"
                />
              </div>
              <div className="flex-1 p-6 flex flex-col">
                {isEditing ? (
                  <>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      placeholder="Başlık"
                      className="w-full px-3 py-2 rounded-lg bg-zinc-800 text-white mb-3"
                      autoFocus
                    />
                    <textarea
                      value={editNote}
                      onChange={(e) => setEditNote(e.target.value)}
                      placeholder="Not..."
                      className="w-full px-3 py-2 rounded-lg bg-zinc-800 text-white mb-3 min-h-[80px] resize-none"
                    />
                    <input
                      type="text"
                      value={editTags}
                      onChange={(e) => setEditTags(e.target.value)}
                      placeholder="Etiketler (virgülle ayır): iş, fatura, şifre"
                      className="w-full px-3 py-2 rounded-lg bg-zinc-800 text-white mb-4"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={handleSave}
                        className="flex-1 py-2 rounded-lg bg-emerald-600 text-white font-medium"
                      >
                        Kaydet
                      </button>
                      <button
                        onClick={() => setIsEditing(false)}
                        className="px-4 py-2 rounded-lg bg-zinc-700 text-white"
                      >
                        İptal
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <h2 className="text-xl font-semibold text-white mb-2">
                      {screenshot.title}
                    </h2>
                    {screenshot.note && (
                      <p className="text-zinc-400 text-sm mb-4">{screenshot.note}</p>
                    )}
                    {screenshot.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {screenshot.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-sm bg-zinc-700 px-2 py-1 rounded-full"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-2 mt-auto">
                      <button
                        onClick={() => {
                          setIsEditing(true);
                          setEditTitle(screenshot.title);
                          setEditNote(screenshot.note ?? "");
                          setEditTags(screenshot.tags.join(", "));
                        }}
                        className="flex-1 py-2 rounded-lg bg-zinc-700 text-white font-medium hover:bg-zinc-600"
                      >
                        Düzenle
                      </button>
                      <button
                        onClick={() => {
                          if (confirm("Bu ekran görüntüsünü silmek istediğinize emin misiniz?")) {
                            onDelete(screenshot.id);
                            setIsExpanded(false);
                          }
                        }}
                        className="px-4 py-2 rounded-lg bg-red-900/50 text-red-300 hover:bg-red-900/70"
                      >
                        Sil
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
