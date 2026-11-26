// Minutes as "45м", "1ч", "1ч 30м"
export function formatMinutes(m: number): string {
  if (m < 60) return `${m}м`
  return m % 60 === 0 ? `${m / 60}ч` : `${Math.floor(m / 60)}ч ${m % 60}м`
}

// Countdown/stopwatch clock: "[-][h:]mm:ss"
export function formatClock(totalSecs: number): string {
  const isNeg = totalSecs < 0
  const abs = Math.abs(totalSecs)
  const h = Math.floor(abs / 3600)
  const m = Math.floor((abs % 3600) / 60)
  const s = abs % 60
  return `${isNeg ? '-' : ''}${h > 0 ? h + ':' : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

// Seconds from midnight as "HH:MM", wrapping past 24 h
export function formatTimeOfDay(totalSecs: number): string {
  const h = Math.floor(totalSecs / 3600) % 24
  const m = Math.floor((totalSecs % 3600) / 60)
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
}

// Russian plural for «позиция»: 1 позиция, 2-4 позиции, 5+ позиций
export function pluralPositions(n: number): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return 'позиция'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'позиции'
  return 'позиций'
}
