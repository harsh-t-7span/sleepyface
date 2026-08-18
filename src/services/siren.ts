import { logError } from '@/utils/logger'

const SIREN_VOLUME = 0.05
const SIREN_CENTER_HZ = 640
const SIREN_SWEEP_HZ = 260
const SIREN_WAIL_HZ = 1.15

let audioContext: AudioContext | null = null
let carrier: OscillatorNode | null = null
let wail: OscillatorNode | null = null
let outputGain: GainNode | null = null

function getAudioContext(): AudioContext {
  if (!audioContext) {
    audioContext = new AudioContext()
  }

  return audioContext
}

export async function unlockSirenAudio(): Promise<void> {
  try {
    const context = getAudioContext()
    if (context.state === 'suspended') {
      await context.resume()
    }
  } catch (error) {
    logError('siren-unlock', error)
  }
}

export async function startSiren(): Promise<void> {
  if (carrier) {
    return
  }

  try {
    const context = getAudioContext()
    if (context.state === 'suspended') {
      await context.resume()
    }

    carrier = context.createOscillator()
    carrier.type = 'square'
    carrier.frequency.value = SIREN_CENTER_HZ

    wail = context.createOscillator()
    wail.type = 'triangle'
    wail.frequency.value = SIREN_WAIL_HZ

    const sweep = context.createGain()
    sweep.gain.value = SIREN_SWEEP_HZ
    wail.connect(sweep)
    sweep.connect(carrier.frequency)

    outputGain = context.createGain()
    outputGain.gain.value = SIREN_VOLUME
    carrier.connect(outputGain)
    outputGain.connect(context.destination)

    carrier.start()
    wail.start()
  } catch (error) {
    logError('siren-start', error)
    stopSiren()
  }
}

export function stopSiren(): void {
  try {
    carrier?.stop()
    wail?.stop()
  } catch (error) {
    logError('siren-stop', error)
  }

  carrier?.disconnect()
  wail?.disconnect()
  outputGain?.disconnect()
  carrier = null
  wail = null
  outputGain = null
}

export function isSirenNodeActive(): boolean {
  return carrier !== null
}
