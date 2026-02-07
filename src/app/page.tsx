"use client";

import { useState, useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useStorage } from "@/hooks/useStorage";
import { SearchBar } from "@/components/SearchBar";
import { BoardTabs } from "@/components/BoardTabs";
import { MasonryGrid } from "@/components/MasonryGrid";
import { AddScreenshotModal } from "@/components/AddScreenshotModal";
import { AuthButton } from "@/components/AuthButton";

export default function Home() {
  const { user } = useAuth();
  const {
    screenshots,
    boards,
    loaded,
    addScreenshot,
    updateScreenshot,
    deleteScreenshot,
    searchScreenshots,
  } = useStorage(user);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeBoardId, setActiveBoardId] = useState("all");
  const [showAddModal, setShowAddModal] = useState(false);

  const filteredScreenshots = useMemo(() => {
    return searchScreenshots(searchQuery, activeBoardId);
  }, [screenshots, searchQuery, activeBoardId, searchScreenshots]);

  if (!loaded) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="animate-pulse text-zinc-500">Yükleniyor...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
                GrabFind
              </h1>
              <span className="text-xs text-zinc-500 bg-zinc-800 px-2 py-1 rounded-full">
                Ekran görüntülerini bul, etiketle, sakla
              </span>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <SearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Başlık, not veya etiket ara..."
              />
              <AuthButton />
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white font-medium hover:bg-emerald-500 transition-colors shrink-0"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Ekle
              </button>
            </div>
          </div>
          <div className="mt-4">
            <BoardTabs
              boards={boards}
              activeId={activeBoardId}
              onSelect={setActiveBoardId}
            />
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <MasonryGrid
          screenshots={filteredScreenshots}
          onUpdate={updateScreenshot}
          onDelete={deleteScreenshot}
        />
      </main>

      {showAddModal && (
        <AddScreenshotModal
          boards={boards}
          onAdd={addScreenshot}
          onClose={() => setShowAddModal(false)}
        />
      )}
    </div>
  );
}
