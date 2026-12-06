import { brand } from '@/lib/brand'
import { ogContentType, ogSize } from '@/lib/og'
import Card from './opengraph-image'

// Same card for X (the root layout's twitter:image would otherwise win).
export const size = ogSize
export const contentType = ogContentType
export const revalidate = 300
export const alt = `Tournament on ${brand.name}`
export default Card
