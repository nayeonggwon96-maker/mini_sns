// 가벼운 인라인 SVG 아이콘 모음 (stroke 기반, currentColor 사용)
const base = (paths, { size = 22, strokeWidth = 2, fill = 'none', ...rest } = {}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor"
    strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
    {paths}
  </svg>
)

export const IconHome = (p) => base(<><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V20h5v-6h4v6h5V9.5" /></>, p)
export const IconSearch = (p) => base(<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>, p)
export const IconBolt = (p) => base(<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />, p)
export const IconActivity = (p) => base(<path d="M3 12h4l3 8 4-16 3 8h4" />, p)
export const IconUser = (p) => base(<><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></>, p)
export const IconPlus = (p) => base(<path d="M12 5v14M5 12h14" />, p)
export const IconBack = (p) => base(<path d="m15 18-6-6 6-6" />, p)
export const IconHeart = (p) => base(<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8Z" />, p)
export const IconComment = (p) => base(<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />, p)
export const IconPin = (p) => base(<><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></>, p)
export const IconClock = (p) => base(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>, p)
export const IconUsers = (p) => base(<><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5" /><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.6c2 .6 3.5 2.4 3.5 5.4" /></>, p)
export const IconRefresh = (p) => base(<><path d="M20 11a8 8 0 0 0-14.9-3.9L4 9" /><path d="M4 4v5h5" /><path d="M4 13a8 8 0 0 0 14.9 3.9L20 15" /><path d="M20 20v-5h-5" /></>, p)
export const IconRoute = (p) => base(<><circle cx="6" cy="19" r="2" /><circle cx="18" cy="5" r="2" /><path d="M8 19h8.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H16" /></>, p)
export const IconGauge = (p) => base(<><path d="M12 14l4-4" /><path d="M3.3 17a9 9 0 1 1 17.4 0" /></>, p)
export const IconCheck = (p) => base(<path d="m5 12 5 5L20 7" />, p)
export const IconSettings = (p) => base(<><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" /></>, p)
export const IconTrash = (p) => base(<><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></>, p)
export const IconSend = (p) => base(<path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" />, p)
