import type { SleepinessLevelId } from '@/types/detection'

/** Short roasts shown next to the Sleepy Face mascot. */

export interface SleepyMoodCopy {
  headline: string
  quip: string
}

export const IDLE_MOOD: SleepyMoodCopy = {
  headline: 'Sleepy Face is napping',
  quip: 'Start the camera and I will roast your alertness in real time.',
}

export const NO_FACE_MOOD: SleepyMoodCopy = {
  headline: 'Hello? Anyone home?',
  quip: 'I cannot judge an empty chair. Sit in frame.',
}

export const PAUSED_MOOD: SleepyMoodCopy = {
  headline: 'On pause',
  quip: 'Even my eyelids got a coffee break.',
}

export const YAWN_MOOD: SleepyMoodCopy = {
  headline: 'Yawn spotted',
  quip: 'That one registered on the Richter scale.',
}

export const EYES_CLOSED_MOOD: SleepyMoodCopy = {
  headline: 'Lights out',
  quip: 'Open your eyes, or just admit the nap.',
}

export const LEVEL_MOODS: Record<SleepinessLevelId, SleepyMoodCopy> = {
  alert: {
    headline: 'Wide awake',
    quip: 'You could debug production right now. Terrifying.',
  },
  normal: {
    headline: 'Cruising',
    quip: 'Alert enough. Coffee is still a lifestyle choice.',
  },
  'slightly-sleepy': {
    headline: 'The slump',
    quip: 'Your eyelids are filing a complaint.',
  },
  'very-sleepy': {
    headline: 'Heavy lids',
    quip: 'A pillow just sent you a calendar invite.',
  },
  'extremely-sleepy': {
    headline: 'Dangerously cozy',
    quip: 'This is a nap intervention. Go lie down.',
  },
}

export const SIGNAL_FUN_LABELS = {
  eyeClosure: 'droopy eyes',
  blinkPattern: 'slow blinks',
  yawning: 'yawns',
  expression: 'your face',
} as const
