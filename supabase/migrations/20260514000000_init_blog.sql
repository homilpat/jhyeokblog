-- Create Categories Table
CREATE TABLE categories (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create Posts Table
CREATE TABLE posts (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  subtitle text,
  content text,
  thumbnail_url text,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  author_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  published_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- Categories RLS Policies
CREATE POLICY "Categories are viewable by everyone." 
ON categories FOR SELECT USING (true);

CREATE POLICY "Categories are insertable by authenticated users." 
ON categories FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Categories are updatable by authenticated users." 
ON categories FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Categories are deletable by authenticated users." 
ON categories FOR DELETE USING (auth.role() = 'authenticated');

-- Posts RLS Policies
CREATE POLICY "Posts are viewable by everyone." 
ON posts FOR SELECT USING (true);

CREATE POLICY "Posts are insertable by authenticated users." 
ON posts FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Posts are updatable by authenticated users." 
ON posts FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Posts are deletable by authenticated users." 
ON posts FOR DELETE USING (auth.role() = 'authenticated');

-- Seed Data (Categories)
INSERT INTO categories (name, slug) VALUES 
('전체', 'all'),
('개발', 'development'),
('디자인', 'design'),
('기획', 'planning')
ON CONFLICT DO NOTHING;

-- Seed Data (Posts)
-- Note: author_id is omitted here for seed data so it can be viewed by anyone without a specific user constraint
INSERT INTO posts (title, subtitle, content, thumbnail_url, category_id)
SELECT 
  'Next.js 14 App Router 시작하기', 
  '새로운 App Router의 기본 개념과 라우팅 시스템 이해', 
  '본문 내용입니다...', 
  'https://images.unsplash.com/photo-1618477247222-ac60c2800bf9?q=80&w=2000&auto=format&fit=crop',
  (SELECT id FROM categories WHERE slug = 'development')
UNION ALL
SELECT 
  'UI/UX 디자인 트렌드 2026', 
  '올해 주목받을 디자인 트렌드 살펴보기', 
  '본문 내용입니다...', 
  'https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=2000&auto=format&fit=crop',
  (SELECT id FROM categories WHERE slug = 'design')
UNION ALL
SELECT 
  '성공적인 프로젝트 기획의 비밀', 
  '기획자가 알아야 할 5가지 원칙', 
  '본문 내용입니다...', 
  'https://images.unsplash.com/photo-1512314889357-e157c22f938d?q=80&w=2000&auto=format&fit=crop',
  (SELECT id FROM categories WHERE slug = 'planning')
UNION ALL
SELECT 
  'Supabase와 함께하는 백엔드리스 개발', 
  'Authentication과 DB 연동 실전 가이드', 
  '본문 내용입니다...', 
  'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=2000&auto=format&fit=crop',
  (SELECT id FROM categories WHERE slug = 'development')
UNION ALL
SELECT 
  '모던 웹을 위한 Tailwind CSS 활용', 
  '유틸리티 퍼스트 CSS 프레임워크의 장점', 
  '본문 내용입니다...', 
  'https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?q=80&w=2000&auto=format&fit=crop',
  (SELECT id FROM categories WHERE slug = 'development');
