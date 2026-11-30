import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase, USER_MINI, friendlyError } from '../lib/supabase'
import { useAuth, useRequireLogin } from '../lib/auth'
import { Avatar, Empty, Header, Loading } from '../components/ui'
import { IconHeart, IconSend, IconTrash } from '../components/Icons'
import { timeAgo } from '../lib/format'
import { sized } from '../lib/unsplash'

// likes_count만 저장하므로(별도 테이블 없음) 내가 누른 좋아요는 기기에 기억
const LIKED_KEY = 'pace_liked_posts'
const getLiked = () => new Set(JSON.parse(localStorage.getItem(LIKED_KEY) || '[]'))
const saveLiked = (set) => localStorage.setItem(LIKED_KEY, JSON.stringify([...set]))

export default function PostDetail() {
  const { id } = useParams()
  const { profile } = useAuth()
  const requireLogin = useRequireLogin()
  const navigate = useNavigate()
  const [post, setPost] = useState(undefined)
  const [comments, setComments] = useState([])
  const [text, setText] = useState('')
  const [liked, setLiked] = useState(() => getLiked().has(Number(id)))
  const [error, setError] = useState('')

  const loadComments = useCallback(async () => {
    const { data } = await supabase.from('pace_comments').select(`*, user:pace_users(${USER_MINI})`)
      .eq('post_id', id).order('created_at')
    setComments(data ?? [])
  }, [id])

  useEffect(() => {
    supabase.from('pace_posts').select(`*, user:pace_users(${USER_MINI})`).eq('id', id).maybeSingle()
      .then(({ data }) => setPost(data))
    loadComments()
  }, [id, loadComments])

  if (post === undefined) return <main className="page"><Header back title="후기" /><Loading /></main>
  if (!post) return <main className="page"><Header back title="후기" /><Empty emoji="🤔" title="게시물을 찾을 수 없어요" /></main>

  const toggleLike = async () => {
    if (!requireLogin()) return
    const delta = liked ? -1 : 1
    setLiked(!liked)
    setPost((p) => ({ ...p, likes_count: Math.max(0, p.likes_count + delta) }))
    const { data, error } = await supabase.rpc('pace_like_post', { p_post_id: post.id, p_delta: delta })
    if (error) {
      setLiked(liked)
      setError(friendlyError(error))
      return
    }
    setPost((p) => ({ ...p, likes_count: data }))
    const set = getLiked()
    delta > 0 ? set.add(post.id) : set.delete(post.id)
    saveLiked(set)
  }

  const addComment = async (e) => {
    e.preventDefault()
    if (!requireLogin() || !text.trim()) return
    const { error } = await supabase.from('pace_comments').insert({ content: text.trim(), user_id: profile.id, post_id: post.id })
    if (error) return setError(friendlyError(error))
    setText('')
    loadComments()
  }

  const deleteComment = async (cid) => {
    await supabase.from('pace_comments').delete().eq('id', cid)
    loadComments()
  }

  const deletePost = async () => {
    if (!window.confirm('후기를 삭제할까요?')) return
    const { error } = await supabase.from('pace_posts').delete().eq('id', post.id)
    if (error) return setError(friendlyError(error))
    navigate(-1)
  }

  return (
    <main className="page page--comment">
      <Header back title="러닝 후기"
        right={profile?.id === post.user_id ? <button className="icon-btn" onClick={deletePost} aria-label="삭제"><IconTrash size={20} /></button> : null} />
      <article className="post-detail">
        <div className="post-card__head">
          <Avatar user={post.user} size={40} />
          <div><b>{post.user?.display_name}</b><small>@{post.user?.username} · {timeAgo(post.created_at)}</small></div>
        </div>
        {post.image_url && <img className="post-detail__img" src={sized(post.image_url, 1000)} alt="러닝 후기 이미지" />}
        <div className="post-detail__actions">
          <button className={`like-btn ${liked ? 'is-on' : ''}`} onClick={toggleLike} aria-pressed={liked}>
            <IconHeart size={24} fill={liked ? 'currentColor' : 'none'} /> {post.likes_count}
          </button>
        </div>
        <p className="post-detail__caption">{post.caption}</p>

        <section className="comments">
          <h2>댓글 {comments.length}</h2>
          {comments.length === 0 && <p className="muted">첫 댓글로 응원을 남겨보세요 👏</p>}
          <ul>
            {comments.map((c) => (
              <li key={c.id} className="comment">
                <Avatar user={c.user} size={32} />
                <div className="comment__body">
                  <b>{c.user?.display_name} <small>{timeAgo(c.created_at)}</small></b>
                  <p>{c.content}</p>
                </div>
                {profile?.id === c.user_id && (
                  <button className="icon-btn icon-btn--sm" onClick={() => deleteComment(c.id)} aria-label="댓글 삭제"><IconTrash size={16} /></button>
                )}
              </li>
            ))}
          </ul>
        </section>
        {error && <p className="form-error">{error}</p>}
      </article>

      <form className="comment-input" onSubmit={addComment}>
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={500}
          placeholder={profile ? '따뜻한 댓글을 남겨주세요' : '로그인 후 댓글을 남길 수 있어요'} onFocus={() => !profile && requireLogin()} />
        <button className="icon-btn icon-btn--primary" disabled={!text.trim()} aria-label="댓글 등록"><IconSend size={18} /></button>
      </form>
    </main>
  )
}
