import type { ComponentType } from 'react'
import {
  SiNetflix,
  SiYoutube,
  SiSpotify,
  SiNotion,
  SiFigma,
  SiSlack,
  SiOpenai,
  SiApple,
  SiGoogle,
  SiGithub,
  SiDropbox,
  SiNaver,
  SiKakao,
  SiTwitch,
  SiNike,
} from 'react-icons/si'
import {
  MdMovieCreation,
  MdMusicNote,
  MdWork,
  MdCloud,
  MdArticle,
  MdFitnessCenter,
  MdSubscriptions,
} from 'react-icons/md'
import type { Category } from './supabase/database.types'

type IconComponent = ComponentType<{ size?: number; className?: string; style?: React.CSSProperties }>

const SERVICE_MAP: [string[], IconComponent][] = [
  [['netflix'], SiNetflix],
  [['youtube', 'youtube premium'], SiYoutube],
  [['spotify'], SiSpotify],
  [['notion'], SiNotion],
  [['figma'], SiFigma],
  [['slack'], SiSlack],
  [['chatgpt', 'openai', 'chat gpt'], SiOpenai],
  [['apple music', 'icloud', 'apple tv', 'apple one'], SiApple],
  [['google one', 'google workspace', 'google play'], SiGoogle],
  [['github'], SiGithub],
  [['dropbox'], SiDropbox],
  [['naver', '네이버'], SiNaver],
  [['kakao', '카카오'], SiKakao],
  [['twitch'], SiTwitch],
  [['nike'], SiNike],
]

const CATEGORY_ICON: Record<Category, IconComponent> = {
  ott: MdMovieCreation,
  music: MdMusicNote,
  productivity: MdWork,
  cloud: MdCloud,
  news: MdArticle,
  fitness: MdFitnessCenter,
  other: MdSubscriptions,
}

export function getServiceIcon(name: string): IconComponent | null {
  const lower = name.toLowerCase()
  for (const [keywords, Icon] of SERVICE_MAP) {
    if (keywords.some((kw) => lower.includes(kw))) return Icon
  }
  return null
}

export function getCategoryIcon(category: Category): IconComponent {
  return CATEGORY_ICON[category] ?? MdSubscriptions
}

type ServiceIconBadgeProps = {
  name: string
  category?: Category
  color: string
  size?: 'sm' | 'md' | 'lg'
}

const SIZE_MAP = {
  sm: { badge: 'h-9 w-9 rounded-xl', icon: 16 },
  md: { badge: 'h-12 w-12 rounded-2xl', icon: 20 },
  lg: { badge: 'h-14 w-14 rounded-2xl', icon: 24 },
}

export function ServiceIconBadge({ name, category, color, size = 'sm' }: ServiceIconBadgeProps) {
  const { badge, icon: iconSize } = SIZE_MAP[size]
  const Icon = getServiceIcon(name) ?? (category ? getCategoryIcon(category) : null)

  return (
    <div
      className={`flex shrink-0 items-center justify-center font-bold text-white ${badge}`}
      style={{ backgroundColor: color }}
    >
      {Icon ? (
        <Icon size={iconSize} style={{ color: 'white' }} />
      ) : (
        <span style={{ fontSize: iconSize * 0.7 }}>{name[0]}</span>
      )}
    </div>
  )
}
