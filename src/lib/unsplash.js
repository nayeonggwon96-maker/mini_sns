// Unsplash API로 러닝 관련 랜덤 이미지를 가져옵니다.
// VITE_UNSPLASH_ACCESS_KEY가 없거나 요청이 실패하면, 미리 골라둔 Unsplash 러닝 사진에서 랜덤으로 보여줍니다.
const ACCESS_KEY = import.meta.env.VITE_UNSPLASH_ACCESS_KEY

const FALLBACK_IDS = [
  '1476480862126-209bfaa8edc8', '1552674605-db6ffd4facb5', '1571008887538-b36bb32f4571',
  '1530143311094-34d807799e8f', '1461897104016-0b3b00cc81ee', '1486218119243-13883505764c',
  '1502904550040-7534597429ae', '1483721310020-03333e577078', '1594882645126-14020914d58d',
  '1513593771513-7b58b6c4af38', '1452626038306-9aae5e071dd3', '1508609349937-5ec4ae374ebf',
  '1532444458054-01a7dd3e9fca', '1590333748338-d629e4564ad9',
]

/** Fisher-Yates 셔플 */
const shuffle = (arr) => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** 이미지 표시용 URL (크기 파라미터 부착) */
export const sized = (url, w = 800) => {
  if (!url) return url
  if (!url.includes('images.unsplash.com')) return url
  const base = url.split('?')[0]
  return `${base}?w=${w}&q=80&auto=format&fit=crop`
}

/** @returns {Promise<{id:string,url:string,thumb:string,credit?:string}[]>} */
export async function randomRunningImages(count = 6) {
  if (ACCESS_KEY) {
    try {
      const res = await fetch(
        `https://api.unsplash.com/photos/random?query=running&orientation=squarish&count=${count}`,
        { headers: { Authorization: `Client-ID ${ACCESS_KEY}` } },
      )
      if (res.ok) {
        const data = await res.json()
        return data.map((p) => ({
          id: p.id,
          url: p.urls.raw.split('?')[0],
          thumb: p.urls.small,
          credit: p.user?.name,
        }))
      }
    } catch {
      /* 아래 대체 이미지 사용 */
    }
  }
  return shuffle(FALLBACK_IDS)
    .slice(0, count)
    .map((id) => {
      const url = `https://images.unsplash.com/photo-${id}`
      return { id, url, thumb: sized(url, 400) }
    })
}
