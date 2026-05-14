-- 1. 기존 정책 삭제
DROP POLICY IF EXISTS "Posts are insertable by authenticated users." ON posts;
DROP POLICY IF EXISTS "Posts are updatable by authenticated users." ON posts;
DROP POLICY IF EXISTS "Posts are deletable by authenticated users." ON posts;

-- 2. 생성(INSERT): 로그인한 사용자가 자신의 ID를 author_id로 설정한 경우만 허용
CREATE POLICY "Users can create their own posts."
ON posts FOR INSERT 
WITH CHECK (auth.role() = 'authenticated' AND auth.uid() = author_id);

-- 3. 수정(UPDATE): 본인의 글만 수정 가능
CREATE POLICY "Users can update their own posts."
ON posts FOR UPDATE
USING (auth.role() = 'authenticated' AND auth.uid() = author_id)
WITH CHECK (auth.role() = 'authenticated' AND auth.uid() = author_id);

-- 4. 삭제(DELETE): 본인의 글만 삭제 가능
CREATE POLICY "Users can delete their own posts."
ON posts FOR DELETE
USING (auth.role() = 'authenticated' AND auth.uid() = author_id);
