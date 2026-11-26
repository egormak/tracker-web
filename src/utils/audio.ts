/**
 * Web Audio Synthesizer (TimeFlow Canvas Audio Spec)
 *
 * Implements tactile micro-interaction sounds without external MP3 files:
 * 1. Start Session: Triangle Wave (440Hz -> 554Hz, 250ms)
 * 2. Pause Session: Sine Wave (440Hz -> 330Hz, 200ms)
 * 3. Complete Session: Bell dual chord (C5 -> G5, 600ms)
 * 4. Combo Step Advance: Rising arpeggio (F4 -> A4 -> C5, 550ms)
 * 5. Rest / Break Complete: Gentle restorative chime (E5 -> B5, 680ms)
 */

class SoundSynthesizer {
  private ctx: AudioContext | null = null
  private enabled: boolean = true

  constructor() {
    try {
      const stored = localStorage.getItem('timeflow_sound_enabled')
      if (stored !== null) {
        this.enabled = stored === 'true'
      }
    } catch {
      this.enabled = true
    }
  }

  public isSoundEnabled(): boolean {
    return this.enabled
  }

  public toggleSound(): boolean {
    this.enabled = !this.enabled
    try {
      localStorage.setItem('timeflow_sound_enabled', String(this.enabled))
    } catch {
      // storage unavailable: the setting lives for this page only
    }
    return this.enabled
  }

  public setSoundEnabled(enabled: boolean) {
    this.enabled = enabled
    try {
      localStorage.setItem('timeflow_sound_enabled', String(this.enabled))
    } catch {
      // storage unavailable: the setting lives for this page only
    }
  }

  private getContext(): AudioContext | null {
    if (!this.enabled) return null

    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        if (AudioCtx) {
          this.ctx = new AudioCtx()
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume()
      }
      return this.ctx
    } catch {
      return null
    }
  }

  /**
   * Start session sound: Triangle wave ramping up from 440Hz (A4) to 554Hz (C#5)
   */
  public playStart() {
    const ctx = this.getContext()
    if (!ctx) return

    try {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = 'triangle'
      const now = ctx.currentTime

      osc.frequency.setValueAtTime(440, now)
      osc.frequency.exponentialRampToValueAtTime(554, now + 0.25)

      gain.gain.setValueAtTime(0.001, now)
      gain.gain.linearRampToValueAtTime(0.18, now + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25)

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start(now)
      osc.stop(now + 0.25)
    } catch (e) {
      console.warn('Failed to play start sound:', e)
    }
  }

  /**
   * Pause sound: Sine wave descending from 440Hz (A4) to 330Hz (E4)
   */
  public playPause() {
    const ctx = this.getContext()
    if (!ctx) return

    try {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = 'sine'
      const now = ctx.currentTime

      osc.frequency.setValueAtTime(440, now)
      osc.frequency.exponentialRampToValueAtTime(330, now + 0.2)

      gain.gain.setValueAtTime(0.001, now)
      gain.gain.linearRampToValueAtTime(0.15, now + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2)

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start(now)
      osc.stop(now + 0.2)
    } catch (e) {
      console.warn('Failed to play pause sound:', e)
    }
  }

  /**
   * Schedules a set of sine notes sharing one attack/decay envelope
   */
  private playNotes(
    notes: { freq: number; time: number; duration: number }[],
    { attack, peak, label }: { attack: number; peak: number; label: string }
  ) {
    const ctx = this.getContext()
    if (!ctx) return

    try {
      const now = ctx.currentTime

      notes.forEach(({ freq, time, duration }) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()

        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq, now + time)

        gain.gain.setValueAtTime(0.001, now + time)
        gain.gain.linearRampToValueAtTime(peak, now + time + attack)
        gain.gain.exponentialRampToValueAtTime(0.001, now + time + duration)

        osc.connect(gain)
        gain.connect(ctx.destination)

        osc.start(now + time)
        osc.stop(now + time + duration)
      })
    } catch (e) {
      console.warn(`Failed to play ${label} sound:`, e)
    }
  }

  /**
   * Complete sound: Harmonious bell chord (C5 523.25Hz -> G5 783.99Hz, 600ms)
   */
  public playComplete() {
    this.playNotes(
      [
        { freq: 523.25, time: 0, duration: 0.5 },     // C5
        { freq: 783.99, time: 0.12, duration: 0.48 }, // G5
      ],
      { attack: 0.02, peak: 0.2, label: 'complete' }
    )
  }

  /**
   * Combo step advance sound: Rising melodic arpeggio (F4 -> A4 -> C5)
   */
  public playComboStep() {
    this.playNotes(
      [
        { freq: 349.23, time: 0, duration: 0.2 },    // F4
        { freq: 440.0, time: 0.1, duration: 0.2 },   // A4
        { freq: 523.25, time: 0.2, duration: 0.35 }, // C5
      ],
      { attack: 0.02, peak: 0.18, label: 'combo step' }
    )
  }

  /**
   * Break / rest complete sound: Warm, gentle restorative chime (E5 -> B5)
   */
  public playBreakComplete() {
    this.playNotes(
      [
        { freq: 659.25, time: 0, duration: 0.6 },    // E5
        { freq: 987.77, time: 0.08, duration: 0.6 }, // B5
      ],
      { attack: 0.025, peak: 0.18, label: 'break complete' }
    )
  }
}

export const soundSynth = new SoundSynthesizer()
