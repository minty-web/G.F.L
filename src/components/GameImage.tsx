import { useState } from 'react'

const FALLBACK = [
  "data:image/svg+xml,",
  "%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 200'%3E",
  "%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E",
  "%3Cstop offset='0' stop-color='%23241225'/%3E",
  "%3Cstop offset='1' stop-color='%2316101e'/%3E%3C/linearGradient%3E%3C/defs%3E",
  "%3Crect width='300' height='200' fill='url(%23g)'/%3E",
  "%3Cg fill='none' stroke='%23ff4d82' stroke-width='6' stroke-linecap='round'%3E",
  "%3Crect x='75' y='72' width='150' height='56' rx='28'/%3E",
  "%3Cpath d='M92 92v16M84 100h16M205 92a6 6 0 0 1 12 0M225 108a6 6 0 0 1-12 0'/%3E",
  "%3C/g%3E%3C/svg%3E",
].join('')

interface Props {
  src?: string
  alt: string
  className?: string
  loading?: 'lazy' | 'eager'
  priority?: boolean
}

export function GameImage({ src, alt, className, loading = 'eager', priority = false }: Props) {
  const [failed, setFailed] = useState(false)
  const image = failed || !src ? FALLBACK : src
  return <img src={image} alt={alt} className={className} loading={loading} decoding="async" fetchPriority={priority ? 'high' : 'auto'} draggable={false} onError={() => setFailed(true)} />
}
