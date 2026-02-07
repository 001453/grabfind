export interface Screenshot {
  id: string;
  title: string;
  note?: string;
  tags: string[];
  boardId: string;
  imageData?: string; // base64 (yerel)
  imageUrl?: string; // Supabase Storage URL (bulut)
  createdAt: string;
  width?: number;
  height?: number;
}

export interface Board {
  id: string;
  name: string;
  color: string;
  createdAt: string;
}
