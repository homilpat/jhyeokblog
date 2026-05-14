'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { useParams } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import dynamic from 'next/dynamic'
import '@uiw/react-md-editor/markdown-editor.css';
import '@uiw/react-markdown-preview/markdown.css';

const MarkdownPreview = dynamic(
  () => import('@uiw/react-markdown-preview').then((mod) => mod.default),
  { ssr: false }
);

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
  likes_count: number
}

type Comment = {
  id: string
  content: string
  author_id: string
  created_at: string
}

export default function PostDetail() {
  const params = useParams()
  const postId = params.id as string
  
  const supabase = createClient()
  const [post, setPost] = useState<Post | null>(null)
  const [loading, setLoading] = useState(true)
  const [isLiked, setIsLiked] = useState(false)
  const [isLikeLoading, setIsLikeLoading] = useState(false)
  
  const [comments, setComments] = useState<Comment[]>([])
  const [commentContent, setCommentContent] = useState('')
  const [isCommentSubmitting, setIsCommentSubmitting] = useState(false)
  const [userId, setUserId] = useState<string | null>(null)

  useEffect(() => {
    if (!postId) return
    
    const fetchPost = async () => {
      setLoading(true)
      
      // Get current user
      const { data: { user } } = await supabase.auth.getUser()
      setUserId(user?.id || null)

      const { data, error } = await supabase
        .from('posts')
        .select('*, categories(name)')
        .eq('id', postId)
        .single()
        
      if (!error && data) {
        setPost({
          ...data,
          category_name: data.categories?.name,
          read_time: Math.max(3, Math.floor((data.content?.length || 0) / 500)) + ' min read'
        })
      }
      setLoading(false)
    }

    const fetchComments = async () => {
      const { data, error } = await supabase
        .from('comments')
        .select('*')
        .eq('post_id', postId)
        .order('created_at', { ascending: true })
      
      if (!error && data) {
        setComments(data)
      }
    }
    
    fetchPost()
    fetchComments()
  }, [postId, supabase])

  const handleLike = async () => {
    if (!post || isLikeLoading) return
    
    setIsLikeLoading(true)
    const newLikesCount = isLiked ? post.likes_count - 1 : post.likes_count + 1
    
    // Optimistic update
    setPost({ ...post, likes_count: newLikesCount })
    setIsLiked(!isLiked)

    const { error } = await supabase.rpc(
      isLiked ? 'decrement_likes' : 'increment_likes', 
      { post_id: postId }
    )

    if (error) {
      console.error('Error updating likes:', error)
      // Rollback on error
      setPost({ ...post, likes_count: post.likes_count })
      setIsLiked(isLiked)
    }
    
    setIsLikeLoading(false)
  }

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href)
    alert('링크가 클립보드에 복사되었습니다!')
  }

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId) {
      alert('댓글을 작성하려면 로그인이 필요합니다.')
      return
    }
    if (!commentContent.trim()) return

    setIsCommentSubmitting(true)
    const { data, error } = await supabase
      .from('comments')
      .insert({
        content: commentContent,
        post_id: postId,
        author_id: userId
      })
      .select()
      .single()

    if (!error && data) {
      setComments([...comments, data])
      setCommentContent('')
    } else {
      console.error('Error submitting comment:', error)
      alert('댓글 작성에 실패했습니다.')
    }
    setIsCommentSubmitting(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#0f111a] text-slate-300 font-sans">
        <Header />
        <main className="flex-grow max-w-4xl mx-auto w-full px-6 sm:px-8 py-16 animate-pulse">
          <div className="h-6 bg-slate-800 rounded w-1/4 mb-6" />
          <div className="h-12 bg-slate-800 rounded w-3/4 mb-8" />
          <div className="h-10 bg-slate-800 rounded w-full mb-16" />
          <div className="space-y-4">
            <div className="h-4 bg-slate-800 rounded w-full" />
            <div className="h-4 bg-slate-800 rounded w-full" />
            <div className="h-4 bg-slate-800 rounded w-5/6" />
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  if (!post) {
    return (
      <div className="min-h-screen flex flex-col bg-[#0f111a] text-slate-300 font-sans">
        <Header />
        <main className="flex-grow flex items-center justify-center">
          <p className="text-slate-500">게시글을 찾을 수 없습니다.</p>
        </main>
        <Footer />
      </div>
    )
  }

  // Generate mock tags based on category
  const tags = [
    `#${post.category_name || 'Development'}`,
    '#Architecture',
    '#TypeScript'
  ]

  return (
    <div className="min-h-screen flex flex-col bg-[#0f111a] text-slate-300 font-sans">
      <Header />

      <main className="flex-grow max-w-[800px] mx-auto w-full px-6 sm:px-8 py-16">
        {/* Top Meta Info */}
        <div className="mb-10">
          <div className="flex gap-2 mb-6">
            <span className="px-2 py-1 bg-slate-800 border border-slate-700 text-slate-300 text-[10px] font-bold uppercase tracking-widest rounded-sm">
              {post.category_name || 'UNCATEGORIZED'}
            </span>
            <span className="px-2 py-1 bg-slate-800 border border-slate-700 text-slate-300 text-[10px] font-bold uppercase tracking-widest rounded-sm">
              SYSTEM DESIGN
            </span>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight mb-8">
            {post.title}
          </h1>

          <div className="flex items-center gap-4 border-b border-slate-800/80 pb-8">
            <div className="w-12 h-12 rounded-full bg-slate-700 overflow-hidden relative border border-slate-600">
              <Image src="/next.svg" alt="author" fill className="object-cover opacity-50" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-white">Alex Chen</span>
              <span className="text-xs text-slate-400">
                Senior Systems Architect · {new Date(post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} · {post.read_time || '8 min read'}
              </span>
            </div>
          </div>
        </div>

        {/* Content Body */}
        {/* Content Body */}
        <article className="mb-16" data-color-mode="dark">
          {post.subtitle && (
            <p className="text-xl text-slate-400 mb-8 leading-relaxed font-medium">
              {post.subtitle}
            </p>
          )}
          <MarkdownPreview 
            source={post.content || ''} 
            style={{ backgroundColor: 'transparent' }} 
            className="prose prose-invert prose-slate max-w-none prose-a:text-cyan-400 hover:prose-a:text-cyan-300"
          />
        </article>

        {/* Share & Tags Toolbar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-6 border-t border-slate-800/80 gap-6 mb-16">
          <div className="flex items-center gap-3">
            <button 
              onClick={handleLike}
              disabled={isLikeLoading}
              className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-colors ${
                isLiked 
                ? 'bg-cyan-400 border-cyan-400 text-[#0f111a]' 
                : 'border-slate-700 bg-slate-800/50 text-white hover:bg-slate-800'
              }`}
            >
              <svg className={`w-4 h-4 ${isLiked ? 'fill-current' : 'text-slate-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <span className="text-sm font-medium">Like</span>
              <span className={`text-sm pl-2 border-l ${isLiked ? 'border-[#0f111a]/30' : 'border-slate-700 text-slate-400'}`}>
                {post.likes_count || 0}
              </span>
            </button>
            <button 
              onClick={handleShare}
              className="flex items-center gap-2 px-4 py-2 rounded-full border border-slate-700 bg-slate-800/50 text-white hover:bg-slate-800 transition-colors"
            >
              <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
              <span className="text-sm font-medium">Share</span>
            </button>
          </div>
          <div className="flex gap-2 flex-wrap">
            {tags.map((tag, i) => (
              <span key={i} className="px-3 py-1 rounded border border-slate-800 text-xs font-medium text-slate-400">
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Discussion Section */}
        <section className="mb-20">
          <h2 className="text-2xl font-bold text-white mb-8">Discussion ({comments.length})</h2>
          
          <form onSubmit={handleSubmitComment} className="flex gap-4 mb-12">
            <div className="w-10 h-10 rounded-full bg-slate-800 flex-shrink-0 border border-slate-700 flex items-center justify-center text-slate-500 overflow-hidden relative">
              <Image src="/next.svg" alt="me" fill className="object-cover opacity-20" />
            </div>
            <div className="flex-grow flex flex-col items-end gap-3">
              <textarea 
                value={commentContent}
                onChange={(e) => setCommentContent(e.target.value)}
                className="w-full bg-[#151822] border border-slate-800 rounded-lg p-4 text-sm text-white focus:outline-none focus:border-slate-600 focus:ring-1 focus:ring-slate-600 min-h-[100px] resize-y"
                placeholder={userId ? "Add to the discussion..." : "Please login to comment"}
                disabled={!userId || isCommentSubmitting}
              ></textarea>
              <button 
                type="submit"
                disabled={!userId || isCommentSubmitting || !commentContent.trim()}
                className="px-5 py-2 bg-slate-800 text-white text-sm font-medium rounded-md hover:bg-slate-700 transition-colors disabled:opacity-50"
              >
                {isCommentSubmitting ? 'Posting...' : 'Post Comment'}
              </button>
            </div>
          </form>

          <div className="space-y-8">
            {comments.length > 0 ? (
              comments.map((comment) => (
                <div key={comment.id} className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-700 flex-shrink-0 flex items-center justify-center text-white font-bold text-xs">
                    {comment.author_id.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-grow bg-[#151822] border border-slate-800/80 rounded-xl p-5">
                    <div className="flex justify-between items-center mb-3">
                      <span className="font-bold text-white text-sm">User</span>
                      <span className="text-xs text-slate-500">
                        {new Date(comment.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {comment.content}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-10 text-center border-t border-slate-800/50">
                <p className="text-slate-500 text-sm">아직 작성된 댓글이 없습니다. 첫 번째 댓글을 남겨보세요!</p>
              </div>
            )}
          </div>
        </section>


      </main>

      <Footer />
    </div>
  )
}
