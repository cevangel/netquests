export function levelFromXP(xp: number): number {
  return Math.floor(Math.sqrt(xp / 100)) + 1
}

export function xpForLevel(level: number): number {
  return (level - 1) ** 2 * 100
}

export function xpForNextLevel(currentXP: number): number {
  const currentLevel = levelFromXP(currentXP)
  return xpForLevel(currentLevel + 1)
}

export function getMultiplier(streakWeeks: number): number {
  if (streakWeeks >= 4) return 2.0
  if (streakWeeks >= 2) return 1.5
  return 1.0
}

// These functions are placeholders and not currently used
// The actual celebration effects are handled in lib/utils/celebration.ts
export function fireConfetti() {
  // Placeholder - use celebrate() from celebration.ts instead
}

export function playSuccess() {
  // Placeholder - use celebrate() from celebration.ts instead
}

export function vibrateDevice() {
  if (typeof window !== "undefined" && "vibrate" in navigator) {
    navigator.vibrate(50)
  }
}
