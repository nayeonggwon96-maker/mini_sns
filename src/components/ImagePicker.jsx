import { useCallback, useEffect, useState } from 'react'
import { randomRunningImages } from '../lib/unsplash'
import { IconCheck, IconRefresh } from './Icons'
import { Loading } from './ui'

/** Unsplash 러닝 이미지 랜덤 선택기 (새로고침으로 다른 이미지 보기) */
export default function ImagePicker({ value, onChange }) {
  const [images, setImages] = useState(null)

  const refresh = useCallback(async () => {
    setImages(null)
    setImages(await randomRunningImages(6))
  }, [])

  useEffect(() => { refresh() }, [refresh])

  return (
    <div className="image-picker">
      <div className="image-picker__head">
        <span>마음에 드는 러닝 이미지를 골라주세요</span>
        <button type="button" className="text-btn" onClick={refresh}><IconRefresh size={16} /> 새로고침</button>
      </div>
      {!images ? <Loading /> : (
        <div className="image-grid">
          {images.map((img) => {
            const on = value === img.url
            return (
              <button type="button" key={img.id} className={`image-grid__item ${on ? 'is-on' : ''}`}
                onClick={() => onChange(on ? '' : img.url)} aria-pressed={on}>
                <img src={img.thumb} alt="러닝 이미지 후보" loading="lazy" />
                {on && <span className="image-grid__check"><IconCheck size={18} /></span>}
              </button>
            )
          })}
        </div>
      )}
      <small className="muted">Photos from Unsplash</small>
    </div>
  )
}
