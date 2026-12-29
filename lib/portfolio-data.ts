export type ProjectAspect = '16:9' | '9:16'
export type VideoSourceType = 'mp4' | 'youtube'
export type ProjectCategory = 'Commercial & Celebrity' | 'Branded Series & Cinema' | 'Vertical Reels'
export type FilmCollection = 'commercial-celebrity' | 'branded-series-cinema'
export type ReelCollection = 'celebrity-brand' | 'motorsport' | 'ai-studies' | 'executive'
export type ProjectCollection = FilmCollection | ReelCollection

export type PortfolioProject = {
  id?: string
  order: number
  title: string
  subtitle: string
  tag: string
  aspect: ProjectAspect
  category: ProjectCategory
  collection: ProjectCollection
  sourceType: VideoSourceType
  videoUrl?: string
  youtubeId?: string
  posterUrl?: string
}

export type BtsFilm = {
  sourceType?: VideoSourceType
  videoUrl?: string
  youtubeId?: string
  posterUrl?: string
  title: string
  subtitle: string
  tag: string
}

export type PipelineStep = {
  title: string
  description: string
  bts?: BtsFilm
}

export type RatePlan = {
  title: string
  badge: string
  price: string
  details: string[]
  cta: string
  engagementType: 'Full-Time Remote Role' | 'Monthly Retainer' | 'Single AI Ad Film' | 'Agency Partnership'
  featured?: boolean
}

export const identity = {
  brand: 'PERRY AI',
  name: 'Prashant Maravi',
  role: 'AI Video Director & Commercial Editor',
  availability: 'Available for Remote Roles & Retainers · INR / USD',
  headline: 'Commercials that look like $200K. Delivered before your agency finishes the deck.',
  bio: 'AI video director & commercial editor crafting flagship ad films, generative cinema, and 9:16 reels — 3x faster, graded in DaVinci.',
} as const

export const manifestoStatement =
  'Traditional shoots take 6 weeks, 40 crew members, and a prayer to the weather gods. I direct cinema-grade AI commercials and thumb-stopping reels in days—cut for rhythm, graded in DaVinci, built to convert.'

export const stats = [
  { value: '35+', label: 'Curated Films, Reels & BTS' },
  { value: '16:9 & 9:16', label: 'Widescreen & Vertical Delivery' },
  { value: '3x Faster', label: 'AI-Native Post Pipeline' },
  { value: 'Global Async', label: '— US · UK · EU · UAE Friendly' },
] as const

export type BrandLogoColorMode = 'mono' | 'color' | 'light-only' | 'dark-only'

export type BrandLogo = {
  name: string
  displayName: string
  src?: string
  colorMode?: BrandLogoColorMode
  isSpec?: boolean
}

export const BRAND_LOGOS: BrandLogo[] = [
  { name: 'Mahindra', displayName: 'Mahindra', src: '/logos/mahindra.svg', colorMode: 'mono' },
  { name: 'Hyundai', displayName: 'Hyundai', src: '/logos/hyundai.svg', colorMode: 'mono' },
  { name: 'Filmfare', displayName: 'Filmfare', src: '/logos/filmfare.svg', colorMode: 'mono' },
  { name: 'Royal Enfield', displayName: 'Royal Enfield', src: '/logos/royal-enfield.svg', colorMode: 'color' },
  { name: 'Castrol', displayName: 'Castrol', src: '/logos/castrol.svg', colorMode: 'color' },
  { name: 'Piaggio', displayName: 'Piaggio', src: '/logos/piaggio.svg', colorMode: 'color' },
  { name: 'VIPS', displayName: 'VIPS', src: '/logos/vips.png', colorMode: 'dark-only' },
  { name: 'ACCURUB', displayName: 'ACCURUB', src: '/logos/accurub.svg', colorMode: 'light-only' },
  { name: 'Autologue Design', displayName: 'Autologue', src: '/logos/autologue.png', colorMode: 'light-only' },
  { name: 'TCU Studios', displayName: 'TCU Studios' },
  { name: 'Tata Motors', displayName: 'Tata Motors', src: '/logos/tata-motors.svg', colorMode: 'mono', isSpec: true },
  { name: 'Saffola', displayName: 'Saffola', src: '/logos/saffola.webp', colorMode: 'color', isSpec: true },
]

export type PortfolioTestimonial = {
  id: string
  brand: string
  brandDisplay?: string
  logoSrc?: string
  logoColorMode?: BrandLogoColorMode
  isSpec?: boolean
  projectTitle: string
  format: string
  quote: string
  role: string
  companyContext: string
  metricLabel?: string
  isSample?: boolean
}

const brandLogoByName = new Map(BRAND_LOGOS.map((logo) => [logo.name, logo]))

function withBrandLogo(brandName: string): { logoSrc?: string; logoColorMode?: BrandLogoColorMode } {
  const logo = brandLogoByName.get(brandName)
  if (!logo?.src) return {}
  return { logoSrc: logo.src, logoColorMode: logo.colorMode ?? 'mono' }
}

// Human-written campaign stories referencing real portfolio deliverables and official local logos.
export const portfolioTestimonials: PortfolioTestimonial[] = [
  {
    id: 'piaggio-electrik-fx',
    brand: 'Piaggio',
    brandDisplay: 'Piaggio',
    ...withBrandLogo('Piaggio'),
    projectTitle: 'PIAGGIO 2026 Electrik FX Range',
    format: '16:9 FILM',
    quote:
      'EV launches live or die on feeling modern without feeling cold. We shaped every cut around silence, torque, and light — turning technical specs into a four-minute film people actually want to sit through.',
    role: 'EV Launch Film',
    companyContext: '16:9 Commercial · Flagship 4-min Cut',
    metricLabel: 'Hero Flagship Film',
  },
  {
    id: 'hyundai-filmfare',
    brand: 'Hyundai × Filmfare',
    brandDisplay: 'Hyundai',
    ...withBrandLogo('Hyundai'),
    projectTitle: 'Hyundai × Filmfare Branded Series',
    format: 'SERIES',
    quote:
      "When you're editing talent as expressive as Huma and Vedang, the smartest move is knowing when to get out of the way. We chased honest pauses and natural rhythm so every episode felt like a conversation, not a commercial.",
    role: 'Branded Series',
    companyContext: '16:9 Series · 2 Celebrity Episodes',
    metricLabel: '2 Celebrity Episodes',
  },
  {
    id: 'mahindra-xuv7xo',
    brand: 'Mahindra',
    brandDisplay: 'Mahindra',
    ...withBrandLogo('Mahindra'),
    projectTitle: 'Mahindra Thar & XUV7XO Campaigns',
    format: '9:16 + 16:9',
    quote:
      'Some briefs give you weeks; campaign days give you hours. Keeping a calm timeline while moving between widescreen cinema and thumb-stopping 9:16 hooks meant every frame still landed with punch when the deadline hit.',
    role: 'Celebrity & Automotive',
    companyContext: '16:9 + 9:16 · Launch & Social Suite',
    metricLabel: '4+ Campaign Films',
  },
  {
    id: 'royal-enfield',
    brand: 'Royal Enfield',
    brandDisplay: 'Royal Enfield',
    ...withBrandLogo('Royal Enfield'),
    projectTitle: 'Guerrilla 450 AL & Reel GT v3',
    format: '9:16 REEL',
    quote:
      "Motorcycle films aren't watched with just your eyes — you feel them in your chest. We cut every reel off the exhaust note and the breath before the throttle, so a stranger scrolling at midnight stops and feels the road.",
    role: 'Motorsport Reels',
    companyContext: '9:16 Vertical · 6 Vertical Reels',
    metricLabel: '6 Vertical Reels',
  },
  {
    id: 'castrol-moto-ai',
    brand: 'Castrol',
    brandDisplay: 'Castrol',
    ...withBrandLogo('Castrol'),
    projectTitle: 'Castrol Moto AI 2',
    format: '9:16 REEL',
    quote:
      'Good AI filmmaking should never make a viewer think about the tool. We spent the extra hours on motion weight, lighting continuity, and sound design until the only thing left on screen was pure speed and adrenaline.',
    role: 'AI Commercial',
    companyContext: '9:16 Vertical · Motorsport AI Ad',
    metricLabel: 'AI-Native Production',
  },
  {
    id: 'vips-finstock-wallet',
    brand: 'VIPS',
    brandDisplay: 'VIPS',
    ...withBrandLogo('VIPS'),
    projectTitle: 'VIPS Wallet & Finstock Ad Suite',
    format: '4K 16:9',
    quote:
      'Fintech ads usually feel like spreadsheets. Across seven 4K spots — Diwali warmth, late-night laughs, tea-stall banter — we treated every second like a mini short film so the brand felt like a friend, not an app.',
    role: 'Fintech Brand Slate',
    companyContext: '4K 16:9 · 7-Spot Commercial Suite',
    metricLabel: '7 × 4K Master Spots',
  },
]

export const placeholderVideoUrl = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4' // legacy placeholder kept for CMS rows without a real source

const horizontalPlaceholderClips = [
  '/clips/film-01.mp4',
  '/clips/film-02.mp4',
  '/clips/film-03.mp4',
  '/clips/film-04.mp4',
  '/clips/film-05.mp4',
  '/clips/film-06.mp4',
]

const verticalPlaceholderClips = [
  '/clips/reel-01.mp4',
  '/clips/reel-02.mp4',
  '/clips/reel-03.mp4',
  '/clips/reel-04.mp4',
  '/clips/reel-05.mp4',
  '/clips/reel-06.mp4',
]

const wrapIndex = (value: number, length: number) => ((value % length) + length) % length

export function isYouTubeProject(project: Pick<PortfolioProject, 'sourceType' | 'youtubeId'>) {
  return project.sourceType === 'youtube' && Boolean(project.youtubeId)
}

export function youtubePosterUrl(youtubeId: string, quality: 'maxres' | 'hq' = 'maxres') {
  return `https://i.ytimg.com/vi/${youtubeId}/${quality === 'maxres' ? 'maxresdefault' : 'hqdefault'}.jpg`
}

export function youtubeEmbedUrl(youtubeId: string, options?: { autoplay?: boolean; muted?: boolean }) {
  const params = new URLSearchParams({ rel: '0', modestbranding: '1' })
  if (options?.autoplay) params.set('autoplay', '1')
  if (options?.muted) params.set('mute', '1')
  return `https://www.youtube.com/embed/${youtubeId}?${params.toString()}`
}

export function youtubeWatchUrl(youtubeId: string) {
  return `https://www.youtube.com/watch?v=${youtubeId}`
}

export function projectPosterUrl(project: Pick<PortfolioProject, 'sourceType' | 'youtubeId' | 'posterUrl'>) {
  if (project.posterUrl) return project.posterUrl
  if (isYouTubeProject(project) && project.youtubeId) return youtubePosterUrl(project.youtubeId)
  return undefined
}

export function isPlaceholderVideo(url: string | undefined) {
  return !url || url === placeholderVideoUrl || url.includes('interactive-examples.mdn.mozilla.net')
}

// Real MP4 URLs are used untouched; anything left blank (or set to the legacy
// placeholder) rotates through the locally generated dark clips so cards still read
// as footage. paste Cloudflare Stream / Bunny.net links into videoUrl above.
export function resolveVideoUrl(project: Pick<PortfolioProject, 'aspect' | 'order' | 'videoUrl'> & { sourceType?: VideoSourceType }) {
  if (project.sourceType === 'youtube') return ''
  if (!isPlaceholderVideo(project.videoUrl)) return project.videoUrl as string
  if (project.aspect === '9:16') {
    return verticalPlaceholderClips[wrapIndex(project.order - 15, verticalPlaceholderClips.length)]
  }
  return horizontalPlaceholderClips[wrapIndex(project.order - 1, horizontalPlaceholderClips.length)]
}

const posterGradients = [
  'radial-gradient(120% 95% at 24% 22%, #66547C 0%, #463A5D 42%, #231C30 100%)',
  'radial-gradient(110% 90% at 78% 30%, #AA87AF 0%, #66547C 34%, #231C30 100%)',
  'radial-gradient(120% 100% at 30% 78%, #F5E2AB 0%, #66547C 30%, #231C30 100%)',
  'radial-gradient(110% 100% at 70% 74%, #463A5D 0%, #66547C 48%, #231C30 100%)',
  'radial-gradient(130% 90% at 50% 12%, #AA87AF 0%, #463A5D 40%, #231C30 100%)',
  'radial-gradient(110% 100% at 18% 60%, #66547C 0%, #463A5D 46%, #231C30 100%)',
]

export function projectPoster(project: Pick<PortfolioProject, 'aspect' | 'order'>) {
  const seed = project.aspect === '9:16' ? project.order - 15 : project.order - 1
  return posterGradients[wrapIndex(seed, posterGradients.length)]
}

// Hero background — PIAGGIO 2026 Electrik FX Range (MP4).
export const heroBackgroundProject: PortfolioProject = {
  id: 'hero-piaggio-2026-electrik-fx',
  order: 0,
  title: 'PIAGGIO 2026 Electrik FX Range',
  subtitle: 'EV Launch Film',
  tag: 'EV Launch Film',
  aspect: '16:9',
  category: 'Commercial & Celebrity',
  collection: 'commercial-celebrity',
  sourceType: 'mp4',
  videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/piaggio-2026-electrik-fx.mp4',
}

// Dynamic Island "REEL" pill — AI ACCURUB 2026 (MP4).
export const islandReelProject: PortfolioProject = {
  id: 'island-ai-accurub-2026',
  order: 41,
  title: 'AI ACCURUB 2026',
  subtitle: 'Flagship AI Brand Film',
  tag: 'Flagship AI Film',
  aspect: '16:9',
  category: 'Commercial & Celebrity',
  collection: 'commercial-celebrity',
  sourceType: 'mp4',
  videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/AI%20ACCURUB%202026.mp4',
}

export const horizontalProjects: PortfolioProject[] = [
  // Commercial & Celebrity — 9 films
  {
    id: 'mahindra-thar-john-abraham-mens-day',
    order: 1,
    title: "Mahindra Thar × John Abraham — Men's Day",
    subtitle: 'Celebrity Campaign Film',
    tag: 'Celebrity Campaign',
    aspect: '16:9',
    category: 'Commercial & Celebrity',
    collection: 'commercial-celebrity',
    sourceType: 'youtube',
    youtubeId: 'QvlVdXaHNXs',
    posterUrl: 'https://i.ytimg.com/vi/QvlVdXaHNXs/hqdefault.jpg', // maxresdefault is not published for this upload
  },
  {
    id: 'piaggio-2026-electrik-fx',
    order: 2,
    title: 'PIAGGIO 2026 Electrik FX Range',
    subtitle: 'EV Launch Film',
    tag: 'EV Launch Film',
    aspect: '16:9',
    category: 'Commercial & Celebrity',
    collection: 'commercial-celebrity',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/piaggio-2026-electrik-fx.mp4',
  },
  {
    id: 'ai-accurub-2026',
    order: 3,
    title: 'AI ACCURUB 2026',
    subtitle: 'Flagship AI Brand Film',
    tag: 'Flagship AI Film',
    aspect: '16:9',
    category: 'Commercial & Celebrity',
    collection: 'commercial-celebrity',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/AI%20ACCURUB%202026.mp4',
  },
  {
    id: 'accurub-ai-opening',
    order: 4,
    title: 'ACCURUB AI × OPENING',
    subtitle: 'Premiere Reveal Film',
    tag: 'Premiere Reveal',
    aspect: '16:9',
    category: 'Commercial & Celebrity',
    collection: 'commercial-celebrity',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/ACCURUB%20AI%20X%20OPENING.mp4',
  },
  {
    id: 'accurub-ai-holi',
    order: 5,
    title: 'ACCURUB AI × HOLI',
    subtitle: 'Festive AI Commercial',
    tag: 'Seasonal Campaign',
    aspect: '16:9',
    category: 'Commercial & Celebrity',
    collection: 'commercial-celebrity',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/ACCURUB%20AI%20X%20HOLI.mp4',
  },
  {
    id: 'accurub-xmas',
    order: 6,
    title: 'ACCURUB XMAS',
    subtitle: 'Holiday AI Spot',
    tag: 'Holiday Spot',
    aspect: '16:9',
    category: 'Commercial & Celebrity',
    collection: 'commercial-celebrity',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/ACCURUB%20XMAS.mp4',
  },
  {
    id: 'auto-fido-demo',
    order: 7,
    title: 'Auto Fido DEMO',
    subtitle: 'Automotive Tech Launch',
    tag: 'Auto Tech Launch',
    aspect: '16:9',
    category: 'Commercial & Celebrity',
    collection: 'commercial-celebrity',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/Auto%20Fido%20DEMO%20.mp4',
  },
  {
    id: 'tata-harrier-demo-02',
    order: 8,
    title: 'TATA Harrier Demo 02',
    subtitle: 'Automotive Spec Commercial',
    tag: 'Spec Commercial',
    aspect: '16:9',
    category: 'Commercial & Celebrity',
    collection: 'commercial-celebrity',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/TATA%20harrier%20demo%2002.mp4',
  },
  {
    id: 'saffola-oats-v1-accord',
    order: 9,
    title: 'Saffola Oats V1 Accord',
    subtitle: 'FMCG Spec Commercial',
    tag: 'Spec Commercial',
    aspect: '16:9',
    category: 'Commercial & Celebrity',
    collection: 'commercial-celebrity',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/Saffola_Oats_V1_Accord.mp4',
  },
  // Branded Series & Cinema — 5 films
  {
    id: 'hyundai-filmfare-huma-qureshi',
    order: 10,
    title: 'Hyundai × Filmfare | Huma Qureshi',
    subtitle: 'Branded Series Episode',
    tag: 'Branded Series',
    aspect: '16:9',
    category: 'Branded Series & Cinema',
    collection: 'branded-series-cinema',
    sourceType: 'youtube',
    youtubeId: 'flzUWWo-39k',
    posterUrl: 'https://i.ytimg.com/vi/flzUWWo-39k/maxresdefault.jpg',
  },
  {
    id: 'hyundai-filmfare-vedang-raina',
    order: 11,
    title: 'Hyundai × Filmfare | Vedang Raina',
    subtitle: 'Branded Series Episode',
    tag: 'Branded Series',
    aspect: '16:9',
    category: 'Branded Series & Cinema',
    collection: 'branded-series-cinema',
    sourceType: 'youtube',
    youtubeId: 'uemllaRSt_Y',
    posterUrl: 'https://i.ytimg.com/vi/uemllaRSt_Y/maxresdefault.jpg',
  },
  {
    id: 'indian-superman',
    order: 12,
    title: 'Indian Superman',
    subtitle: 'AI Concept Trailer',
    tag: 'AI Concept Trailer',
    aspect: '16:9',
    category: 'Branded Series & Cinema',
    collection: 'branded-series-cinema',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/indian-superman.mp4',
  },
  {
    id: 'green-lantern-of-bharat',
    order: 40,
    title: 'Green Lantern of Bharat',
    subtitle: 'AI Concept Trailer',
    tag: 'AI Concept Trailer',
    aspect: '16:9',
    category: 'Branded Series & Cinema',
    collection: 'branded-series-cinema',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/Green%20lantern%20of%20Bharat.mp4',
  },
  {
    id: 'adhuro-patra',
    order: 13,
    title: 'Adhuro Patra',
    subtitle: 'Narrative Short Film',
    tag: 'Narrative Short',
    aspect: '16:9',
    category: 'Branded Series & Cinema',
    collection: 'branded-series-cinema',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/adhuro-patra.mp4',
  },
  {
    id: 'rupyas-essay-60s-demo',
    order: 14,
    title: "Rupya's Essay 60s Demo",
    subtitle: 'Editorial Cut / Brand Story',
    tag: 'Editorial Cut',
    aspect: '16:9',
    category: 'Branded Series & Cinema',
    collection: 'branded-series-cinema',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/rupyas-essay-60s-demo.mp4',
  },
  // VIPS Wallet & Finstock Commercials — 7 films
  {
    id: 'vips-wallet-cash-back-habit',
    order: 33,
    title: 'VIPS Wallet — Cash Back Habit',
    subtitle: 'Fintech Brand Commercial',
    tag: 'Fintech Ad',
    aspect: '16:9',
    category: 'Commercial & Celebrity',
    collection: 'commercial-celebrity',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/vips-wallet-cash-back-habit.mp4',
  },
  {
    id: 'vips-finstock-diwali',
    order: 34,
    title: 'VIPS Finstock — Diwali',
    subtitle: 'Festive Brand Commercial',
    tag: 'Seasonal Campaign',
    aspect: '16:9',
    category: 'Commercial & Celebrity',
    collection: 'commercial-celebrity',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/vips-finstock-diwali.mp4',
  },
  {
    id: 'vips-finstock-father-son',
    order: 35,
    title: 'VIPS Finstock — Father & Son',
    subtitle: 'Brand Narrative Commercial',
    tag: 'Brand Commercial',
    aspect: '16:9',
    category: 'Commercial & Celebrity',
    collection: 'commercial-celebrity',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/vips-finstock-father-son.mp4',
  },
  {
    id: 'vips-finstock-fortune-teller',
    order: 36,
    title: 'VIPS Finstock — Fortune Teller',
    subtitle: 'Humour Brand Commercial',
    tag: 'Brand Commercial',
    aspect: '16:9',
    category: 'Commercial & Celebrity',
    collection: 'commercial-celebrity',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/vips-finstock-fortune-teller.mp4',
  },
  {
    id: 'vips-finstock-late-night-shopping',
    order: 37,
    title: 'VIPS Finstock — Late Night Shopping',
    subtitle: 'Lifestyle Brand Commercial',
    tag: 'Brand Commercial',
    aspect: '16:9',
    category: 'Commercial & Celebrity',
    collection: 'commercial-celebrity',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/vips-finstock-late-night-shopping.mp4',
  },
  {
    id: 'vips-wallet-made-for-each-other',
    order: 38,
    title: 'VIPS Wallet — Made For Each Other',
    subtitle: 'Fintech Brand Commercial',
    tag: 'Fintech Ad',
    aspect: '16:9',
    category: 'Commercial & Celebrity',
    collection: 'commercial-celebrity',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/vips-wallet-made-for-each-other.mp4',
  },
  {
    id: 'vips-wallet-payment-at-tapri',
    order: 39,
    title: 'VIPS Wallet — Payment At Tapri',
    subtitle: 'Fintech Brand Commercial',
    tag: 'Fintech Ad',
    aspect: '16:9',
    category: 'Commercial & Celebrity',
    collection: 'commercial-celebrity',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/vips-wallet-payment-at-tapri.mp4',
  },
]

export const verticalProjects: PortfolioProject[] = [
  // Celebrity & Brand — 4 reels
  {
    id: 'xuv700-sonakshi-officeonthego',
    order: 15,
    title: 'Mahindra XUV7XO × Sonakshi Sinha #officeonthego',
    subtitle: 'Celebrity Reel',
    tag: 'Celebrity Reel',
    aspect: '9:16',
    category: 'Vertical Reels',
    collection: 'celebrity-brand',
    sourceType: 'youtube',
    youtubeId: 'tftrwcKNUI8',
    posterUrl: 'https://i.ytimg.com/vi/tftrwcKNUI8/maxresdefault.jpg',
  },
  {
    id: 'xuv700-sonakshi-theateronthego',
    order: 16,
    title: 'Mahindra XUV7XO × Sonakshi Sinha #theateronthego',
    subtitle: 'Celebrity Reel',
    tag: 'Celebrity Reel',
    aspect: '9:16',
    category: 'Vertical Reels',
    collection: 'celebrity-brand',
    sourceType: 'youtube',
    youtubeId: 'Ce0CgPTX7fI',
    posterUrl: 'https://i.ytimg.com/vi/Ce0CgPTX7fI/maxresdefault.jpg',
  },
  {
    id: 'castrol-moto-ai-2',
    order: 17,
    title: 'Castrol Moto AI 2',
    subtitle: 'Motorsport AI Ad',
    tag: 'Motorsport AI Ad',
    aspect: '9:16',
    category: 'Vertical Reels',
    collection: 'celebrity-brand',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/castrol-moto-ai-2.mp4',
  },
  {
    id: 'xuv700-wrong-answer-only',
    order: 18,
    title: 'Mahindra XUV700 — Wrong Answer Only',
    subtitle: 'Viral Hook Reel',
    tag: 'Viral Hook',
    aspect: '9:16',
    category: 'Vertical Reels',
    collection: 'celebrity-brand',
    sourceType: 'youtube',
    youtubeId: 'obd55O7KmIs',
    posterUrl: 'https://i.ytimg.com/vi/obd55O7KmIs/maxresdefault.jpg',
  },
  // Motorsport & Royal Enfield — 6 reels
  {
    id: 'guerrilla-450-al',
    order: 19,
    title: 'Guerrilla 450 AL',
    subtitle: 'Royal Enfield Launch Reel',
    tag: 'Royal Enfield',
    aspect: '9:16',
    category: 'Vertical Reels',
    collection: 'motorsport',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/guerrilla-450-al.mp4',
  },
  {
    id: 'reel-gt-v3',
    order: 20,
    title: 'Reel GT v3',
    subtitle: 'Royal Enfield GT Edit',
    tag: 'Royal Enfield GT',
    aspect: '9:16',
    category: 'Vertical Reels',
    collection: 'motorsport',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/reel-gt-v3.mp4',
  },
  {
    id: 'hunter-flyscreen-v3',
    order: 21,
    title: 'Hunter Flyscreen v3',
    subtitle: 'Royal Enfield Accessory Reel',
    tag: 'Royal Enfield',
    aspect: '9:16',
    category: 'Vertical Reels',
    collection: 'motorsport',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/hunter-flyscreen-v3.mp4',
  },
  {
    id: 'adventure-x-v4',
    order: 22,
    title: 'Adventure X V4',
    subtitle: 'Off-Road Action Reel',
    tag: 'Off-Road Action',
    aspect: '9:16',
    category: 'Vertical Reels',
    collection: 'motorsport',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/adventure-x-v4.mp4',
  },
  {
    id: 'ride-fall-enjoy-repeat',
    order: 23,
    title: 'Ride · Fall · Enjoy Repeat',
    subtitle: 'Moto Action Reel',
    tag: 'Moto Action',
    aspect: '9:16',
    category: 'Vertical Reels',
    collection: 'motorsport',
    sourceType: 'youtube',
    youtubeId: '2NU0_MiHwSI',
    posterUrl: 'https://i.ytimg.com/vi/2NU0_MiHwSI/maxresdefault.jpg',
  },
  {
    id: 'dirt-is-where-wheels-belong',
    order: 24,
    title: 'Dirt Is Where Wheels Belong',
    subtitle: 'Off-Road Edit',
    tag: 'Off-Road Edit',
    aspect: '9:16',
    category: 'Vertical Reels',
    collection: 'motorsport',
    sourceType: 'youtube',
    youtubeId: 'hWjjjfrqv6E',
    posterUrl: 'https://i.ytimg.com/vi/hWjjjfrqv6E/maxresdefault.jpg',
  },
  // AI Studies — 5 reels
  {
    id: 'tcu-crew-nano-banana',
    order: 25,
    title: 'TCU Crew + Nano-Banana',
    subtitle: 'AI Art Reel',
    tag: 'AI Art Reel',
    aspect: '9:16',
    category: 'Vertical Reels',
    collection: 'ai-studies',
    sourceType: 'youtube',
    youtubeId: 'hNVKEFqsjMw',
    posterUrl: 'https://i.ytimg.com/vi/hNVKEFqsjMw/maxresdefault.jpg',
  },
  {
    id: 'ai-reel-01',
    order: 26,
    title: 'AI Reel 01',
    subtitle: 'Generative Study 01',
    tag: 'Generative Study',
    aspect: '9:16',
    category: 'Vertical Reels',
    collection: 'ai-studies',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/ai-reel-01.mp4',
  },
  {
    id: 'ai-reel-02',
    order: 27,
    title: 'AI Reel 02',
    subtitle: 'Generative Study 02',
    tag: 'Generative Study',
    aspect: '9:16',
    category: 'Vertical Reels',
    collection: 'ai-studies',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/ai-reel-02.mp4',
  },
  {
    id: 'ai-reel-03',
    order: 28,
    title: 'AI Reel 03',
    subtitle: 'Generative Study 03',
    tag: 'Generative Study',
    aspect: '9:16',
    category: 'Vertical Reels',
    collection: 'ai-studies',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/ai-reel-03.mp4',
  },
  {
    id: 'ai-reel-04',
    order: 29,
    title: 'AI Reel 04',
    subtitle: 'Generative Study 04',
    tag: 'Generative Study',
    aspect: '9:16',
    category: 'Vertical Reels',
    collection: 'ai-studies',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/ai-reel-04.mp4',
  },
  // Executive — 3 reels
  {
    id: 'asm-piyush-girhepunje',
    order: 30,
    title: 'ASM — Piyush Girhepunje',
    subtitle: 'Executive Spotlight',
    tag: 'Leadership',
    aspect: '9:16',
    category: 'Vertical Reels',
    collection: 'executive',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/asm-piyush-girhepunje.mp4',
  },
  {
    id: 'asm-sagar-joshi-ss-mt',
    order: 31,
    title: 'ASM — Sagar Joshi SS-MT',
    subtitle: 'Executive Spotlight',
    tag: 'Corporate',
    aspect: '9:16',
    category: 'Vertical Reels',
    collection: 'executive',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/asm-sagar-joshi-ss-mt.mp4',
  },
  {
    id: 'asm-arpan-parate',
    order: 32,
    title: 'ASM — Arpan Parate',
    subtitle: 'Executive Spotlight',
    tag: 'Leadership',
    aspect: '9:16',
    category: 'Vertical Reels',
    collection: 'executive',
    sourceType: 'mp4',
    videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/asm-arpan-parate.mp4',
  },
]

const btsFallbacks: BtsFilm[] = [
  { youtubeId: 'Fy3oIbGNfLc', title: 'Studio Masterclass BTS', subtitle: 'Brief & storyboard breakdown', tag: 'Studio Masterclass BTS' },
  { youtubeId: '59kb1UASyoI', title: '20 Films in 48 Hours — Mahindra BTS', subtitle: 'AI & live production diary', tag: 'Mahindra BTS' },
  { youtubeId: 'wZR-fS7YpY8', title: 'RED Komodo FPV Drone ft. CineCartel', subtitle: 'Camera, FPV & VFX breakdown', tag: 'Camera & FPV' },
  { youtubeId: 'HxKN0IsIy0w', title: 'How To Drift Dubai — Autologue × DX Drift', subtitle: 'Sound, grade & speed test', tag: 'Autologue × DX Drift' },
]

export const defaultPipeline: PipelineStep[] = [
  { title: 'BRIEF & STORYBOARD', description: 'No 80-slide decks. Just lethal hooks and locked styleframes.', bts: btsFallbacks[0] },
  { title: 'AI & LIVE PRODUCTION', description: 'Generative plates and live-action captured in the same week—zero six-finger nightmares.', bts: btsFallbacks[1] },
  { title: 'CAMERA, FPV & VFX', description: 'RED Komodo, FPV drones, composited clean and graded in DaVinci Resolve.', bts: btsFallbacks[2] },
  { title: 'SOUND, GRADE & SPEED', description: 'Foley you can feel. Mastered in 16:9 & 9:16 before the brief cools down.', bts: btsFallbacks[3] },
]

// Turns each pipeline step into a playable behind-the-scenes film for StageManagerPlayer.
export function buildBtsProjects(pipeline: PipelineStep[]): PortfolioProject[] {
  return pipeline.flatMap((step, index) => {
    const bts = step.bts ?? btsFallbacks[index]
    if (!bts) return []
    const isMp4 = bts.sourceType === 'mp4' && Boolean(bts.videoUrl)
    const keyPart = isMp4 ? (bts.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24) || 'mp4') : (bts.youtubeId ?? 'yt')
    return [{
      id: `bts-${String(index + 1).padStart(2, '0')}-${keyPart}`,
      order: 100 + index,
      title: bts.title,
      subtitle: bts.subtitle,
      tag: bts.tag,
      aspect: '16:9' as const,
      category: 'Commercial & Celebrity' as const,
      collection: 'commercial-celebrity' as const,
      sourceType: isMp4 ? 'mp4' as const : 'youtube' as const,
      videoUrl: isMp4 ? bts.videoUrl : undefined,
      youtubeId: isMp4 ? undefined : bts.youtubeId,
      posterUrl: bts.posterUrl ?? (!isMp4 && bts.youtubeId ? youtubePosterUrl(bts.youtubeId) : undefined),
    }]
  })
}

export const defaultRates: RatePlan[] = [
  {
    title: 'AI Commercial Ad Film',
    badge: 'PER PROJECT',
    price: '₹65,000 / film starting',
    details: [
      'End-to-end 30–60s commercial ad film',
      'Storyboard & generative art direction',
      'Sound design, SFX & filmic color grade',
      '16:9 master + 9:16 social cutdowns',
    ],
    cta: 'Direct My Ad Film →',
    engagementType: 'Single AI Ad Film',
  },
  {
    title: 'Dedicated Remote Editor',
    badge: 'MOST POPULAR · EMBEDDED',
    price: '₹1,20,000–₹2,00,000 / month',
    details: [
      '12–16 commercial & AI deliverables/mo',
      '48-hour turnaround on priority cuts',
      'Async US/UK/EU timezone overlap',
    ],
    cta: 'Claim My Retainer Slot →',
    engagementType: 'Full-Time Remote Role',
    featured: true,
  },
  {
    title: 'Vertical AI Reels Pack',
    badge: '9:16 GROWTH',
    price: '₹1,00,000 / month',
    details: [
      '10–12 vertical AI reels/mo',
      '3-second visual hooks for Meta & TikTok',
      'Rhythm-locked audio & clean captions',
    ],
    cta: 'Flood My Feed (9:16) →',
    engagementType: 'Monthly Retainer',
  },
]

export const defaultStudioStack = [
  'Premiere Pro',
  'After Effects',
  'DaVinci Resolve',
  'Kling / Runway / Veo',
  'Midjourney',
  'ElevenLabs',
]

export const contact = {
  email: 'prashantmaravi786@gmail.com',
  typicalReplyTime: 'I reply in under 6 hours (usually with ideas already).',
  driveLink: 'https://drive.google.com/drive/folders/1a56PXJcT5MbmWc6XOWVWZMz5GQrRXjD0?usp=sharing',
} as const
