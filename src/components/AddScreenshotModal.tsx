"use client";

import { useState, useRef } from "react";
import type { Screenshot, Board } from "@/types";

interface Props {
  boards: Board[];
  onAdd: (screenshot: Omit<Screenshot, "id" | "createdAt">) => void;
  onClose: () => void;
}

export function AddScreenshotModal({ boards, onAdd, onClose }: Props) {
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [tags, setTags] = useState("");
  const [boardId, setBoardId] = useState("default");
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Lütfen bir görsel dosyası seçin (PNG, JPG, vb.)");
      return;
    }
    setError("");
    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = () => {
    if (!preview) {
      setError("Lütfen bir ekran görüntüsü ekleyin");
      return;
    }
    onAdd({
      title: title.trim() || "İsimsiz",
      note: note.trim() || undefined,
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      boardId: boardId === "all" ? "default" : boardId,
      imageData: preview,
    });
    onClose();
  };

  const realBoards = boards.filter((b) => b.id !== "all");

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-zinc-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-semibold text-white mb-4">
          Yeni Ekran Görüntüsü Ekle
        </h2>

        <div className="space-y-4">
          {/* File upload */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full border-2 border-dashed border-zinc-600 rounded-xl p-8 text-center hover:border-emerald-500 hover:bg-emerald-500/10 transition-colors"
            >
              {preview ? (
                <div className="space-y-2">
                  <img
                    src={preview}
                    alt="Önizleme"
                    className="max-h-40 mx-auto rounded-lg object-contain"
                  />
                  <p className="text-emerald-400 text-sm">Değiştirmek için tıkla</p>
                </div>
              ) : (
                <div>
                  <p className="text-zinc-400">Dosya seç veya sürükle</p>
                  <p className="text-zinc-500 text-sm mt-1">PNG, JPG, WebP</p>
                </div>
              )}
            </button>
          </div>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Başlık"
            className="w-full px-4 py-2 rounded-lg bg-zinc-800 text-white placeholder-zinc-500"
          />
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Not (opsiyonel)"
            className="w-full px-4 py-2 rounded-lg bg-zinc-800 text-white placeholder-zinc-500 min-h-[80px] resize-none"
          />
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="Etiketler (virgülle ayır): iş, fatura, şifre"
            className="w-full px-4 py-2 rounded-lg bg-zinc-800 text-white placeholder-zinc-500"
          />
          <select
            value={boardId}
            onChange={(e) => setBoardId(e.target.value)}
            className="w-full px-4 py-2 rounded-lg bg-zinc-800 text-white"
          >
            {realBoards.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          {error && <p className="text-red-400 text-sm">{error}</p>}
        </div>

        <div className="flex gap-2 mt-6">
          <button
            onClick={handleSubmit}
            className="flex-1 py-2 rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-500"
          >
            Ekle
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-zinc-700 text-white hover:bg-zinc-600"
          >
            İptal
          </button>
        </div>
      </div>
    </div>
  );
}
