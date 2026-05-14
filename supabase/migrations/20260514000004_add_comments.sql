-- 1. 댓글 테이블 생성
CREATE TABLE comments (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  content text NOT NULL,
  post_id uuid REFERENCES posts(id) ON DELETE CASCADE NOT NULL,
  author_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. RLS 활성화
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- 3. 조회(SELECT): 누구나 가능
CREATE POLICY "Comments are viewable by everyone." 
ON comments FOR SELECT USING (true);

-- 4. 생성(INSERT): 로그인한 사용자가 본인 ID로만 가능
CREATE POLICY "Authenticated users can create comments." 
ON comments FOR INSERT 
WITH CHECK (auth.role() = 'authenticated' AND auth.uid() = author_id);

-- 5. 삭제(DELETE): 본인의 댓글만 삭제 가능
CREATE POLICY "Users can delete their own comments." 
ON comments FOR DELETE 
USING (auth.role() = 'authenticated' AND auth.uid() = author_id);
