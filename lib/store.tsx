"use client"

/**
 * ZUSTAND STATE MANAGEMENT STORE
 * 
 * Zustand is a lightweight state management library for React.
 * Think of it as a simpler alternative to Redux - less boilerplate, easier to use.
 * 
 * How it works:
 * 1. We define a store with state (data) and actions (functions that modify state)
 * 2. Components can "subscribe" to the store and access state/actions
 * 3. When state changes, subscribed components automatically re-render
 * 4. The persist middleware automatically saves state to localStorage
 * 
 * Key concepts:
 * - `set()`: Function to update state (like React's setState)
 * - `get()`: Function to read current state
 * - Actions: Functions that use set() to modify state
 * - Persist middleware: Automatically saves/loads state from localStorage
 */

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type {
  Connection,
  WeeklyProgress,
  Quest,
  BingoTile,
  HuntToberTask,
  HuntToberSettings,
  HuntToberProgress,
  LinkedInPolishTask,
  PortfolioPolishTask,
  ResumePolishTask,
  CoverLetterPolishTask,
  GithubPolishTask,
  PolishModuleSettings,
  PolishModuleProgress,
} from "./types"
import { getWeekStart, addDays } from "./utils/date-helpers"
import { levelFromXP, getMultiplier } from "./utils/gamification"

/**
 * STATE INTERFACE
 * 
 * This TypeScript interface defines the shape of our entire application state.
 * It includes:
 * - Data arrays (connections, tasks, quests, etc.)
 * - Settings objects (theme, module settings)
 * - Progress tracking objects
 * - Action functions (methods to modify state)
 * 
 * All state is centralized here - this is the "single source of truth"
 */
interface NetQuestsState {
  connections: Connection[]
  weeklyProgress: WeeklyProgress
  quests: Quest[]
  bingoTiles: BingoTile[]
  theme: "light" | "dark"
  muted: boolean
  // HuntTober state
  huntoberTasks: HuntToberTask[]
  huntoberSettings: HuntToberSettings
  huntoberProgress: HuntToberProgress
  // LinkedIn Polish state
  linkedinTasks: LinkedInPolishTask[]
  linkedinSettings: PolishModuleSettings
  linkedinProgress: PolishModuleProgress
  // Portfolio Polish state
  portfolioTasks: PortfolioPolishTask[]
  portfolioSettings: PolishModuleSettings
  portfolioProgress: PolishModuleProgress
  // Resume Polish state
  resumeTasks: ResumePolishTask[]
  resumeSettings: PolishModuleSettings
  resumeProgress: PolishModuleProgress
  // Cover Letter Polish state
  coverLetterTasks: CoverLetterPolishTask[]
  coverLetterSettings: PolishModuleSettings
  coverLetterProgress: PolishModuleProgress
  // Github Polish state
  githubTasks: GithubPolishTask[]
  githubSettings: PolishModuleSettings
  githubProgress: PolishModuleProgress

  // Actions
  addConnection: (connection: Omit<Connection, "id" | "createdAt" | "interactions">) => void
  updateConnection: (id: string, updates: Partial<Connection>) => void
  deleteConnection: (id: string) => void
  addInteraction: (
    connectionId: string,
    interaction: { type: Connection["interactions"][0]["type"]; notes?: string },
  ) => void
  scheduleNextFollowUp: (connectionId: string) => void
  updateWeeklyTargets: (targets: Partial<WeeklyProgress["targets"]>) => void
  addXP: (amount: number) => void
  completeQuest: (questId: string) => void
  toggleBingoTile: (tileId: string) => void
  toggleTheme: () => void
  toggleMute: () => void
  resetData: () => void
  // HuntTober actions
  completeHuntoberTask: (taskId: string) => void
  uncompleteHuntoberTask: (taskId: string) => void
  updateHuntoberSettings: (settings: Partial<HuntToberSettings>) => void
  generateWeeklyTasks: () => void
  // LinkedIn Polish actions
  completeLinkedInTask: (taskId: string) => void
  uncompleteLinkedInTask: (taskId: string) => void
  updateLinkedInSettings: (settings: Partial<PolishModuleSettings>) => void
  generateLinkedInTasks: () => void
  // Portfolio Polish actions
  completePortfolioTask: (taskId: string) => void
  uncompletePortfolioTask: (taskId: string) => void
  updatePortfolioSettings: (settings: Partial<PolishModuleSettings>) => void
  generatePortfolioTasks: () => void
  // Resume Polish actions
  completeResumeTask: (taskId: string) => void
  uncompleteResumeTask: (taskId: string) => void
  updateResumeSettings: (settings: Partial<PolishModuleSettings>) => void
  generateResumeTasks: () => void
  // Cover Letter Polish actions
  completeCoverLetterTask: (taskId: string) => void
  uncompleteCoverLetterTask: (taskId: string) => void
  updateCoverLetterSettings: (settings: Partial<PolishModuleSettings>) => void
  generateCoverLetterTasks: () => void
  // Github Polish actions
  completeGithubTask: (taskId: string) => void
  uncompleteGithubTask: (taskId: string) => void
  updateGithubSettings: (settings: Partial<PolishModuleSettings>) => void
  generateGithubTasks: () => void
}

/**
 * CONSTANTS
 * 
 * Follow-up cadence: Days between follow-ups increase over time
 * First follow-up: 1 day, then 3, 7, 14, 30 days
 * This prevents being too pushy while maintaining relationships
 */
const FOLLOW_UP_CADENCE = [1, 3, 7, 14, 30]

/**
 * INITIAL DATA GENERATOR
 * 
 * This function creates the default/starting state for the app.
 * It's called when:
 * 1. First time user opens the app
 * 2. User resets their data
 * 
 * Returns an object with all initial state values (empty arrays, default settings, etc.)
 * Note: This creates demo/seed data for connections - in production you'd start with empty arrays
 */
const getInitialData = () => {
  const weekStart = getWeekStart()
  const now = new Date().toISOString()

  return {
    connections: [
      {
        id: "1",
        name: "Sarah Chen",
        company: "TechCorp",
        position: "Senior Frontend Engineer",
        eventName: "React Meetup",
        eventDate: addDays(now, -14),
        spark: "Discussed component architecture patterns",
        email: "sarah.chen@techcorp.com",
        socials: { linkedin: "linkedin.com/in/sarachen" },
        addedOnLinkedIn: true,
        status: "follow_up",
        nextFollowUpAt: addDays(now, 2),
        interactions: [
          { type: "first_touch", date: addDays(now, -14), notes: "Met at React Meetup" },
          { type: "follow_up", date: addDays(now, -7), notes: "Sent LinkedIn message" },
        ],
        createdAt: addDays(now, -14),
      },
      {
        id: "2",
        name: "Marcus Johnson",
        company: "StartupXYZ",
        position: "CTO",
        eventName: "Tech Conference 2024",
        eventDate: addDays(now, -10),
        spark: "Talked about scaling challenges",
        email: "marcus@startupxyz.io",
        socials: { linkedin: "linkedin.com/in/marcusj", twitter: "@marcustech" },
        addedOnLinkedIn: true,
        status: "chatted",
        nextFollowUpAt: addDays(now, 1),
        interactions: [
          { type: "first_touch", date: addDays(now, -10), notes: "Met at conference" },
          { type: "coffee_chat", date: addDays(now, -3), notes: "Coffee chat about career paths" },
        ],
        createdAt: addDays(now, -10),
      },
      {
        id: "3",
        name: "Emily Rodriguez",
        company: "DesignHub",
        position: "UX Lead",
        eventName: "Design Systems Workshop",
        eventDate: addDays(now, -8),
        spark: "Shared insights on accessibility",
        addedOnLinkedIn: false,
        status: "first_touch",
        nextFollowUpAt: addDays(now, 0),
        interactions: [{ type: "first_touch", date: addDays(now, -8), notes: "Workshop discussion" }],
        createdAt: addDays(now, -8),
      },
      {
        id: "4",
        name: "David Kim",
        company: "CloudScale",
        position: "DevOps Engineer",
        eventName: "AWS User Group",
        eventDate: addDays(now, -5),
        spark: "Kubernetes deployment strategies",
        email: "dkim@cloudscale.com",
        socials: { linkedin: "linkedin.com/in/davidkim" },
        addedOnLinkedIn: true,
        status: "follow_up",
        nextFollowUpAt: addDays(now, 3),
        interactions: [{ type: "first_touch", date: addDays(now, -5), notes: "Met at user group" }],
        createdAt: addDays(now, -5),
      },
      {
        id: "5",
        name: "Priya Patel",
        company: "DataFlow",
        position: "ML Engineer",
        eventName: "AI Summit",
        eventDate: addDays(now, -12),
        spark: "Discussed ML model deployment",
        email: "priya@dataflow.ai",
        addedOnLinkedIn: true,
        status: "referred",
        interactions: [
          { type: "first_touch", date: addDays(now, -12), notes: "AI Summit networking" },
          { type: "coffee_chat", date: addDays(now, -6), notes: "Coffee chat about ML careers" },
          { type: "referral", date: addDays(now, -2), notes: "Referred me to hiring manager" },
        ],
        createdAt: addDays(now, -12),
      },
      {
        id: "6",
        name: "Alex Thompson",
        company: "SecureNet",
        position: "Security Architect",
        eventName: "Cybersecurity Meetup",
        eventDate: addDays(now, -3),
        spark: "Zero-trust architecture discussion",
        addedOnLinkedIn: false,
        status: "discovered",
        interactions: [],
        createdAt: addDays(now, -3),
      },
      {
        id: "7",
        name: "Lisa Wang",
        company: "FinTech Solutions",
        position: "Product Manager",
        eventName: "Product Management Workshop",
        eventDate: addDays(now, -7),
        spark: "User research methodologies",
        email: "lisa.wang@fintech.com",
        socials: { linkedin: "linkedin.com/in/lisawang" },
        addedOnLinkedIn: true,
        status: "chatted",
        nextFollowUpAt: addDays(now, 5),
        interactions: [
          { type: "first_touch", date: addDays(now, -7), notes: "Workshop collaboration" },
          { type: "coffee_chat", date: addDays(now, -1), notes: "Discussed PM career transition" },
        ],
        createdAt: addDays(now, -7),
      },
      {
        id: "8",
        name: "James Miller",
        company: "CodeCraft",
        position: "Engineering Manager",
        eventName: "Leadership Summit",
        eventDate: addDays(now, -15),
        spark: "Team building and mentorship",
        email: "james@codecraft.dev",
        socials: { linkedin: "linkedin.com/in/jamesmiller", twitter: "@jmiller_dev" },
        addedOnLinkedIn: true,
        status: "follow_up",
        nextFollowUpAt: addDays(now, 4),
        interactions: [
          { type: "first_touch", date: addDays(now, -15), notes: "Leadership summit" },
          { type: "follow_up", date: addDays(now, -8), notes: "Email follow-up" },
        ],
        createdAt: addDays(now, -15),
      },
    ],
    weeklyProgress: {
      weekStartISO: weekStart,
      targets: { connections: 3, chats: 2, followUps: 3 },
      totals: { connections: 2, chats: 1, followUps: 2 },
      streakWeeks: 1,
      xp: 150,
      level: levelFromXP(150),
      multiplier: 1.0,
    },
    quests: [
      { id: "q1", title: "Add 3 new connections this week", rewardXP: 30, completed: false },
      { id: "q2", title: "Book 1 coffee chat", rewardXP: 50, completed: false },
      { id: "q3", title: "Send 2 follow-up messages", rewardXP: 20, completed: false },
    ],
    bingoTiles: [
      { id: "b1", label: "Connect with a recruiter", done: false },
      { id: "b2", label: "Attend a meetup", done: true },
      { id: "b3", label: "Comment on LinkedIn post", done: false },
      { id: "b4", label: "Connect with QA engineer", done: false },
      { id: "b5", label: "Coffee chat scheduled", done: true },
      { id: "b6", label: "Get a referral", done: false },
      { id: "b7", label: "Join tech community", done: false },
      { id: "b8", label: "Share your project", done: false },
      { id: "b9", label: "Help someone else", done: false },
    ],
    huntoberTasks: [],
    huntoberSettings: {
      adhdMultiplier: false,
      soundEffect: "default",
      visualEffect: "confetti",
    },
    huntoberProgress: {
      currentStreak: 0,
      longestStreak: 0,
      totalTasksCompleted: 0,
      totalXP: 0,
      weeklyXP: 0,
    },
    linkedinTasks: [],
    linkedinSettings: {
      adhdMultiplier: false,
      soundEffect: "default",
      visualEffect: "confetti",
    },
    linkedinProgress: {
      currentStreak: 0,
      longestStreak: 0,
      totalTasksCompleted: 0,
      totalXP: 0,
      weeklyXP: 0,
    },
    portfolioTasks: [],
    portfolioSettings: {
      adhdMultiplier: false,
      soundEffect: "default",
      visualEffect: "confetti",
    },
    portfolioProgress: {
      currentStreak: 0,
      longestStreak: 0,
      totalTasksCompleted: 0,
      totalXP: 0,
      weeklyXP: 0,
    },
    resumeTasks: [],
    resumeSettings: {
      adhdMultiplier: false,
      soundEffect: "default",
      visualEffect: "confetti",
    },
    resumeProgress: {
      currentStreak: 0,
      longestStreak: 0,
      totalTasksCompleted: 0,
      totalXP: 0,
      weeklyXP: 0,
    },
    coverLetterTasks: [],
    coverLetterSettings: {
      adhdMultiplier: false,
      soundEffect: "default",
      visualEffect: "confetti",
    },
    coverLetterProgress: {
      currentStreak: 0,
      longestStreak: 0,
      totalTasksCompleted: 0,
      totalXP: 0,
      weeklyXP: 0,
    },
    githubTasks: [],
    githubSettings: {
      adhdMultiplier: false,
      soundEffect: "default",
      visualEffect: "confetti",
    },
    githubProgress: {
      currentStreak: 0,
      longestStreak: 0,
      totalTasksCompleted: 0,
      totalXP: 0,
      weeklyXP: 0,
    },
  }
}

/**
 * TASK GENERATOR FUNCTIONS
 * 
 * These functions create the initial tasks for each module.
 * They're called when:
 * - User first visits a module page
 * - User manually generates tasks
 * 
 * Each generator returns an array of task objects with:
 * - Unique IDs
 * - Titles, descriptions, time estimates
 * - Categories and tips
 * - Completion status (all start as false)
 */

// Generate weekly HuntTober tasks (5 tasks, Monday-Friday)
function generateWeeklyHuntoberTasks(weekNumber: number): HuntToberTask[] {
  const baseTasks = [
    {
      title: "Apply to 3 job postings",
      description: "Find and apply to relevant positions, tailor resume/cover letter",
      timeEstimate: 90,
      category: "Applications",
    },
    {
      title: "Network with 2 new people",
      description: "Reach out on LinkedIn, Twitter, or attend an event",
      timeEstimate: 45,
      category: "Networking",
    },
    {
      title: "Practice coding challenge",
      description: "Solve 1-2 problems on LeetCode, HackerRank, or similar",
      timeEstimate: 60,
      category: "Skills",
    },
    {
      title: "Update portfolio or resume",
      description: "Add recent projects, achievements, or tailor for applications",
      timeEstimate: 45,
      category: "Portfolio",
    },
    {
      title: "Engage on social media",
      description: "Post on Twitter, comment on LinkedIn, or share your work",
      timeEstimate: 30,
      category: "Social Media",
    },
  ]

  // Map base task definitions to full task objects with IDs and metadata
  return baseTasks.map((task, index) => ({
    id: `huntober-${weekNumber}-${index}`, // Unique ID: module-week-index
    title: task.title,
    description: task.description,
    timeEstimate: task.timeEstimate,
    completed: false, // All tasks start incomplete
    dayOfWeek: index, // 0 = Monday, 4 = Friday
    weekNumber, // Track which week this task belongs to
    category: task.category,
    tips: getHuntoberTips(task.title), // Get tips for this specific task
  }))
}

// Generate LinkedIn/AngelList Polish tasks
function generateLinkedInTasks(): LinkedInPolishTask[] {
  const tasks = [
    {
      title: "Add professional headshot",
      description: "Upload a clear, professional photo to both LinkedIn and AngelList",
      timeEstimate: 15,
      category: "Profile",
      tips: [
        "Use a clear, professional headshot (not a selfie)",
        "Face the camera and smile naturally",
        "Ensure good lighting and neutral background",
        "Dress professionally (business casual minimum)",
        "Update both LinkedIn and AngelList profiles",
      ],
    },
    {
      title: "Set up title: Software Engineer at 100Devs",
      description: "Update your current role title on LinkedIn and AngelList",
      timeEstimate: 5,
      category: "Profile",
      tips: [
        "LinkedIn: Update headline to 'Software Engineer at 100Devs'",
        "AngelList: Set current role as 'Software Engineer at 100Devs'",
        "Add location as 'City, Location' format",
        "Keep it consistent across both platforms",
      ],
    },
    {
      title: "Personalize LinkedIn URL",
      description: "Edit your LinkedIn URL from the top right corner to be professional",
      timeEstimate: 5,
      category: "Profile",
      tips: [
        "Go to LinkedIn profile → Edit public profile & URL",
        "Use your name format: linkedin.com/in/yourname",
        "Remove numbers and random characters",
        "Keep it simple and professional",
      ],
    },
    {
      title: "Update contact info (Email + links)",
      description: "Add email and links to Twitter, Portfolio, and Github on both platforms",
      timeEstimate: 15,
      category: "Profile",
      tips: [
        "LinkedIn: Add email in contact info section",
        "Add links to Twitter, Portfolio, and GitHub",
        "AngelList: Update contact information section",
        "Ensure all links are working and up-to-date",
      ],
    },
    {
      title: "Write About section with Story Bio Blurb",
      description: "Add your 80-120 word bio blurb to the About section on LinkedIn and AngelList",
      timeEstimate: 45,
      category: "Profile",
      tips: [
        "Start with a hook that grabs attention",
        "Tell your story in 2-3 paragraphs",
        "Include specific achievements with numbers",
        "Mention what you're looking for",
        "End with a call-to-action",
        "Use first person and be authentic",
        "Check grammar and punctuation (use Grammarly)",
      ],
    },
    {
      title: "List experience with bullet points",
      description: "Add work experience starting with most recent, include bullet points",
      timeEstimate: 40,
      category: "Experience",
      tips: [
        "Start with most recent work first",
        "Use bullet points, not paragraphs",
        "Start each bullet with an action verb",
        "Include quantifiable achievements (numbers, percentages)",
        "Focus on impact, not just responsibilities",
        "Update both LinkedIn and AngelList",
      ],
    },
    {
      title: "Add volunteer experience (optional)",
      description: "Include any relevant volunteer work on both platforms",
      timeEstimate: 20,
      category: "Experience",
      tips: [
        "Include volunteer work if relevant to your career",
        "Describe impact and skills gained",
        "Use same format as work experience",
        "Optional but can show well-roundedness",
      ],
    },
    {
      title: "Add education section",
      description: "List your education on both LinkedIn and AngelList",
      timeEstimate: 10,
      category: "Education",
      tips: [
        "Include relevant degrees and certifications",
        "Add 100Devs if applicable",
        "Include dates and any honors/awards",
        "Keep it concise",
      ],
    },
    {
      title: "Add LinkedIn Skills & order them",
      description: "Add tech skills and order them by importance on LinkedIn",
      timeEstimate: 20,
      category: "Skills",
      tips: [
        "Choose skills that match your target roles",
        "Prioritize technical skills if you're a developer",
        "Order skills by relevance and proficiency",
        "Get endorsements from connections",
        "Update skills regularly as you learn new technologies",
      ],
    },
    {
      title: "Join #100Devs LinkedIn Group",
      description: "Join the 100Devs group on LinkedIn for networking",
      timeEstimate: 5,
      category: "Networking",
      tips: [
        "Search for '#100Devs' group on LinkedIn",
        "Request to join if it's a private group",
        "Engage with posts from group members",
        "Use it for networking and job opportunities",
      ],
    },
    {
      title: "Set up AngelList profile",
      description: "Create or update your AngelList profile with same information as LinkedIn",
      timeEstimate: 30,
      category: "Profile",
      tips: [
        "Use same professional headshot as LinkedIn",
        "Copy over About section (bio blurb)",
        "Add same work experience and education",
        "Link to portfolio and GitHub",
        "Set location as City, Location",
        "Ensure consistency with LinkedIn profile",
      ],
    },
  ]

  // Convert task definitions to full task objects with module type
  return tasks.map((task, index) => ({
    id: `linkedin-${index}`, // Unique ID for this task
    module: "linkedin" as const, // TypeScript: mark as literal type for type safety
    title: task.title,
    description: task.description,
    timeEstimate: task.timeEstimate,
    completed: false,
    category: task.category,
    tips: task.tips, // Array of helpful tips for completing this task
  }))
}

// Generate Portfolio Polish tasks
function generatePortfolioTasks(): PortfolioPolishTask[] {
  const tasks = [
    {
      title: "Add About Me section (bio blurb)",
      description: "Include your 80-120 word bio blurb on your portfolio",
      timeEstimate: 30,
      category: "Content",
      tips: [
        "Use your Story Bio Blurb from the checklist",
        "Keep it 80-120 words",
        "Check grammar and punctuation (use Grammarly)",
        "Make it engaging and authentic",
        "Include what drives you as a developer",
        "Add a professional photo",
      ],
    },
    {
      title: "Add contact information section",
      description: "Make it easy for employers to reach you",
      timeEstimate: 20,
      category: "Functionality",
      tips: [
        "Include email address prominently",
        "Add social media links (LinkedIn, GitHub, Twitter)",
        "Consider adding a contact form",
        "Test that all links work",
        "Add a 'Download Resume' button",
        "Include your location if relevant",
      ],
    },
    {
      title: "Showcase good examples of your code",
      description: "Display your best code samples and projects",
      timeEstimate: 60,
      category: "Projects",
      tips: [
        "Include project title, description, and tech stack",
        "Add screenshots or GIFs showing the project",
        "Describe the problem you solved",
        "Include links to live demo and GitHub",
        "Show clean, well-commented code",
        "Highlight your coding style and best practices",
      ],
    },
    {
      title: "Add Class Assignments section",
      description: "Showcase projects from 100Devs or other learning programs",
      timeEstimate: 45,
      category: "Projects",
      tips: [
        "Include assignments that demonstrate your skills",
        "Add descriptions of what you learned",
        "Link to GitHub repositories",
        "Show progression in your learning",
        "Highlight your best work from classes",
      ],
    },
    {
      title: "Add Passion Projects section",
      description: "Showcase personal projects that demonstrate your interests",
      timeEstimate: 50,
      category: "Projects",
      tips: [
        "Include projects you built for fun or learning",
        "Explain why you built them and what you learned",
        "Add screenshots and live demos",
        "Show your creativity and problem-solving",
        "Link to GitHub repositories",
      ],
    },
    {
      title: "Add Paid Work section (if applicable)",
      description: "Showcase any freelance or professional work",
      timeEstimate: 40,
      category: "Projects",
      tips: [
        "Include client work or freelance projects",
        "Describe the business problem solved",
        "Add testimonials if available",
        "Show real-world impact",
        "Respect client confidentiality",
      ],
    },
    {
      title: "Ensure portfolio is live and accessible",
      description: "Deploy your portfolio and verify it's accessible",
      timeEstimate: 30,
      category: "Technical",
      tips: [
        "Deploy to hosting (Vercel, Netlify, GitHub Pages, etc.)",
        "Test the live URL on different devices",
        "Check that all links work",
        "Verify images load correctly",
        "Test on different browsers",
        "Share the URL with friends for feedback",
      ],
    },
    {
      title: "Check and fix stylesheets",
      description: "Review CSS for consistency and responsiveness",
      timeEstimate: 40,
      category: "Technical",
      tips: [
        "Ensure consistent styling across pages",
        "Check for broken CSS or missing styles",
        "Verify mobile responsiveness",
        "Test on different screen sizes",
        "Fix any layout issues",
        "Ensure accessibility (contrast, font sizes)",
      ],
    },
    {
      title: "Fix SSL security warnings",
      description: "Ensure your site has valid SSL certificate",
      timeEstimate: 15,
      category: "Technical",
      tips: [
        "Check for SSL certificate (HTTPS)",
        "Fix any mixed content warnings",
        "Ensure all resources load over HTTPS",
        "Use a hosting provider with free SSL (Vercel, Netlify)",
        "Test that the site loads without security warnings",
      ],
    },
    {
      title: "Optimize for mobile responsiveness",
      description: "Ensure your site looks great on all devices",
      timeEstimate: 50,
      category: "Technical",
      tips: [
        "Test on actual devices, not just browser dev tools",
        "Check navigation menu on mobile",
        "Ensure text is readable without zooming",
        "Test touch targets (buttons should be easy to tap)",
        "Optimize images for mobile loading",
        "Test on both iOS and Android if possible",
      ],
    },
    {
      title: "Improve page load speed",
      description: "Optimize images, code, and assets for faster loading",
      timeEstimate: 45,
      category: "Performance",
      tips: [
        "Compress images (use WebP format if possible)",
        "Lazy load images below the fold",
        "Minify CSS and JavaScript",
        "Use a CDN for assets",
        "Check Lighthouse score (aim for 90+)",
        "Remove unused code and dependencies",
      ],
    },
    {
      title: "Add SEO meta tags and descriptions",
      description: "Help your portfolio appear in search results",
      timeEstimate: 25,
      category: "SEO",
      tips: [
        "Add meta title and description to all pages",
        "Include relevant keywords naturally",
        "Add Open Graph tags for social sharing",
        "Create a sitemap.xml",
        "Add alt text to all images",
        "Use semantic HTML elements",
      ],
    },
    {
      title: "Test all links and fix broken ones",
      description: "Ensure everything works perfectly",
      timeEstimate: 30,
      category: "Quality",
      tips: [
        "Click every link on your site",
        "Test external links (GitHub, LinkedIn, etc.)",
        "Check that forms submit correctly",
        "Test on different browsers",
        "Verify resume download works",
        "Check that email links open mail client",
      ],
    },
  ]

  // Same pattern as LinkedIn tasks - convert definitions to full objects
  return tasks.map((task, index) => ({
    id: `portfolio-${index}`,
    module: "portfolio" as const,
    title: task.title,
    description: task.description,
    timeEstimate: task.timeEstimate,
    completed: false,
    category: task.category,
    tips: task.tips,
  }))
}

// Generate Resume Polish tasks
function generateResumeTasks(): ResumePolishTask[] {
  const tasks = [
    {
      title: "Write a compelling Summary section",
      description: "Create a 2-3 sentence summary highlighting your key strengths",
      timeEstimate: 30,
      category: "Content",
      tips: [
        "Keep it concise (2-3 sentences)",
        "Highlight your key skills and experience",
        "Mention what you're seeking",
        "Use keywords from job descriptions",
        "Tailor it to software engineering/web development",
      ],
    },
    {
      title: "List Skills section with relevant technologies",
      description: "Organize your technical and soft skills clearly",
      timeEstimate: 20,
      category: "Content",
      tips: [
        "Group skills by category (Languages, Frameworks, Tools)",
        "List technologies you're proficient in",
        "Include both technical and soft skills",
        "Be honest about your skill level",
        "Update regularly as you learn new technologies",
      ],
    },
    {
      title: "Write Work Experience with bullet points",
      description: "List work experience starting with most recent, last 5 years",
      timeEstimate: 60,
      category: "Content",
      tips: [
        "Start with most recent work first",
        "Write everything in past tense",
        "Use bullet points, not paragraphs",
        "Every bullet point has an outcome, not just a task",
        "Include quantifiable achievements (numbers, percentages)",
        "Older or irrelevant experiences: only include small description",
      ],
    },
    {
      title: "Add Volunteer Experience (optional)",
      description: "Include relevant volunteer work if applicable",
      timeEstimate: 20,
      category: "Content",
      tips: [
        "Include if relevant to your career",
        "Describe impact and skills gained",
        "Use same format as work experience",
        "Optional but can show well-roundedness",
      ],
    },
    {
      title: "Add Education section",
      description: "List your education including 100Devs if applicable",
      timeEstimate: 15,
      category: "Content",
      tips: [
        "Include relevant degrees and certifications",
        "Add 100Devs if applicable",
        "Include dates and any honors/awards",
        "Keep it concise",
      ],
    },
    {
      title: "Add Contact Information",
      description: "Include all relevant contact details",
      timeEstimate: 10,
      category: "Content",
      tips: [
        "Include email address",
        "Add phone number (optional)",
        "Link to LinkedIn, GitHub, Portfolio",
        "Include location (City, State)",
        "Ensure all information is current",
      ],
    },
    {
      title: "Ensure resume is one page only",
      description: "Condense content to fit on a single page",
      timeEstimate: 30,
      category: "Formatting",
      tips: [
        "Remove unnecessary information",
        "Use concise language",
        "Adjust margins and font size if needed",
        "Prioritize most relevant experience",
        "Remove older/irrelevant experiences or keep brief",
      ],
    },
    {
      title: "Tailor resume with keywords from job description",
      description: "Customize resume for specific job applications",
      timeEstimate: 25,
      category: "Customization",
      tips: [
        "Pull keywords directly from job description",
        "Implement keywords naturally into resume",
        "Highlight relevant experience",
        "Adjust skills section to match job requirements",
        "Save a master resume and create tailored versions",
      ],
    },
  ]

  return tasks.map((task, index) => ({
    id: `resume-${index}`,
    module: "resume" as const,
    title: task.title,
    description: task.description,
    timeEstimate: task.timeEstimate,
    completed: false,
    category: task.category,
    tips: task.tips,
  }))
}

// Generate Cover Letter Polish tasks
function generateCoverLetterTasks(): CoverLetterPolishTask[] {
  const tasks = [
    {
      title: "Write Introduction paragraph",
      description: "Create opening paragraph with how you found the job and company",
      timeEstimate: 25,
      category: "Content",
      tips: [
        "How did you find the job?",
        "Do you know anyone at the company?",
        "What's the role you're applying to?",
        "What's the company?",
        "Is there a specific engineering team?",
        "List some qualities that would make you a fit for the role",
      ],
    },
    {
      title: "Write Body paragraphs (2-3)",
      description: "Focus on your new software engineering skills and experience",
      timeEstimate: 45,
      category: "Content",
      tips: [
        "Focus on software engineering skills, not former background",
        "Highlight relevant projects and experience",
        "Show how your skills match the job requirements",
        "Use specific examples and achievements",
        "Connect your experience to the company's needs",
        "Keep paragraphs focused and concise",
      ],
    },
    {
      title: "Write Closing paragraph",
      description: "End with enthusiasm and call to action",
      timeEstimate: 15,
      category: "Content",
      tips: [
        "Express enthusiasm for the role",
        "Reiterate why you're a good fit",
        "Include a call to action",
        "Thank them for their consideration",
        "Keep it professional and confident",
      ],
    },
    {
      title: "Personalize for each application",
      description: "Tailor cover letter with keywords from job description",
      timeEstimate: 30,
      category: "Customization",
      tips: [
        "Pull keywords directly from job description",
        "Implement keywords naturally into cover letter",
        "Mention specific company values or projects",
        "Show you've researched the company",
        "Save a master template and customize for each application",
      ],
    },
    {
      title: "Proofread and check grammar",
      description: "Use Grammarly or similar tool to check for errors",
      timeEstimate: 20,
      category: "Quality",
      tips: [
        "Use Grammarly (free version) to check grammar",
        "Read it out loud to catch errors",
        "Have someone else review it",
        "Check for typos and spelling errors",
        "Ensure consistent tone and style",
      ],
    },
  ]

  return tasks.map((task, index) => ({
    id: `coverletter-${index}`,
    module: "coverletter" as const,
    title: task.title,
    description: task.description,
    timeEstimate: task.timeEstimate,
    completed: false,
    category: task.category,
    tips: task.tips,
  }))
}

// Generate Github Polish tasks
function generateGithubTasks(): GithubPolishTask[] {
  const tasks = [
    {
      title: "Add professional headshot to profile",
      description: "Upload a clear, professional photo to your GitHub profile",
      timeEstimate: 10,
      category: "Profile",
      tips: [
        "Use same professional headshot as LinkedIn",
        "Ensure good lighting and neutral background",
        "Keep it professional and consistent with other profiles",
      ],
    },
    {
      title: "Update profile title and description",
      description: "Set title as 'Software Engineer at @100Devs' with short description",
      timeEstimate: 15,
      category: "Profile",
      tips: [
        "Title: 'Software Engineer at @100Devs'",
        "Add a short description (1-2 sentences)",
        "Mention what you're working on or seeking",
        "Include key technologies you use",
      ],
    },
    {
      title: "Add location (City / Country)",
      description: "Set your location on GitHub profile",
      timeEstimate: 5,
      category: "Profile",
      tips: [
        "Format: 'City / Country' or 'City, State'",
        "Keep it consistent with other profiles",
        "Helps with local job opportunities",
      ],
    },
    {
      title: "Link to your portfolio",
      description: "Add portfolio URL to GitHub profile",
      timeEstimate: 5,
      category: "Profile",
      tips: [
        "Add portfolio link in profile settings",
        "Ensure the link is working",
        "Keep it updated if you change portfolio URL",
      ],
    },
    {
      title: "Add README to every project",
      description: "Create comprehensive README files for all repositories",
      timeEstimate: 45,
      category: "Projects",
      tips: [
        "Include project title and description",
        "Add installation and usage instructions",
        "List technologies used",
        "Include screenshots or GIFs",
        "Add links to live demo if available",
        "Use README template for consistency",
      ],
    },
    {
      title: "Host projects somewhere (live demos)",
      description: "Deploy projects so they're accessible online",
      timeEstimate: 60,
      category: "Projects",
      tips: [
        "Deploy to Vercel, Netlify, or GitHub Pages",
        "Add live demo links to README",
        "Test that deployments work correctly",
        "Update README with live demo URLs",
        "Ensure projects are accessible and working",
      ],
    },
    {
      title: "Pin best projects to profile",
      description: "Showcase your top 6 projects on your GitHub profile",
      timeEstimate: 20,
      category: "Profile",
      tips: [
        "Pin your 6 best projects",
        "Choose projects that showcase different skills",
        "Ensure pinned projects have good READMEs",
        "Update pins as you create better projects",
      ],
    },
    {
      title: "Clean up repositories",
      description: "Organize and improve existing repositories",
      timeEstimate: 40,
      category: "Quality",
      tips: [
        "Remove or archive old/unused repositories",
        "Add proper descriptions to all repos",
        "Ensure code is clean and well-commented",
        "Add appropriate topics/tags to repositories",
        "Fix any broken links or outdated information",
      ],
    },
  ]

  return tasks.map((task, index) => ({
    id: `github-${index}`,
    module: "github" as const,
    title: task.title,
    description: task.description,
    timeEstimate: task.timeEstimate,
    completed: false,
    category: task.category,
    tips: task.tips,
  }))
}

/**
 * HELPER FUNCTION: Get Tips for HuntTober Tasks
 * 
 * Returns an array of helpful tips based on the task title.
 * This is a lookup function - maps task titles to their specific tips.
 * 
 * If no tips found for a task, returns generic tips.
 */
function getHuntoberTips(taskTitle: string): string[] {
  const tipsMap: Record<string, string[]> = {
    "Update LinkedIn profile": [
      "Refresh your headline with current role and key skills",
      "Update your About section with recent achievements",
      "Add new skills and get endorsements",
      "Update your profile photo if it's outdated",
      "Add recent projects or work samples",
    ],
    "Apply to 3 job postings": [
      "Customize your resume for each application",
      "Write a personalized cover letter",
      "Research the company before applying",
      "Apply within 48 hours of posting for best results",
      "Follow up after a week if you haven't heard back",
    ],
    "Network with 2 new people": [
      "Personalize connection requests with a message",
      "Engage with their content before reaching out",
      "Offer value, not just ask for help",
      "Follow up after connecting",
      "Join relevant groups or communities",
    ],
    "Practice coding challenge": [
      "Start with easy problems to build confidence",
      "Focus on one problem-solving pattern at a time",
      "Time yourself to simulate interview conditions",
      "Review solutions and understand different approaches",
      "Practice explaining your thought process out loud",
    ],
    "Update portfolio/resume": [
      "Add your most recent projects first",
      "Quantify achievements with numbers",
      "Use action verbs (Built, Designed, Optimized)",
      "Tailor content to your target roles",
      "Get feedback from peers or mentors",
    ],
  }

  // Return specific tips if found, otherwise return generic tips
  return tipsMap[taskTitle] || [
    "Break the task into smaller steps",
    "Set a timer to stay focused",
    "Take breaks every 25-30 minutes",
    "Celebrate small wins along the way",
  ]
}

/**
 * HELPER: Get User-Specific Storage Key
 * 
 * Zustand persist uses localStorage to save state.
 * This function creates a unique key per user so each user has their own data.
 * 
 * Format: "netquests-storage-{userId}" or "netquests-storage" if no user
 */
function getStorageKey(userId?: string): string {
  if (typeof window === "undefined") return "netquests-storage"
  // Try to get userId from session if available
  const storedUserId = userId || localStorage.getItem("netquests-user-id")
  return storedUserId ? `netquests-storage-${storedUserId}` : "netquests-storage"
}

/**
 * ZUSTAND STORE CREATION
 * 
 * This is where we create the actual store. The pattern is:
 * 
 * create<StateType>()(
 *   persist(
 *     (set, get) => ({ state, actions }),
 *     { persistence config }
 *   )
 * )
 * 
 * - `create()`: Zustand function to create a store
 * - `persist()`: Middleware that saves state to localStorage
 * - `(set, get) => ({...})`: Store definition function
 *   - `set`: Function to update state
 *   - `get`: Function to read current state
 *   - Returns object with all state properties and action functions
 */
export const useNetQuestsStore = create<NetQuestsState>()(
  persist(
    (set, get) => {
      // Get initial/default state
      const initialData = getInitialData()
      
      // Generate initial tasks if none exist (first-time users)
      // This ensures users always have tasks to work on
      if (initialData.huntoberTasks.length === 0) {
        initialData.huntoberTasks = generateWeeklyHuntoberTasks(1)
      }
      if (initialData.linkedinTasks.length === 0) {
        initialData.linkedinTasks = generateLinkedInTasks()
      }
      if (initialData.portfolioTasks.length === 0) {
        initialData.portfolioTasks = generatePortfolioTasks()
      }
      if (initialData.resumeTasks.length === 0) {
        initialData.resumeTasks = generateResumeTasks()
      }
      if (initialData.coverLetterTasks.length === 0) {
        initialData.coverLetterTasks = generateCoverLetterTasks()
      }
      if (initialData.githubTasks.length === 0) {
        initialData.githubTasks = generateGithubTasks()
      }

      /**
       * STORE RETURN OBJECT
       * 
       * This object contains:
       * 1. All state properties (spread from initialData)
       * 2. All action functions (methods to modify state)
       * 
       * Components use this like: const { connections, addConnection } = useNetQuestsStore()
       */
      return {
        ...initialData, // Spread all initial state
        theme: "light", // Default theme
        muted: false, // Default sound setting

        /**
         * ACTION: Add Connection
         * 
         * Creates a new connection and adds it to the connections array.
         * Also:
         * - Awards 10 XP
         * - Updates weekly progress if connection was created this week
         * 
         * Pattern: Use set() to update state immutably (create new objects/arrays)
         */
        addConnection: (connectionData) => {
        // Create new connection object with auto-generated fields
        const newConnection: Connection = {
          ...connectionData, // Spread user-provided data
          id: Date.now().toString(), // Simple ID generation (timestamp)
          createdAt: new Date().toISOString(), // Track when created
          interactions: [], // Start with empty interactions array
        }

        // Update state using set() - must return new state object (immutability)
        set((state) => {
          // Create new array with new connection added (don't mutate original)
          const updatedConnections = [...state.connections, newConnection]
          const weekStart = getWeekStart()
          const isThisWeek = newConnection.createdAt >= weekStart

          return {
            connections: updatedConnections, // New connections array
            // Only update weekly progress if connection was created this week
            weeklyProgress: isThisWeek
              ? {
                  ...state.weeklyProgress, // Keep existing progress
                  totals: {
                    ...state.weeklyProgress.totals, // Keep other totals
                    connections: state.weeklyProgress.totals.connections + 1, // Increment
                  },
                }
              : state.weeklyProgress, // No change if not this week
          }
        })

        // Award XP for adding a connection (separate action call)
        get().addXP(10)
      },

      /**
       * ACTION: Update Connection
       * 
       * Updates a specific connection by ID.
       * Uses map() to create new array with updated connection (immutability pattern)
       */
      updateConnection: (id, updates) => {
        set((state) => ({
          connections: state.connections.map((c) => 
            // If this is the connection to update, merge updates; otherwise keep as-is
            c.id === id ? { ...c, ...updates } : c
          ),
        }))
      },

      /**
       * ACTION: Delete Connection
       * 
       * Removes a connection from the array.
       * Uses filter() to create new array without the connection (immutability pattern)
       */
      deleteConnection: (id) => {
        set((state) => ({
          connections: state.connections.filter((c) => c.id !== id), // Keep all except this one
        }))
      },

      /**
       * ACTION: Add Interaction
       * 
       * Adds an interaction (coffee chat, follow-up, etc.) to a connection.
       * Also awards XP based on interaction type.
       */
      addInteraction: (connectionId, interaction) => {
        // First, find the connection (using get() to read current state)
        const connection = get().connections.find((c) => c.id === connectionId)
        if (!connection) return // Early return if connection doesn't exist

        // Create new interaction with timestamp
        const newInteraction = {
          ...interaction, // Spread user-provided data
          date: new Date().toISOString(), // Add timestamp
        }

        // Update state: add interaction to connection's interactions array
        set((state) => ({
          connections: state.connections.map((c) =>
            c.id === connectionId
              ? { ...c, interactions: [...c.interactions, newInteraction] } // Add to array
              : c // Keep other connections unchanged
          ),
        }))

        // Award XP based on interaction type (different amounts for different interactions)
        if (interaction.type === "coffee_chat") {
          get().addXP(15) // Coffee chats are worth more
        } else if (interaction.type === "follow_up") {
          get().addXP(5) // Follow-ups are worth less
        }
      },

      /**
       * ACTION: Schedule Next Follow-Up
       * 
       * Calculates when the next follow-up should be based on:
       * - How many follow-ups have already happened
       * - The FOLLOW_UP_CADENCE array (1, 3, 7, 14, 30 days)
       * 
       * More follow-ups = longer time between them (less pushy)
       */
      scheduleNextFollowUp: (connectionId) => {
        const connection = get().connections.find((c) => c.id === connectionId)
        if (!connection) return

        // Count how many follow-ups have happened
        const followUpCount = connection.interactions.filter((i) => i.type === "follow_up").length
        // Use cadence index (don't exceed array length)
        const cadenceIndex = Math.min(followUpCount, FOLLOW_UP_CADENCE.length - 1)
        // Get days to add (1st follow-up = 1 day, 2nd = 3 days, etc.)
        const daysToAdd = FOLLOW_UP_CADENCE[cadenceIndex]
        // Calculate next follow-up date
        const nextFollowUp = addDays(new Date().toISOString(), daysToAdd)

        // Update connection with new follow-up date
        get().updateConnection(connectionId, { nextFollowUpAt: nextFollowUp })
      },

      updateWeeklyTargets: (targets) => {
        set((state) => ({
          weeklyProgress: {
            ...state.weeklyProgress,
            targets: { ...state.weeklyProgress.targets, ...targets },
          },
        }))
      },

      /**
       * ACTION: Add XP (Experience Points)
       * 
       * Core gamification function. Awards XP with streak multipliers.
       * 
       * Process:
       * 1. Get multiplier based on weekly streak (1.0x, 1.5x, 2.0x)
       * 2. Calculate XP to add (base amount × multiplier)
       * 3. Calculate new total XP and level
       * 4. Update progress
       */
      addXP: (amount) => {
        set((state) => {
          // Get multiplier based on how many weeks in a row user has been active
          const multiplier = getMultiplier(state.weeklyProgress.streakWeeks)
          // Apply multiplier (floor to avoid decimals)
          const xpToAdd = Math.floor(amount * multiplier)
          // Calculate new totals
          const newXP = state.weeklyProgress.xp + xpToAdd
          // Calculate level from XP (using square root formula)
          const newLevel = levelFromXP(newXP)

          return {
            weeklyProgress: {
              ...state.weeklyProgress, // Keep existing progress
              xp: newXP, // Update XP
              level: newLevel, // Update level
              multiplier, // Store current multiplier
            },
          }
        })
      },

      completeQuest: (questId) => {
        const quest = get().quests.find((q) => q.id === questId)
        if (!quest || quest.completed) return

        set((state) => ({
          quests: state.quests.map((q) => (q.id === questId ? { ...q, completed: true } : q)),
        }))

        get().addXP(quest.rewardXP)
      },

      toggleBingoTile: (tileId) => {
        set((state) => ({
          bingoTiles: state.bingoTiles.map((tile) => (tile.id === tileId ? { ...tile, done: !tile.done } : tile)),
        }))
      },

      toggleTheme: () => {
        set((state) => {
          const newTheme = state.theme === "light" ? "dark" : "light"
          if (typeof document !== "undefined") {
            document.documentElement.classList.toggle("dark", newTheme === "dark")
          }
          return { theme: newTheme }
        })
      },

      toggleMute: () => {
        set((state) => {
          const newMuted = !state.muted
          if (typeof window !== "undefined") {
            localStorage.setItem("netquests-muted", String(newMuted))
          }
          return { muted: newMuted }
        })
      },

      resetData: () => {
        set(getInitialData())
      },

      /**
       * HUNTOBER ACTIONS
       * 
       * These actions handle HuntTober module-specific logic.
       * Similar patterns are used for other modules (LinkedIn, Portfolio, etc.)
       */

      /**
       * ACTION: Complete HuntTober Task
       * 
       * Marks a task as completed and:
       * - Calculates streak (consecutive days with completed tasks)
       * - Awards XP (25 base XP)
       * - Updates progress tracking
       * 
       * Streak logic:
       * - If completed yesterday: increment streak
       * - If completed today already: don't change streak
       * - If gap in days: reset streak to 1
       */
      completeHuntoberTask: (taskId) => {
        // Find the task
        const task = get().huntoberTasks.find((t) => t.id === taskId)
        if (!task || task.completed) {
          return // Early return if task doesn't exist or already completed
        }

        // Get current date info
        const now = new Date().toISOString()
        const today = new Date().toISOString().split("T")[0] // "YYYY-MM-DD" format
        const lastCompleted = get().huntoberProgress.lastCompletedDate
          ? new Date(get().huntoberProgress.lastCompletedDate!).toISOString().split("T")[0]
          : null

        // STREAK CALCULATION LOGIC
        let newStreak = get().huntoberProgress.currentStreak
        if (lastCompleted === today) {
          // Already completed today, don't change streak
        } else if (lastCompleted) {
          // Check if last completion was yesterday
          const yesterday = new Date()
          yesterday.setDate(yesterday.getDate() - 1)
          const yesterdayStr = yesterday.toISOString().split("T")[0]
          if (lastCompleted === yesterdayStr) {
            newStreak = get().huntoberProgress.currentStreak + 1 // Continue streak
          } else {
            newStreak = 1 // Reset streak (gap in days)
          }
        } else {
          newStreak = 1 // First completion ever
        }

        // Update longest streak if current is longer
        const longestStreak = Math.max(newStreak, get().huntoberProgress.longestStreak)

        // XP REWARD CALCULATION
        const xpReward = 25 // Base XP per task
        const newTotalXP = get().huntoberProgress.totalXP + xpReward
        const newWeeklyXP = get().huntoberProgress.weeklyXP + xpReward

        // Update state: mark task complete and update progress
        set((state) => ({
          huntoberTasks: state.huntoberTasks.map((t) =>
            t.id === taskId ? { ...t, completed: true, completedAt: now } : t,
          ),
          huntoberProgress: {
            ...state.huntoberProgress,
            currentStreak: newStreak,
            longestStreak,
            lastCompletedDate: today,
            totalTasksCompleted: state.huntoberProgress.totalTasksCompleted + 1,
            totalXP: newTotalXP,
            weeklyXP: newWeeklyXP,
          },
        }))

        // Also add to main XP system (for overall leveling)
        get().addXP(xpReward)
      },

      uncompleteHuntoberTask: (taskId) => {
        set((state) => ({
          huntoberTasks: state.huntoberTasks.map((t) =>
            t.id === taskId ? { ...t, completed: false, completedAt: undefined } : t,
          ),
          huntoberProgress: {
            ...state.huntoberProgress,
            totalTasksCompleted: Math.max(0, state.huntoberProgress.totalTasksCompleted - 1),
            totalXP: Math.max(0, state.huntoberProgress.totalXP - 25),
            weeklyXP: Math.max(0, state.huntoberProgress.weeklyXP - 25),
          },
        }))
      },

      updateHuntoberSettings: (settings) => {
        set((state) => ({
          huntoberSettings: { ...state.huntoberSettings, ...settings },
        }))
      },

      generateWeeklyTasks: () => {
        const currentWeek = Math.floor((new Date().getDate() - 1) / 7) + 1
        const existingTasks = get().huntoberTasks
        const currentWeekTasks = existingTasks.filter((t) => t.weekNumber === currentWeek)

        if (currentWeekTasks.length === 0) {
          const newTasks = generateWeeklyHuntoberTasks(currentWeek)
          set((state) => ({
            huntoberTasks: [...state.huntoberTasks, ...newTasks],
            huntoberProgress: {
              ...state.huntoberProgress,
              weeklyXP: 0, // Reset weekly XP
            },
          }))
        }
      },

      // LinkedIn Polish actions
      completeLinkedInTask: (taskId) => {
        const task = get().linkedinTasks.find((t) => t.id === taskId)
        if (!task || task.completed) return

        const now = new Date().toISOString()
        const today = new Date().toISOString().split("T")[0]
        const progress = get().linkedinProgress
        const lastCompleted = progress.lastCompletedDate
          ? new Date(progress.lastCompletedDate).toISOString().split("T")[0]
          : null

        let newStreak = progress.currentStreak
        if (lastCompleted === today) {
          // Already completed today
        } else if (lastCompleted) {
          const yesterday = new Date()
          yesterday.setDate(yesterday.getDate() - 1)
          const yesterdayStr = yesterday.toISOString().split("T")[0]
          if (lastCompleted === yesterdayStr) {
            newStreak = progress.currentStreak + 1
          } else {
            newStreak = 1
          }
        } else {
          newStreak = 1
        }

        const longestStreak = Math.max(newStreak, progress.longestStreak)
        const xpReward = 25

        set((state) => ({
          linkedinTasks: state.linkedinTasks.map((t) =>
            t.id === taskId ? { ...t, completed: true, completedAt: now } : t,
          ),
          linkedinProgress: {
            currentStreak: newStreak,
            longestStreak,
            lastCompletedDate: today,
            totalTasksCompleted: progress.totalTasksCompleted + 1,
            totalXP: progress.totalXP + xpReward,
            weeklyXP: progress.weeklyXP + xpReward,
          },
        }))

        get().addXP(xpReward)
      },

      uncompleteLinkedInTask: (taskId) => {
        set((state) => ({
          linkedinTasks: state.linkedinTasks.map((t) =>
            t.id === taskId ? { ...t, completed: false, completedAt: undefined } : t,
          ),
          linkedinProgress: {
            ...state.linkedinProgress,
            totalTasksCompleted: Math.max(0, state.linkedinProgress.totalTasksCompleted - 1),
            totalXP: Math.max(0, state.linkedinProgress.totalXP - 25),
            weeklyXP: Math.max(0, state.linkedinProgress.weeklyXP - 25),
          },
        }))
      },

      updateLinkedInSettings: (settings) => {
        set((state) => ({
          linkedinSettings: { ...state.linkedinSettings, ...settings },
        }))
      },

      generateLinkedInTasks: () => {
        const existingTasks = get().linkedinTasks
        if (existingTasks.length === 0) {
          const newTasks = generateLinkedInTasks()
          set((state) => ({
            linkedinTasks: newTasks,
            linkedinProgress: {
              ...state.linkedinProgress,
              weeklyXP: 0,
            },
          }))
        }
      },

      // Portfolio Polish actions
      completePortfolioTask: (taskId) => {
        const task = get().portfolioTasks.find((t) => t.id === taskId)
        if (!task || task.completed) return

        const now = new Date().toISOString()
        const today = new Date().toISOString().split("T")[0]
        const progress = get().portfolioProgress
        const lastCompleted = progress.lastCompletedDate
          ? new Date(progress.lastCompletedDate).toISOString().split("T")[0]
          : null

        let newStreak = progress.currentStreak
        if (lastCompleted === today) {
          // Already completed today
        } else if (lastCompleted) {
          const yesterday = new Date()
          yesterday.setDate(yesterday.getDate() - 1)
          const yesterdayStr = yesterday.toISOString().split("T")[0]
          if (lastCompleted === yesterdayStr) {
            newStreak = progress.currentStreak + 1
          } else {
            newStreak = 1
          }
        } else {
          newStreak = 1
        }

        const longestStreak = Math.max(newStreak, progress.longestStreak)
        const xpReward = 25

        set((state) => ({
          portfolioTasks: state.portfolioTasks.map((t) =>
            t.id === taskId ? { ...t, completed: true, completedAt: now } : t,
          ),
          portfolioProgress: {
            currentStreak: newStreak,
            longestStreak,
            lastCompletedDate: today,
            totalTasksCompleted: progress.totalTasksCompleted + 1,
            totalXP: progress.totalXP + xpReward,
            weeklyXP: progress.weeklyXP + xpReward,
          },
        }))

        get().addXP(xpReward)
      },

      uncompletePortfolioTask: (taskId) => {
        set((state) => ({
          portfolioTasks: state.portfolioTasks.map((t) =>
            t.id === taskId ? { ...t, completed: false, completedAt: undefined } : t,
          ),
          portfolioProgress: {
            ...state.portfolioProgress,
            totalTasksCompleted: Math.max(0, state.portfolioProgress.totalTasksCompleted - 1),
            totalXP: Math.max(0, state.portfolioProgress.totalXP - 25),
            weeklyXP: Math.max(0, state.portfolioProgress.weeklyXP - 25),
          },
        }))
      },

      updatePortfolioSettings: (settings) => {
        set((state) => ({
          portfolioSettings: { ...state.portfolioSettings, ...settings },
        }))
      },

      generatePortfolioTasks: () => {
        const existingTasks = get().portfolioTasks
        if (existingTasks.length === 0) {
          const newTasks = generatePortfolioTasks()
          set((state) => ({
            portfolioTasks: newTasks,
            portfolioProgress: {
              ...state.portfolioProgress,
              weeklyXP: 0,
            },
          }))
        }
      },

      // Resume Polish actions
      completeResumeTask: (taskId) => {
        const task = get().resumeTasks.find((t) => t.id === taskId)
        if (!task || task.completed) return

        const now = new Date().toISOString()
        const today = new Date().toISOString().split("T")[0]
        const progress = get().resumeProgress
        const lastCompleted = progress.lastCompletedDate
          ? new Date(progress.lastCompletedDate).toISOString().split("T")[0]
          : null

        let newStreak = progress.currentStreak
        if (lastCompleted === today) {
          // Already completed today
        } else if (lastCompleted) {
          const yesterday = new Date()
          yesterday.setDate(yesterday.getDate() - 1)
          const yesterdayStr = yesterday.toISOString().split("T")[0]
          if (lastCompleted === yesterdayStr) {
            newStreak = progress.currentStreak + 1
          } else {
            newStreak = 1
          }
        } else {
          newStreak = 1
        }

        const longestStreak = Math.max(newStreak, progress.longestStreak)
        const xpGain = 25

        set((state) => ({
          resumeTasks: state.resumeTasks.map((t) =>
            t.id === taskId ? { ...t, completed: true, completedAt: now } : t,
          ),
          resumeProgress: {
            currentStreak: newStreak,
            longestStreak,
            lastCompletedDate: today,
            totalTasksCompleted: progress.totalTasksCompleted + 1,
            totalXP: progress.totalXP + xpGain,
            weeklyXP: progress.weeklyXP + xpGain,
          },
        }))

        get().addXP(xpGain)
      },

      uncompleteResumeTask: (taskId) => {
        set((state) => ({
          resumeTasks: state.resumeTasks.map((t) =>
            t.id === taskId ? { ...t, completed: false, completedAt: undefined } : t,
          ),
          resumeProgress: {
            ...state.resumeProgress,
            totalTasksCompleted: Math.max(0, state.resumeProgress.totalTasksCompleted - 1),
            totalXP: Math.max(0, state.resumeProgress.totalXP - 25),
            weeklyXP: Math.max(0, state.resumeProgress.weeklyXP - 25),
          },
        }))
      },

      updateResumeSettings: (settings) => {
        set((state) => ({
          resumeSettings: { ...state.resumeSettings, ...settings },
        }))
      },

      generateResumeTasks: () => {
        const existingTasks = get().resumeTasks
        if (existingTasks.length === 0) {
          const newTasks = generateResumeTasks()
          set((state) => ({
            resumeTasks: newTasks,
            resumeProgress: {
              ...state.resumeProgress,
              weeklyXP: 0,
            },
          }))
        }
      },

      // Cover Letter Polish actions
      completeCoverLetterTask: (taskId) => {
        const task = get().coverLetterTasks.find((t) => t.id === taskId)
        if (!task || task.completed) return

        const now = new Date().toISOString()
        const today = new Date().toISOString().split("T")[0]
        const progress = get().coverLetterProgress
        const lastCompleted = progress.lastCompletedDate
          ? new Date(progress.lastCompletedDate).toISOString().split("T")[0]
          : null

        let newStreak = progress.currentStreak
        if (lastCompleted === today) {
          // Already completed today
        } else if (lastCompleted) {
          const yesterday = new Date()
          yesterday.setDate(yesterday.getDate() - 1)
          const yesterdayStr = yesterday.toISOString().split("T")[0]
          if (lastCompleted === yesterdayStr) {
            newStreak = progress.currentStreak + 1
          } else {
            newStreak = 1
          }
        } else {
          newStreak = 1
        }

        const longestStreak = Math.max(newStreak, progress.longestStreak)
        const xpGain = 25

        set((state) => ({
          coverLetterTasks: state.coverLetterTasks.map((t) =>
            t.id === taskId ? { ...t, completed: true, completedAt: now } : t,
          ),
          coverLetterProgress: {
            currentStreak: newStreak,
            longestStreak,
            lastCompletedDate: today,
            totalTasksCompleted: progress.totalTasksCompleted + 1,
            totalXP: progress.totalXP + xpGain,
            weeklyXP: progress.weeklyXP + xpGain,
          },
        }))

        get().addXP(xpGain)
      },

      uncompleteCoverLetterTask: (taskId) => {
        set((state) => ({
          coverLetterTasks: state.coverLetterTasks.map((t) =>
            t.id === taskId ? { ...t, completed: false, completedAt: undefined } : t,
          ),
          coverLetterProgress: {
            ...state.coverLetterProgress,
            totalTasksCompleted: Math.max(0, state.coverLetterProgress.totalTasksCompleted - 1),
            totalXP: Math.max(0, state.coverLetterProgress.totalXP - 25),
            weeklyXP: Math.max(0, state.coverLetterProgress.weeklyXP - 25),
          },
        }))
      },

      updateCoverLetterSettings: (settings) => {
        set((state) => ({
          coverLetterSettings: { ...state.coverLetterSettings, ...settings },
        }))
      },

      generateCoverLetterTasks: () => {
        const existingTasks = get().coverLetterTasks
        if (existingTasks.length === 0) {
          const newTasks = generateCoverLetterTasks()
          set((state) => ({
            coverLetterTasks: newTasks,
            coverLetterProgress: {
              ...state.coverLetterProgress,
              weeklyXP: 0,
            },
          }))
        }
      },

      // Github Polish actions
      completeGithubTask: (taskId) => {
        const task = get().githubTasks.find((t) => t.id === taskId)
        if (!task || task.completed) return

        const now = new Date().toISOString()
        const today = new Date().toISOString().split("T")[0]
        const progress = get().githubProgress
        const lastCompleted = progress.lastCompletedDate
          ? new Date(progress.lastCompletedDate).toISOString().split("T")[0]
          : null

        let newStreak = progress.currentStreak
        if (lastCompleted === today) {
          // Already completed today
        } else if (lastCompleted) {
          const yesterday = new Date()
          yesterday.setDate(yesterday.getDate() - 1)
          const yesterdayStr = yesterday.toISOString().split("T")[0]
          if (lastCompleted === yesterdayStr) {
            newStreak = progress.currentStreak + 1
          } else {
            newStreak = 1
          }
        } else {
          newStreak = 1
        }

        const longestStreak = Math.max(newStreak, progress.longestStreak)
        const xpGain = 25

        set((state) => ({
          githubTasks: state.githubTasks.map((t) =>
            t.id === taskId ? { ...t, completed: true, completedAt: now } : t,
          ),
          githubProgress: {
            currentStreak: newStreak,
            longestStreak,
            lastCompletedDate: today,
            totalTasksCompleted: progress.totalTasksCompleted + 1,
            totalXP: progress.totalXP + xpGain,
            weeklyXP: progress.weeklyXP + xpGain,
          },
        }))

        get().addXP(xpGain)
      },

      uncompleteGithubTask: (taskId) => {
        set((state) => ({
          githubTasks: state.githubTasks.map((t) =>
            t.id === taskId ? { ...t, completed: false, completedAt: undefined } : t,
          ),
          githubProgress: {
            ...state.githubProgress,
            totalTasksCompleted: Math.max(0, state.githubProgress.totalTasksCompleted - 1),
            totalXP: Math.max(0, state.githubProgress.totalXP - 25),
            weeklyXP: Math.max(0, state.githubProgress.weeklyXP - 25),
          },
        }))
      },

      updateGithubSettings: (settings) => {
        set((state) => ({
          githubSettings: { ...state.githubSettings, ...settings },
        }))
      },

      generateGithubTasks: () => {
        const existingTasks = get().githubTasks
        if (existingTasks.length === 0) {
          const newTasks = generateGithubTasks()
          set((state) => ({
            githubTasks: newTasks,
            githubProgress: {
              ...state.githubProgress,
              weeklyXP: 0,
            },
          }))
        }
      },
    }
  },
  /**
   * PERSIST MIDDLEWARE CONFIGURATION
   * 
   * This configures how Zustand saves/loads state from localStorage.
   * 
   * Custom storage implementation:
   * - Uses user-specific keys so each user has their own data
   * - Format: "netquests-storage-{userId}" or "netquests-storage" if no user
   * - Automatically serializes/deserializes JSON
   * 
   * How it works:
   * 1. Every state change → Zustand calls setItem() → saves to localStorage
   * 2. On page load → Zustand calls getItem() → loads from localStorage
   * 3. State is restored → app continues where user left off
   */
  {
    name: "netquests-storage", // Base key name
    // Custom storage that uses user-specific keys
    storage: {
        getItem: (name) => {
          // Server-side rendering check (localStorage only exists in browser)
          if (typeof window === "undefined") return null
          // Get user ID from localStorage
          const userId = localStorage.getItem("netquests-user-id")
          // Create user-specific key
          const key = userId ? `${name}-${userId}` : name
          // Get and parse stored value
          const value = localStorage.getItem(key)
          return value ? JSON.parse(value) : null
        },
        setItem: (name, value) => {
          if (typeof window === "undefined") return
          const userId = localStorage.getItem("netquests-user-id")
          const key = userId ? `${name}-${userId}` : name
          // Save state as JSON string
          localStorage.setItem(key, JSON.stringify(value))
        },
        removeItem: (name) => {
          if (typeof window === "undefined") return
          const userId = localStorage.getItem("netquests-user-id")
          const key = userId ? `${name}-${userId}` : name
          localStorage.removeItem(key)
        },
      },
    },
  ),
)

/**
 * HELPER FUNCTIONS FOR USER STORAGE
 * 
 * These are exported so components can manage user-specific storage.
 * Used when user logs in/out to switch between user data.
 */

// Helper to set user ID when user logs in
export function setUserIdForStorage(userId: string) {
  if (typeof window !== "undefined") {
    localStorage.setItem("netquests-user-id", userId)
  }
}

// Helper to clear user data on logout
export function clearUserStorage() {
  if (typeof window !== "undefined") {
    const userId = localStorage.getItem("netquests-user-id")
    if (userId) {
      // Clear all user-specific storage
      const keys = Object.keys(localStorage)
      keys.forEach((key) => {
        if (key.includes(`netquests-storage-${userId}`)) {
          localStorage.removeItem(key)
        }
      })
      localStorage.removeItem("netquests-user-id")
    }
  }
}
