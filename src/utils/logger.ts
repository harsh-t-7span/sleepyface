function toErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return String(error)
}

/** Central logger — never logs camera frames, landmarks, or other biometric payloads. */
export function logError(context: string, error: unknown): void {
  console.error(`[FaceSleep] ${context}: ${toErrorMessage(error)}`)
}
