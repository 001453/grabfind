"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { AuthModal } from "./AuthModal";

export function AuthButton() {
  const { user, signOut, isConfigured } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  if (!isConfigured) return null;

  if (!user) {
    return (
      <>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 rounded-xl border border-zinc-600 text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
        >
          Giriş Yap
        </button>
        {showModal && <AuthModal onClose={() => setShowModal(false)} />}
      </>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 transition-colors"
      >
        <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white text-sm font-medium">
          {user.email?.[0]?.toUpperCase() ?? "?"}
        </div>
        <span className="text-sm text-zinc-300 max-w-[120px] truncate hidden sm:block">
          {user.email}
        </span>
      </button>
      {showMenu && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowMenu(false)}
          />
          <div className="absolute right-0 top-full mt-1 py-2 w-48 bg-zinc-800 rounded-xl shadow-xl z-50">
            <button
              onClick={() => {
                signOut();
                setShowMenu(false);
              }}
              className="w-full px-4 py-2 text-left text-red-400 hover:bg-zinc-700"
            >
              Çıkış Yap
            </button>
          </div>
        </>
      )}
    </div>
  );
}
