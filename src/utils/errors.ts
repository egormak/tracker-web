// Readable text of a caught value: an Error's message, a thrown string, else its String()
export function errorMessage(e: unknown): string {
  if (e instanceof Error) return e.message
  if (typeof e === 'string') return e
  return String(e)
}
