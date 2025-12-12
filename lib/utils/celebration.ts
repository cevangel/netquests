import confetti from "canvas-confetti"
import type { SoundEffectType, VisualEffectType } from "../types"

// Shared AudioContext (singleton pattern)
let audioContext: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null

  if (!audioContext) {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext
      audioContext = new AudioContextClass()
    } catch (error) {
      console.debug("Audio context not available:", error)
      return null
    }
  }

  return audioContext
}

// Sound effect functions using Web Audio API
async function playSound(frequency: number, duration: number, type: "sine" | "square" | "sawtooth" = "sine") {
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    // Ensure audio context is running (required by browser autoplay policy)
    if (ctx.state === "suspended") {
      await ctx.resume()
    }

    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)

    oscillator.frequency.value = frequency
    oscillator.type = type

    gainNode.gain.setValueAtTime(0.3, ctx.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration)

    oscillator.start(ctx.currentTime)
    oscillator.stop(ctx.currentTime + duration)
  } catch (error) {
    // Silently fail if audio context is not available
    console.debug("Failed to play sound:", error)
  }
}

export function playSoundEffect(soundType: SoundEffectType, muted: boolean) {
  if (muted || soundType === "none" || typeof window === "undefined") {
    return
  }

  // Helper to play sound with async support
  const play = (freq: number, dur: number, type: "sine" | "square" | "sawtooth" = "sine", delay = 0) => {
    if (delay > 0) {
      setTimeout(() => playSound(freq, dur, type), delay)
    } else {
      playSound(freq, dur, type)
    }
  }

  switch (soundType) {
    case "default":
      // Pleasant chime
      play(523.25, 0.3) // C5
      play(659.25, 0.3, "sine", 100) // E5
      break
    case "chime":
      // Multi-tone chime
      play(523.25, 0.2) // C5
      play(659.25, 0.2, "sine", 80) // E5
      play(783.99, 0.3, "sine", 160) // G5
      break
    case "pop":
      // Quick pop
      play(800, 0.1, "square")
      break
    case "success":
      // Success fanfare
      play(523.25, 0.15) // C5
      play(659.25, 0.15, "sine", 100) // E5
      play(783.99, 0.15, "sine", 200) // G5
      play(1046.5, 0.3, "sine", 300) // C6
      break
    case "coin":
      // Coin collection sound
      play(1318.51, 0.2, "square") // E6
      play(1567.98, 0.3, "square", 100) // G6
      break
  }
}

export function triggerVisualEffect(effectType: VisualEffectType) {
  if (effectType === "none" || typeof window === "undefined") {
    return
  }
  
  if (typeof confetti === "undefined" || !confetti) {
    return
  }

  switch (effectType) {
    case "confetti":
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        })
        setTimeout(() => {
          try {
            confetti({
              particleCount: 50,
              angle: 60,
              spread: 55,
              origin: { x: 0 },
            })
            confetti({
              particleCount: 50,
              angle: 120,
              spread: 55,
              origin: { x: 1 },
            })
          } catch (error) {
            // Silently fail if confetti fails
          }
        }, 250)
      } catch (error) {
        // Silently fail if confetti fails
      }
      break

    case "stars":
      for (let i = 0; i < 5; i++) {
        setTimeout(() => {
          confetti({
            particleCount: 20,
            angle: Math.random() * 360,
            spread: 30,
            origin: {
              x: Math.random(),
              y: Math.random() * 0.5 + 0.3,
            },
            colors: ["#FFD700", "#FFA500", "#FF6347"],
            shapes: ["star"],
          })
        }, i * 100)
      }
      break

    case "sparks":
      confetti({
        particleCount: 150,
        spread: 360,
        origin: { y: 0.5 },
        colors: ["#FFD700", "#FFA500", "#FF4500"],
        shapes: ["circle"],
        gravity: 0.8,
      })
      break

    case "rainbow":
      const rainbowColors = ["#FF0000", "#FF7F00", "#FFFF00", "#00FF00", "#0000FF", "#4B0082", "#9400D3"]
      confetti({
        particleCount: 200,
        spread: 70,
        origin: { y: 0.6 },
        colors: rainbowColors,
      })
      break

    case "fireworks":
      // Multiple bursts
      for (let i = 0; i < 3; i++) {
        setTimeout(() => {
          const x = 0.3 + Math.random() * 0.4
          const y = 0.3 + Math.random() * 0.3
          confetti({
            particleCount: 100,
            spread: 360,
            origin: { x, y },
            colors: ["#FF0000", "#00FF00", "#0000FF", "#FFFF00", "#FF00FF"],
            shapes: ["circle", "star"],
            gravity: 0.5,
          })
        }, i * 200)
      }
      break
  }
}

export function celebrate(soundType: SoundEffectType, visualType: VisualEffectType, muted: boolean) {
  playSoundEffect(soundType, muted)
  triggerVisualEffect(visualType)
}

