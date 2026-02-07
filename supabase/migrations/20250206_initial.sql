-- GrabFind: boards ve screenshots tabloları
-- Supabase Dashboard > SQL Editor'da çalıştırın

-- Boards tablosu
CREATE TABLE IF NOT EXISTS boards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#22c55e',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Screenshots tablosu (görseller Supabase Storage'da)
CREATE TABLE IF NOT EXISTS screenshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  board_id UUID REFERENCES boards(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL DEFAULT 'İsimsiz',
  note TEXT,
  tags TEXT[] DEFAULT '{}',
  image_url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- RLS (Row Level Security) politikaları
ALTER TABLE boards ENABLE ROW LEVEL SECURITY;
ALTER TABLE screenshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own boards"
  ON boards FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own screenshots"
  ON screenshots FOR ALL USING (auth.uid() = user_id);

-- Storage bucket: Dashboard > Storage > New bucket
-- Bucket adı: screenshots
-- Public: true (public URL ile erişim)
-- Policies: authenticated users can INSERT, SELECT for own files
