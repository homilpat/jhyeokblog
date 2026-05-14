-- Add likes_count column to posts table
ALTER TABLE posts ADD COLUMN likes_count integer DEFAULT 0;
