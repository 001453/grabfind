"use client";

import { useState, useEffect, useCallback } from "react";
import type { Screenshot, Board } from "@/types";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";

const STORAGE_KEY = "grabfind-data";
const BUCKET_NAME = "screenshots";

interface StorageData {
  screenshots: Screenshot[];
  boards: Board[];
}

const defaultBoards: Board[] = [
  { id: "all", name: "Tümü", color: "#6366f1", createdAt: new Date().toISOString() },
  { id: "default", name: "Genel", color: "#22c55e", createdAt: new Date().toISOString() },
];

function loadLocalData(): StorageData {
  if (typeof window === "undefined") {
    return { screenshots: [], boards: defaultBoards };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        screenshots: parsed.screenshots || [],
        boards: parsed.boards?.length ? parsed.boards : defaultBoards,
      };
    }
  } catch {}
  return { screenshots: [], boards: defaultBoards };
}

function saveLocalData(data: StorageData) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function base64ToBlob(base64: string): Blob {
  const arr = base64.split(",");
  const mime = arr[0].match(/:(.*?);/)?.[1] ?? "image/png";
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) u8arr[n] = bstr.charCodeAt(n);
  return new Blob([u8arr], { type: mime });
}

export function useStorage(user: User | null) {
  const [screenshots, setScreenshots] = useState<Screenshot[]>([]);
  const [boards, setBoards] = useState<Board[]>(defaultBoards);
  const [loaded, setLoaded] = useState(false);

  const useCloud = Boolean(isSupabaseConfigured && user);

  useEffect(() => {
    if (!useCloud) {
      const data = loadLocalData();
      setScreenshots(data.screenshots);
      setBoards(data.boards);
      setLoaded(true);
      return;
    }

    async function loadFromSupabase() {
      const userId = user!.id;

      const { data: boardsData } = await supabase
        .from("boards")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: true });

      let boardsList: Board[] = boardsData
        ? boardsData.map((b) => ({
            id: b.id,
            name: b.name,
            color: b.color ?? "#22c55e",
            createdAt: b.created_at,
          }))
        : [];

      const allBoard = { id: "all", name: "Tümü", color: "#6366f1", createdAt: new Date().toISOString() };
      if (boardsList.length === 0) {
        const { data: newBoard } = await supabase
          .from("boards")
          .insert({ user_id: userId, name: "Genel", color: "#22c55e" })
          .select()
          .single();
        if (newBoard) {
          boardsList = [
            allBoard,
            { id: newBoard.id, name: newBoard.name, color: newBoard.color ?? "#22c55e", createdAt: newBoard.created_at },
          ];
        } else {
          boardsList = [allBoard];
        }
      } else {
        boardsList = [allBoard, ...boardsList];
      }

      const { data: screenshotsData } = await supabase
        .from("screenshots")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      const screenshotsList: Screenshot[] = (screenshotsData ?? []).map((s) => ({
        id: s.id,
        title: s.title ?? "İsimsiz",
        note: s.note,
        tags: s.tags ?? [],
        boardId: s.board_id,
        imageUrl: s.image_url,
        createdAt: s.created_at,
      }));

      setBoards(boardsList);
      setScreenshots(screenshotsList);
      setLoaded(true);
    }

    loadFromSupabase();
  }, [useCloud, user?.id]);

  const addScreenshot = useCallback(
    async (screenshot: Omit<Screenshot, "id" | "createdAt">) => {
      const imageData = screenshot.imageData;
      const imageUrl = screenshot.imageUrl;

      if (useCloud && user) {
        try {
          let url = imageUrl;
          if (imageData && !url) {
            const fileId = crypto.randomUUID();
            const ext = imageData.includes("image/png") ? "png" : "jpg";
            const path = `${user.id}/${fileId}.${ext}`;
            const blob = base64ToBlob(imageData);
            const { error: uploadError } = await supabase.storage
              .from(BUCKET_NAME)
              .upload(path, blob, { contentType: blob.type, upsert: true });
            if (uploadError) throw uploadError;
            const { data: urlData } = supabase.storage.from(BUCKET_NAME).getPublicUrl(path);
            url = urlData.publicUrl;
          }
          if (!url) throw new Error("Görsel yüklenemedi");

          const boardId = screenshot.boardId === "all" || screenshot.boardId === "default"
            ? (boards.find((b) => b.id !== "all")?.id ?? screenshot.boardId)
            : screenshot.boardId;

          const { data: row, error } = await supabase
            .from("screenshots")
            .insert({
              user_id: user.id,
              board_id: boardId,
              title: screenshot.title,
              note: screenshot.note,
              tags: screenshot.tags,
              image_url: url,
            })
            .select()
            .single();

          if (error) throw error;

          const newScreenshot: Screenshot = {
            id: row.id,
            title: row.title,
            note: row.note,
            tags: row.tags ?? [],
            boardId: row.board_id,
            imageUrl: row.image_url,
            createdAt: row.created_at,
          };
          setScreenshots((prev) => [newScreenshot, ...prev]);
          return newScreenshot;
        } catch (e) {
          console.error("Supabase add failed:", e);
          return null;
        }
      }

      const newScreenshot: Screenshot = {
        ...screenshot,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        imageData: imageData ?? undefined,
        imageUrl: imageUrl ?? undefined,
      };
      const next = [...screenshots, newScreenshot];
      saveLocalData({ screenshots: next, boards });
      setScreenshots(next);
      return newScreenshot;
    },
    [screenshots, boards, useCloud, user]
  );

  const updateScreenshot = useCallback(
    async (id: string, updates: Partial<Screenshot>) => {
      if (useCloud && user) {
        const { error } = await supabase
          .from("screenshots")
          .update({
            title: updates.title,
            note: updates.note,
            tags: updates.tags,
            board_id: updates.boardId,
          })
          .eq("id", id)
          .eq("user_id", user.id);
        if (error) {
          console.error("Supabase update failed:", error);
          return;
        }
      }
      setScreenshots((prev) =>
        prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
      );
      if (!useCloud) {
        const next = screenshots.map((s) => (s.id === id ? { ...s, ...updates } : s));
        saveLocalData({ screenshots: next, boards });
      }
    },
    [screenshots, boards, useCloud, user]
  );

  const deleteScreenshot = useCallback(
    async (id: string) => {
      if (useCloud && user) {
        await supabase.from("screenshots").delete().eq("id", id).eq("user_id", user.id);
      }
      const next = screenshots.filter((s) => s.id !== id);
      setScreenshots(next);
      if (!useCloud) saveLocalData({ screenshots: next, boards });
    },
    [screenshots, boards, useCloud, user]
  );

  const addBoard = useCallback(
    async (board: Omit<Board, "id" | "createdAt">) => {
      if (useCloud && user) {
        const { data, error } = await supabase
          .from("boards")
          .insert({ user_id: user.id, name: board.name, color: board.color })
          .select()
          .single();
        if (error) {
          console.error("Supabase addBoard failed:", error);
          return null;
        }
        const newBoard: Board = { id: data.id, name: data.name, color: data.color, createdAt: data.created_at };
        setBoards((prev) => {
          const rest = prev.filter((b) => b.id !== "all");
          return [{ id: "all", name: "Tümü", color: "#6366f1", createdAt: "" }, ...rest, newBoard];
        });
        return newBoard;
      }
      const newBoard: Board = {
        ...board,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };
      const next = [...boards, newBoard];
      saveLocalData({ screenshots, boards: next });
      setBoards(next);
      return newBoard;
    },
    [screenshots, boards, useCloud, user]
  );

  const searchScreenshots = useCallback(
    (query: string, boardId?: string): Screenshot[] => {
      const q = query.toLowerCase().trim();
      return screenshots.filter((s) => {
        const matchBoard = !boardId || boardId === "all" || s.boardId === boardId;
        if (!matchBoard) return false;
        if (!q) return true;
        const inTitle = s.title.toLowerCase().includes(q);
        const inNote = s.note?.toLowerCase().includes(q);
        const inTags = s.tags.some((t) => t.toLowerCase().includes(q));
        return inTitle || inNote || inTags;
      });
    },
    [screenshots]
  );

  return {
    screenshots,
    boards,
    loaded,
    addScreenshot,
    updateScreenshot,
    deleteScreenshot,
    addBoard,
    searchScreenshots,
  };
}
