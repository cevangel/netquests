export type InteractionType = "first_touch" | "follow_up" | "coffee_chat" | "referral"

export interface Interaction {
  type: InteractionType
  date: string
  notes?: string
}

export interface Connection {
  id: string
  eventName?: string
  eventDate?: string
  name: string
  company?: string
  position?: string
  spark?: string
  email?: string
  socials?: {
    linkedin?: string
    twitter?: string
    other?: string
  }
  addedOnLinkedIn?: boolean
  status: "discovered" | "first_touch" | "chatted" | "follow_up" | "referred" | "closed"
  nextFollowUpAt?: string
  interactions: Interaction[]
  createdAt: string
}

export interface WeeklyProgress {
  weekStartISO: string
  targets: {
    connections: number
    chats: number
    followUps: number
  }
  totals: {
    connections: number
    chats: number
    followUps: number
  }
  streakWeeks: number
  xp: number
  level: number
  multiplier: number
}

export interface Quest {
  id: string
  title: string
  rewardXP: number
  completed: boolean
  dueISO?: string
}

export interface BingoTile {
  id: string
  label: string
  done: boolean
}

export type SoundEffectType = "default" | "chime" | "pop" | "success" | "coin" | "none"
export type VisualEffectType = "confetti" | "stars" | "sparks" | "rainbow" | "fireworks" | "none"

export interface HuntToberTask {
  id: string
  title: string
  description?: string
  timeEstimate: number // in minutes
  completed: boolean
  completedAt?: string
  dayOfWeek: number // 0 = Monday, 4 = Friday
  weekNumber: number // Week within the month
  category?: string
  tips?: string[] // Array of tip strings
}

export interface HuntToberSettings {
  adhdMultiplier: boolean
  soundEffect: SoundEffectType
  visualEffect: VisualEffectType
}

export interface HuntToberProgress {
  currentStreak: number // days in a row
  longestStreak: number
  lastCompletedDate?: string
  totalTasksCompleted: number
  totalXP: number
  weeklyXP: number
}

// Shared task interface with tips
export interface PolishTask {
  id: string
  title: string
  description?: string
  timeEstimate: number // in minutes
  completed: boolean
  completedAt?: string
  category?: string
  tips?: string[] // Array of tip strings
}

export interface PolishModuleSettings {
  adhdMultiplier: boolean
  soundEffect: SoundEffectType
  visualEffect: VisualEffectType
}

export interface PolishModuleProgress {
  currentStreak: number
  longestStreak: number
  lastCompletedDate?: string
  totalTasksCompleted: number
  totalXP: number
  weeklyXP: number
}

// LinkedIn/AngelList Polish
export interface LinkedInPolishTask extends PolishTask {
  module: "linkedin"
}

// Portfolio Website Polish
export interface PortfolioPolishTask extends PolishTask {
  module: "portfolio"
}

// Resume Polish
export interface ResumePolishTask extends PolishTask {
  module: "resume"
}

// Cover Letter Polish
export interface CoverLetterPolishTask extends PolishTask {
  module: "coverletter"
}

// Github Polish
export interface GithubPolishTask extends PolishTask {
  module: "github"
}
