import { Children, useCallback, useEffect, useRef, useState } from 'react'

/**
 * 가로 슬라이더
 * - 터치: 브라우저 기본 스크롤 + scroll-snap으로 카드 단위 멈춤
 * - 마우스: 끌어서(drag) 넘기기, 놓으면 가까운 카드에 맞춰 정렬
 * - 하단 점(인디케이터)으로 현재 위치 표시 및 이동
 */
export default function Slider({ children, label = '슬라이드' }) {
  const trackRef = useRef(null)
  const drag = useRef({ active: false, startX: 0, startScroll: 0, moved: false })
  const [index, setIndex] = useState(0)
  const count = Children.count(children)

  // 각 카드의 스크롤 위치 (첫 카드 기준)
  const offsets = useCallback(() => {
    const el = trackRef.current
    if (!el || !el.children.length) return []
    const first = el.children[0].offsetLeft
    const max = el.scrollWidth - el.clientWidth
    return [...el.children].map((c) => Math.min(c.offsetLeft - first, max))
  }, [])

  const nearestIndex = useCallback(() => {
    const el = trackRef.current
    const list = offsets()
    if (!el || !list.length) return 0
    // 끝까지 밀었으면 마지막 점을 활성화
    if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 2) return list.length - 1
    let best = 0
    list.forEach((o, i) => { if (Math.abs(o - el.scrollLeft) < Math.abs(list[best] - el.scrollLeft)) best = i })
    return best
  }, [offsets])

  const goTo = (i) => {
    const list = offsets()
    trackRef.current?.scrollTo({ left: list[i] ?? 0, behavior: 'smooth' })
  }

  const onScroll = () => setIndex(nearestIndex())

  useEffect(() => { setIndex(0) }, [count])

  // ===== 마우스 드래그 =====
  const onPointerDown = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    const el = trackRef.current
    drag.current = { active: true, startX: e.clientX, startScroll: el.scrollLeft, moved: false }
  }

  const onPointerMove = (e) => {
    const d = drag.current
    if (!d.active) return
    const dx = e.clientX - d.startX
    // 5px 이상 움직였을 때부터 드래그로 판단 (그냥 클릭은 링크로 동작)
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true
      trackRef.current.classList.add('is-dragging')
    }
    if (d.moved) trackRef.current.scrollLeft = d.startScroll - dx
  }

  const endDrag = () => {
    const d = drag.current
    if (!d.active) return
    d.active = false
    if (!d.moved) return
    trackRef.current.classList.remove('is-dragging')
    goTo(nearestIndex())
    // 드래그 직후 발생하는 클릭만 무시하고, 다음 클릭은 정상 동작하도록 초기화
    setTimeout(() => { d.moved = false }, 0)
  }

  // 드래그 후에는 카드 링크가 클릭되지 않도록
  const onClickCapture = (e) => {
    if (drag.current.moved) {
      e.preventDefault()
      e.stopPropagation()
      drag.current.moved = false
    }
  }

  return (
    <div className="slider" role="region" aria-roledescription="carousel" aria-label={label}>
      <div
        ref={trackRef}
        className="h-scroll slider__track"
        onScroll={onScroll}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={onClickCapture}
        onDragStart={(e) => e.preventDefault()}
      >
        {children}
      </div>
      {count > 1 && (
        <div className="slider__dots">
          {Array.from({ length: count }, (_, i) => (
            <button key={i} type="button" className={`slider__dot ${i === index ? 'is-on' : ''}`}
              onClick={() => goTo(i)} aria-label={`${i + 1}번째로 이동`} aria-current={i === index} />
          ))}
        </div>
      )}
    </div>
  )
}
