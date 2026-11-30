import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase, friendlyError } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { Avatar, BottomBar, Header } from '../components/ui'
import ImagePicker from '../components/ImagePicker'
import { sized } from '../lib/unsplash'

/**
 * 게시물 작성
 * 1단계 후기 입력 → 2·3단계 Unsplash 랜덤 이미지 중 선택(새로고침 가능) → 4단계 확인 후 image_url 저장
 */
export default function PostCreate() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [caption, setCaption] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async () => {
    setBusy(true)
    setError('')
    const { data, error } = await supabase
      .from('pace_posts')
      .insert({ user_id: profile.id, caption: caption.trim(), image_url: imageUrl || null })
      .select('id')
      .single()
    setBusy(false)
    if (error) return setError(friendlyError(error))
    navigate(`/posts/${data.id}`, { replace: true })
  }

  return (
    <main className="page">
      <Header back title="러닝 후기 쓰기" />
      <div className="steps"><span className="on" /><span className={step >= 2 ? 'on' : ''} /><span className={step >= 3 ? 'on' : ''} /></div>

      <div className="content form">
        {step === 1 && (
          <>
            <h2 className="onb-title">오늘의 러닝은 어땠나요? ✍️</h2>
            <textarea className="big-textarea" rows={8} value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={1000}
              placeholder="코스, 페이스, 함께 달린 사람들, 느낀 점 등을 자유롭게 남겨주세요." autoFocus />
            <small className="count">{caption.length}/1000</small>
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="onb-title">어울리는 사진을 골라요 📸</h2>
            <ImagePicker value={imageUrl} onChange={setImageUrl} />
          </>
        )}

        {step === 3 && (
          <>
            <h2 className="onb-title">이렇게 올라가요 👀</h2>
            <div className="card post-card post-card--preview">
              <div className="post-card__head">
                <Avatar user={profile} size={34} />
                <div><b>{profile.display_name}</b><small>@{profile.username} · 방금 전</small></div>
              </div>
              {imageUrl && <img className="post-card__img" src={sized(imageUrl, 800)} alt="선택한 이미지" />}
              <p className="post-card__caption">{caption}</p>
            </div>
          </>
        )}
        {error && <p className="form-error">{error}</p>}
      </div>

      <BottomBar>
        {step === 1 && <button className="btn btn--primary btn--block" disabled={!caption.trim()} onClick={() => setStep(2)}>다음 · 이미지 고르기</button>}
        {step === 2 && (
          <div className="btn-row">
            <button className="btn btn--ghost" onClick={() => setStep(1)}>이전</button>
            <button className="btn btn--primary" onClick={() => setStep(3)}>{imageUrl ? '다음' : '이미지 없이 진행'}</button>
          </div>
        )}
        {step === 3 && (
          <div className="btn-row">
            <button className="btn btn--ghost" onClick={() => setStep(2)}>이전</button>
            <button className="btn btn--primary" disabled={busy} onClick={submit}>{busy ? '올리는 중…' : '후기 올리기'}</button>
          </div>
        )}
      </BottomBar>
    </main>
  )
}
