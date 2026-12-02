// Sample imagery from the approved boards (docs/design/assets), served from public/media.
// The index mapping mirrors the boards' .s0-.s11 (scenes) and .a0-.a11 (avatars) classes,
// so a page can match its board tile for tile. All of it is placeholder imagery for
// Preview content (SRS XCT-14) and is replaced by owned media before public launch (NFR-14).

const SCENES = [
  'art-shooter', 'art-football2', 'squad', 'campus', 'trophy', 'arena',
  'couch', 'gamer', 'streamer', 'brandcreator', 'squad', 'art-shooter',
] as const

/** Board .sN background: scene photo by index (wraps). */
export function scene(index: number): string {
  return `/media/scenes/${SCENES[((index % SCENES.length) + SCENES.length) % SCENES.length]}.jpg`
}

/** Board .vN background: the same photos used as video posters on the streams boards. */
const POSTERS = ['streamer', 'gamer', 'couch', 'squad', 'campus', 'arena'] as const
export function poster(index: number): string {
  return `/media/scenes/${POSTERS[((index % POSTERS.length) + POSTERS.length) % POSTERS.length]}.jpg`
}

/** Board .aN background: avatar photo by index (wraps over six). */
export function avatar(index: number): string {
  return `/media/avatars/av${(((index % 6) + 6) % 6) + 1}.jpg`
}

/** Stable index for a name, so the same sample person always gets the same picture. */
export function indexFor(key: string): number {
  let h = 0
  for (const c of key.toLowerCase()) h = (h * 31 + c.charCodeAt(0)) | 0
  return Math.abs(h)
}

export const heroImages = {
  home: '/media/scenes/gamer.jpg',
  arena: '/media/scenes/arena.jpg',
  trophy: '/media/scenes/trophy.jpg',
  streamer: '/media/scenes/streamer.jpg',
  brand: '/media/scenes/brandcreator.jpg',
} as const

/** Live-feed tiles from the L1 board (portrait crops). */
export const feedTiles = [
  'f-r0c0', 'f-r0c1', 'f-r0c2', 'f-r0c3', 'f-r1c0', 'f-r1c1', 'f-r1c2', 'f-r1c3',
  'f-r2c0', 'f-r2c1', 'f-r2c2', 'f-r2c3', 'f-r3c0', 'f-r3c1', 'f-r3c2', 'f-shadow', 'f-queen',
].map(name => `/media/feed/${name}.jpg`)

/** Gift set (Main.html): name, price in credits, accent colour for the top rule. */
export const gifts = [
  { name: 'Drum Drop', credits: 500, accent: '#A3A39E' },
  { name: 'Jollof Flame', credits: 1500, accent: '#E8892B' },
  { name: 'Naija Lion', credits: 5000, accent: '#D9A441' },
  { name: 'Afro Crown', credits: 10000, accent: '#FFD800' },
  { name: 'Lagos Storm', credits: 25000, accent: '#F5F5F2' },
  { name: 'Diamond Fang', credits: 50000, accent: '#7FD6E8' },
  { name: 'Pan-Africa', credits: 100000, accent: '#3DDC84' },
  { name: 'Kult Queen', credits: 500000, accent: '#FF4D2E' },
] as const

/** Rank ladder and ELO floors (SRS decision D2). */
export const rankTiers = [
  { key: 'Gravel', label: 'Gravel', min: 0 },
  { key: 'CopperShield', label: 'Copper Shield', min: 1100 },
  { key: 'IronFang', label: 'Iron Fang', min: 1250 },
  { key: 'Savanna', label: 'Savanna', min: 1400 },
  { key: 'Lion', label: 'Lion', min: 1550 },
  { key: 'Obsidian', label: 'Obsidian', min: 1750 },
  { key: 'DiamondFang', label: 'Diamond Fang', min: 1950 },
  { key: 'ArenaKing', label: 'Arena King', min: 2100 },
] as const

export function tierLabel(key: string): string {
  return rankTiers.find(t => t.key === key)?.label ?? key
}

export function compactCredits(n: number): string {
  return n >= 1000 ? `${n % 1000 === 0 ? n / 1000 : (n / 1000).toFixed(1)}K` : String(n)
}
