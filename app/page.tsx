'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'

type Category = {
  id: string
  name: string
  slug: string
}

type Post = {
  id: string
  title: string
  subtitle: string
  content: string
  thumbnail_url: string
  created_at: string
  category_id: string
  category_name?: string
  read_time?: string
}

export default function Home() {
  const supabase = createClient()
  const [categories, setCategories] = useState<Category[]>([])
  const [posts, setPosts] = useState<Post[]>([])
  const [totalPosts, setTotalPosts] = useState(0)
  
  const [currentCategory, setCurrentCategory] = useState<string>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [loading, setLoading] = useState(true)
  
  // Featured post is the first one if we are on page 1 and 'all' categories
  const featuredPost = currentPage === 1 && currentCategory === 'all' && posts.length > 0 ? posts[0] : null
  const gridPosts = featuredPost ? posts.slice(1) : posts
  
  const POSTS_PER_PAGE = 7

  useEffect(() => {
    const fetchCategories = async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('created_at', { ascending: true })
      
      if (!error && data) {
        setCategories([{ id: 'all', name: '전체', slug: 'all' }, ...data.filter(c => c.slug !== 'all')])
      } else {
        setCategories([{ id: 'all', name: '전체', slug: 'all' }])
      }
    }
    fetchCategories()
  }, [supabase])

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true)
      
      let query = supabase
        .from('posts')
        .select('*, categories(name)', { count: 'exact' })
        
      if (currentCategory !== 'all') {
        const categoryId = categories.find(c => c.slug === currentCategory)?.id
        if (categoryId && categoryId !== 'all') {
          query = query.eq('category_id', categoryId)
        }
      }
      
      const limit = (currentPage === 1 && currentCategory === 'all') ? 7 : 6
      const from = currentPage === 1 ? 0 : 7 + (currentPage - 2) * 6
      const to = from + limit - 1
      
      query = query.order('created_at', { ascending: false }).range(from, to)
      
      const { data, error, count } = await query
      
      if (!error && data) {
        setPosts(data.map((post: any) => ({
          ...post,
          category_name: post.categories?.name,
          read_time: Math.max(3, Math.floor((post.content?.length || 0) / 500)) + ' min read'
        })))
        if (count !== null) setTotalPosts(count)
      } else {
        setPosts([])
        setTotalPosts(0)
      }
      setLoading(false)
    }
    
    if (categories.length > 0) fetchPosts()
  }, [currentCategory, currentPage, categories, supabase])

  let totalPages = 1
  if (totalPosts > 0) {
    if (currentCategory === 'all') {
      totalPages = 1 + Math.ceil(Math.max(0, totalPosts - 7) / 6)
    } else {
      totalPages = Math.ceil(totalPosts / 6)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0f111a] text-slate-300 font-sans">
      <Header />

      <main className="flex-grow max-w-6xl mx-auto w-full px-6 sm:px-8 py-16">
        <div className="flex flex-col items-center text-center space-y-4 mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
            개발자를 위해 만들어졌습니다.
          </h1>
          <p className="text-slate-400 max-w-2xl text-lg">
            현대 소프트웨어 엔지니어링, 아키텍처 및 코딩 기술에 대한 생각, 이야기 및 아이디어.
          </p>
        </div>

        <div className="mb-10 flex flex-wrap justify-center gap-2">
          {categories.map((category) => (
            <button
              key={category.slug}
              onClick={() => {
                setCurrentCategory(category.slug)
                setCurrentPage(1)
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-colors uppercase ${
                currentCategory === category.slug
                  ? 'bg-slate-700 text-white'
                  : 'bg-[#1a1d27] text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-12 animate-pulse">
            <div className="w-full h-96 bg-[#1a1d27] rounded-xl border border-slate-800" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-80 bg-[#1a1d27] rounded-xl border border-slate-800" />
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-10">
            {featuredPost && (
              <Link href={`/posts/${featuredPost.id}`} className="block rounded-xl border border-slate-800/80 bg-[#151822] overflow-hidden flex flex-col md:flex-row group hover:border-slate-700 transition-colors cursor-pointer">
                <div className="w-full md:w-1/2 relative min-h-[300px] md:min-h-full">
                  {featuredPost.thumbnail_url ? (
                    <Image
                      src={featuredPost.thumbnail_url}
                      alt={featuredPost.title}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-slate-800 flex items-center justify-center">No Image</div>
                  )}
                </div>
                <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
                  <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wider mb-4">
                    <span className="px-2 py-1 bg-slate-800/80 text-slate-300 rounded">
                      {featuredPost.category_name || 'Uncategorized'}
                    </span>
                    <span className="text-slate-500">{featuredPost.read_time || '8 min read'}</span>
                  </div>
                  <h2 className="text-3xl font-bold text-white mb-4 leading-snug group-hover:text-cyan-400 transition-colors">
                    {featuredPost.title}
                  </h2>
                  <p className="text-slate-400 line-clamp-3 mb-8">
                    {featuredPost.subtitle || featuredPost.content}
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-700 overflow-hidden relative">
                      <Image src="/next.svg" alt="author" fill className="object-cover opacity-50" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-white">Alex Mercer</span>
                      <span className="text-xs text-slate-500">{new Date(featuredPost.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                  </div>
                </div>
              </Link>
            )}

            {gridPosts.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {gridPosts.map((post) => (
                  <Link href={`/posts/${post.id}`} key={post.id} className="rounded-xl border border-slate-800/80 bg-[#151822] overflow-hidden group hover:border-slate-700 transition-colors cursor-pointer flex flex-col">
                    <div className="w-full h-48 relative border-b border-slate-800/80">
                      {post.thumbnail_url ? (
                        <Image
                          src={post.thumbnail_url}
                          alt={post.title}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="absolute inset-0 bg-slate-800 flex items-center justify-center">No Image</div>
                      )}
                    </div>
                    <div className="p-6 flex flex-col flex-grow">
                      <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider mb-4">
                        <span className="px-2 py-1 bg-slate-800/80 text-slate-300 rounded">
                          {post.category_name || 'Uncategorized'}
                        </span>
                        <span className="text-slate-500">{post.read_time || '5 min read'}</span>
                      </div>
                      <h3 className="text-xl font-bold text-white mb-3 group-hover:text-cyan-400 transition-colors">
                        {post.title}
                      </h3>
                      <p className="text-slate-400 text-sm line-clamp-3 mb-6 flex-grow">
                        {post.subtitle || post.content}
                      </p>
                      <div className="pt-4 border-t border-slate-800/60 flex items-center justify-between">
                        <span className="text-xs text-slate-500">
                          {new Date(post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {posts.length === 0 && (
              <div className="py-20 text-center text-slate-500 border border-slate-800 border-dashed rounded-xl">
                등록된 게시글이 없습니다.
              </div>
            )}
          </div>
        )}

        {!loading && totalPages > 1 && (
          <div className="mt-16 flex justify-center">
            <nav className="flex items-center gap-2 text-sm font-medium">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 rounded border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-50 transition-colors"
              >
                &lsaquo;
              </button>
              
              {Array.from({ length: totalPages }).map((_, i) => {
                const pageNum = i + 1;
                if (totalPages > 5 && pageNum > 3 && pageNum < totalPages && pageNum !== currentPage) {
                  if (pageNum === 4) return <span key="dots" className="px-2 text-slate-500">...</span>;
                  return null;
                }
                
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`min-w-[32px] h-8 flex items-center justify-center rounded border transition-colors ${
                      currentPage === pageNum
                        ? 'bg-cyan-400 border-cyan-400 text-[#0f111a]'
                        : 'border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800'
                    }`}
                  >
                    {pageNum}
                  </button>
                )
              })}
              
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 rounded border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-50 transition-colors flex items-center gap-1"
              >
                Next &rsaquo;
              </button>
            </nav>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
