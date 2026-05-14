"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';
import dynamic from 'next/dynamic';
import '@uiw/react-md-editor/markdown-editor.css';
import '@uiw/react-markdown-preview/markdown.css';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

const MDEditor = dynamic(
  () => import('@uiw/react-md-editor').then((mod) => mod.default),
  { ssr: false }
);

interface Category {
  id: string;
  name: string;
  slug: string;
}

export default function WritePage() {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [content, setContent] = useState<string | undefined>('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    async function loadData() {
      // Get user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert('로그인이 필요합니다.');
        router.push('/auth');
        return;
      }
      setUserId(user.id);

      // Get categories
      const { data: cats, error } = await supabase
        .from('categories')
        .select('*')
        .order('created_at', { ascending: true });
        
      if (error) {
        console.error('카테고리 불러오기 실패:', error);
      } else if (cats) {
        const filteredCats = cats.filter(c => c.slug !== 'all');
        setCategories(filteredCats);
        // Default to the first category
        if (filteredCats.length > 0) {
          setCategoryId(filteredCats[0].id);
        }
      }
    }
    loadData();
  }, [router, supabase]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content || !categoryId) {
      alert('필수 항목을 모두 입력해주세요.');
      return;
    }

    setIsSubmitting(true);
    
    const { data, error } = await supabase
      .from('posts')
      .insert({
        title,
        subtitle,
        category_id: categoryId,
        thumbnail_url: thumbnailUrl || null,
        content,
        author_id: userId,
      })
      .select()
      .single();

    setIsSubmitting(false);

    if (error) {
      console.error('글 작성 실패:', error);
      alert('글 작성에 실패했습니다.');
    } else {
      alert('글이 정상적으로 발행되었습니다.');
      router.push(`/`);
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0f111a] text-slate-300 font-sans">
      <Header />
      
      <main className="flex-grow max-w-5xl mx-auto w-full px-6 py-16">
        <div className="mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4 tracking-tight">새 글 작성</h1>
          <p className="text-slate-400">개발, 디자인, 기획 등 인사이트를 공유해보세요.</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-6 bg-[#151822] p-8 rounded-xl border border-slate-800/80">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">제목 *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 bg-[#1a1d27] border border-slate-800 rounded-lg text-white focus:outline-none focus:border-slate-600 focus:ring-1 focus:ring-slate-600 transition-all placeholder-slate-600"
                placeholder="제목을 입력하세요"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">부제목</label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full px-4 py-3 bg-[#1a1d27] border border-slate-800 rounded-lg text-white focus:outline-none focus:border-slate-600 focus:ring-1 focus:ring-slate-600 transition-all placeholder-slate-600"
                placeholder="부제목을 입력하세요 (선택 사항)"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">카테고리 *</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-4 py-3 bg-[#1a1d27] border border-slate-800 rounded-lg text-white focus:outline-none focus:border-slate-600 focus:ring-1 focus:ring-slate-600 transition-all appearance-none"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">썸네일 URL</label>
                <input
                  type="url"
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  className="w-full px-4 py-3 bg-[#1a1d27] border border-slate-800 rounded-lg text-white focus:outline-none focus:border-slate-600 focus:ring-1 focus:ring-slate-600 transition-all placeholder-slate-600"
                  placeholder="https://example.com/image.jpg"
                />
              </div>
            </div>
          </div>

          <div data-color-mode="dark" className="rounded-xl overflow-hidden border border-slate-800/80 shadow-lg">
            <div className="bg-[#151822] px-6 py-4 border-b border-slate-800/80 flex items-center justify-between">
              <label className="block text-sm font-medium text-slate-400">본문 *</label>
              <span className="text-xs text-slate-500">마크다운 형식을 지원합니다</span>
            </div>
            <MDEditor
              value={content}
              onChange={setContent}
              height={600}
              preview="edit"
              textareaProps={{
                placeholder: '이곳에 마크다운으로 내용을 작성하세요...'
              }}
              style={{ borderRadius: 0, border: 'none' }}
              className="bg-[#1a1d27]"
            />
          </div>

          <div className="flex justify-end pt-6 mt-8 gap-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 py-3 border border-slate-700 rounded-lg text-slate-300 font-medium hover:bg-slate-800 hover:text-white transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-3 bg-cyan-400 text-[#0f111a] rounded-lg font-bold hover:bg-cyan-300 transition-colors shadow-lg disabled:opacity-50"
            >
              {isSubmitting ? '발행 중...' : '발행하기'}
            </button>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}
