export type ScreenshotItem = {
  id: string;
  image_url: string;
  title: string;
  board_id: string;
  tags: string[];
  created_at?: number;
};

export type BoardItem = {
  id: string;
  name: string;
  color: string;
};
