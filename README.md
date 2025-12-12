# NetQuests

A gamified networking and relationship management application built with Next.js. Track your professional connections, manage follow-ups, complete quests, and level up your networking game!

## 🎯 Overview

NetQuests helps you build and maintain your professional network through gamification. Track connections you make at events, manage follow-ups, complete weekly challenges, and earn XP as you grow your network.
What do you do with XP? I'm... trying to figure that out...

## ✨ Features

### Connection Management
- **Track Connections**: Store contact information, company details, position, and where you met
- **Interaction History**: Log first touches, follow-ups, coffee chats, and referrals
- **Status Tracking**: Monitor connection status from "discovered" to "closed"
- **Follow-up Reminders**: Automatic scheduling based on smart cadence (1, 3, 7, 14, 30 days)
- **Search & Filter**: Quickly find connections by name, company, position, or status

### Gamification
- **XP System**: Earn experience points for networking activities
- **Leveling Up**: Progress through levels as you build your network
- **Weekly Quests**: Complete challenges to earn bonus XP
- **Networking Bingo**: Fill your bingo card by completing various networking activities
- **Streak Multipliers**: Maintain weekly streaks to earn bonus XP multipliers

### Progress Tracking
- **Weekly Goals**: Set and track targets for connections, chats, and follow-ups
- **Dashboard Overview**: Visual progress indicators and statistics
- **Upcoming Follow-ups**: Never miss a follow-up with scheduled reminders
- **Activity History**: View recent connections and interactions

### Job Hunting Modules
- **HuntTober**: Weekly job hunting challenges (5 tasks, Monday-Friday) with tips
- **LinkedIn & Social Media Polish**: 7 tasks to optimize your professional presence
- **Portfolio Website Polish**: 8 tasks to perfect your portfolio site
- **Tips System**: Helpful tips for each task to guide completion
- **ADHD-Friendly**: Optional 1.5x time multiplier for realistic planning
- **Celebration Effects**: Customizable sound effects and visual celebrations on task completion

### Data Management
- **Export Options**: Download your data as JSON (full backup) or CSV (spreadsheet-friendly)
- **Privacy First**: All data stored locally in your browser - never leaves your device
- **Data Reset**: Option to reset all data and start fresh

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- pnpm (or npm/yarn)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd netquests
```

2. Install dependencies:
```bash
# If you don't have pnpm, install it first:
npm install -g pnpm

# Then install project dependencies:
pnpm install
```

3. Set up environment variables:
```bash
# Create .env.local file
echo "AUTH_SECRET=$(openssl rand -base64 32)" > .env.local

# Or manually create .env.local with:
# AUTH_SECRET=your-random-secret-key-here
```

4. Run the development server:
```bash
pnpm dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

6. **First time?** You'll be redirected to `/login`:
   - Enter any email and password (minimum 6 characters)
   - Your account will be automatically created
   - You'll be redirected to your personalized dashboard

**Note**: See `SETUP.md` for detailed authentication setup instructions.

### Build for Production

```bash
pnpm build
pnpm start
```

## 🛠️ Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **UI Library**: React 19
- **Styling**: Tailwind CSS
- **State Management**: Zustand with persistence
- **UI Components**: Radix UI primitives
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **Form Validation**: React Hook Form + Zod

## 📁 Project Structure

```
netquests/
├── app/                    # Next.js app router pages
│   ├── dashboard/         # Main dashboard page
│   ├── connections/       # Connection management page
│   ├── quests/           # Quests and bingo page
│   ├── huntober/         # HuntTober job hunting module
│   ├── linkedin-polish/  # LinkedIn & Social Media Polish
│   ├── portfolio-polish/ # Portfolio Website Polish
│   └── export/           # Data export page
├── components/           # React components
│   ├── ui/              # Reusable UI components
│   ├── tips-dialog.tsx  # Tips dialog component
│   └── ...              # Feature-specific components
├── lib/                 # Core logic and utilities
│   ├── store.tsx        # Zustand state management
│   ├── types.ts         # TypeScript type definitions
│   └── utils/           # Utility functions
│       ├── celebration.ts # Sound & visual effects
│       ├── gamification.ts # XP & leveling
│       └── date-helpers.ts # Date utilities
└── hooks/               # Custom React hooks
```

## 🎮 How It Works

### Connection Status Flow

1. **Discovered** - You've identified someone to connect with
2. **First Touch** - Initial contact made
3. **Chatted** - Had a conversation (coffee chat, etc.)
4. **Follow Up** - Ongoing relationship maintenance
5. **Referred** - Received or gave a referral
6. **Closed** - Relationship goal achieved

### XP System

- **Add Connection**: +10 XP
- **Coffee Chat**: +15 XP
- **Follow-up**: +5 XP
- **Complete Quest**: Variable XP (quest-specific)

### Streak Multipliers

- **1 week streak**: 1.0x multiplier
- **2+ weeks streak**: 1.5x multiplier
- **4+ weeks streak**: 2.0x multiplier

### Level Calculation

Levels are calculated using a square root formula: `Level = floor(√(XP/100)) + 1`

## 🔒 Privacy & Data

- All data is stored locally in your browser using `localStorage`
- No data is sent to any external servers
- Export your data anytime as JSON or CSV
- Your networking information remains completely private

## 📝 License

This project is private and proprietary.

## 🤝 Contributing

This is a personal project, but suggestions and feedback are welcome!

---

**Built with ❤️ for better networking**

