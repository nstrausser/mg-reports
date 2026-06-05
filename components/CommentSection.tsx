'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Comment } from '@/types'
import { MessageSquare, Trash2, Send } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function CommentSection({
  reportId, comments, currentUserId, currentUserRole
}: {
  reportId: string
  comments: Comment[]
  currentUserId: string
  currentUserRole: string
}) {
  const [body, setBody] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!body.trim()) return
    setLoading(true)
    await supabase.from('comments').insert({ report_id: reportId, author_id: currentUserId, body: body.trim() })
    setBody('')
    setLoading(false)
    router.refresh()
  }

  const handleDelete = async (commentId: string) => {
    await supabase.from('comments').delete().eq('id', commentId)
    router.refresh()
  }

  return (
    <div className="bg-white rounded shadow-sm overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
        <MessageSquare size={15} className="text-[#696969]" />
        <span className="text-sm font-semibold text-[#212121]">Comments ({comments.length})</span>
      </div>

      <div className="divide-y divide-gray-50">
        {comments.length === 0 && (
          <div className="px-4 py-6 text-sm text-[#696969] text-center">No comments yet.</div>
        )}
        {comments.map(comment => (
          <div key={comment.id} className="px-4 py-3 flex gap-3">
            <div className="flex-1">
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-xs font-semibold text-[#212121]">
                  {comment.profiles?.full_name || comment.profiles?.email}
                </span>
                {comment.profiles?.role === 'admin' && (
                  <span className="text-xs text-[#DD1F2A] font-medium uppercase tracking-wider">Admin</span>
                )}
                <span className="text-xs text-[#696969]">
                  {new Date(comment.created_at).toLocaleString()}
                </span>
              </div>
              <p className="text-sm text-[#212121]">{comment.body}</p>
            </div>
            {(comment.author_id === currentUserId || currentUserRole === 'admin') && (
              <button
                onClick={() => handleDelete(comment.id)}
                className="text-gray-300 hover:text-[#DD1F2A] transition-colors shrink-0"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="p-4 border-t border-gray-100 flex gap-3">
        <input
          value={body}
          onChange={e => setBody(e.target.value)}
          placeholder="Add a comment..."
          className="flex-1 border border-gray-200 rounded px-3 py-2 text-sm outline-none focus:border-[#DD1F2A]"
        />
        <button
          type="submit"
          disabled={loading || !body.trim()}
          className="flex items-center gap-2 bg-[#212121] text-white px-4 py-2 rounded text-sm font-medium hover:bg-black transition-colors disabled:opacity-40"
        >
          <Send size={14} /> Post
        </button>
      </form>
    </div>
  )
}
