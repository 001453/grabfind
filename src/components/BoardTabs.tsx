"use client";

import type { Board } from "@/types";

interface Props {
  boards: Board[];
  activeId: string;
  onSelect: (id: string) => void;
}

export function BoardTabs({ boards, activeId, onSelect }: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
      {boards.map((board) => (
        <button
          key={board.id}
          onClick={() => onSelect(board.id)}
          className="flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap transition-colors"
          style={{
            backgroundColor: activeId === board.id ? board.color : "rgb(39 39 42)",
            color: activeId === board.id ? "white" : "rgb(161 161 170)",
          }}
        >
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: activeId === board.id ? "white" : board.color }}
          />
          {board.name}
        </button>
      ))}
    </div>
  );
}
