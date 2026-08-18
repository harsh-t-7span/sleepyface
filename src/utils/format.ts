const durationFormatter = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 1,
})

export function formatScore(value: number): string {
  return `${Math.round(value)} / 100`
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso))
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
  }).format(new Date(iso))
}

export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }

  if (minutes > 0) {
    return `${minutes}m ${seconds}s`
  }

  return `${seconds}s`
}

export function formatHoursRange(minHours: number, maxHours: number | null): string {
  if (maxHours === null) {
    return `${durationFormatter.format(minHours)}+ hours`
  }

  return `${durationFormatter.format(minHours)}–${durationFormatter.format(maxHours)} hours`
}

export function formatRate(value: number): string {
  return `${durationFormatter.format(value)} / min`
}
