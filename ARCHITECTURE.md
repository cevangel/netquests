# NetQuests Architecture & Pseudo Code

## 🚀 How to Run the App

### Step 1: Install Dependencies
```bash
# If you don't have pnpm installed, install it first:
npm install -g pnpm

# Then install project dependencies:
pnpm install
```

### Step 2: Run Development Server
```bash
pnpm dev
```

### Step 3: Open in Browser
Navigate to: **http://localhost:3000**

The app will automatically redirect to `/dashboard` on first load.

---

## 📐 Application Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────────────────┐
│                    Browser (Client)                     │
│  ┌──────────────────────────────────────────────────┐   │
│  │         Next.js App Router (React)              │   │
│  │  ┌──────────────┐  ┌──────────────┐             │   │
│  │  │   Pages      │  │  Components  │             │   │
│  │  │  (Routes)    │  │  (UI/Logic)  │             │   │
│  │  └──────┬───────┘  └──────┬───────┘             │   │
│  │         │                  │                      │   │
│  │         └────────┬─────────┘                      │   │
│  │                  │                                │   │
│  │         ┌────────▼────────┐                      │   │
│  │         │  Zustand Store  │                      │   │
│  │         │  (State Mgmt)   │                      │   │
│  │         └────────┬────────┘                      │   │
│  │                  │                                │   │
│  │         ┌────────▼────────┐                      │   │
│  │         │  localStorage  │                      │   │
│  │         │  (Persistence)  │                      │   │
│  │         └─────────────────┘                      │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

---

## 🏗️ Component Structure

### 1. **State Management Layer** (`lib/store.tsx`)

**Pseudo Code:**
```typescript
// Centralized state store using Zustand
Store {
  // Data State
  connections: Connection[]
  weeklyProgress: WeeklyProgress
  quests: Quest[]
  huntoberTasks: HuntToberTask[]
  linkedinTasks: LinkedInPolishTask[]
  portfolioTasks: PortfolioPolishTask[]
  
  // Settings State
  theme: "light" | "dark"
  muted: boolean
  huntoberSettings: HuntToberSettings
  linkedinSettings: PolishModuleSettings
  portfolioSettings: PolishModuleSettings
  
  // Progress State
  huntoberProgress: HuntToberProgress
  linkedinProgress: PolishModuleProgress
  portfolioProgress: PolishModuleProgress
  
  // Actions (Functions that modify state)
  addConnection(connectionData)
  completeHuntoberTask(taskId)
  completeLinkedInTask(taskId)
  completePortfolioTask(taskId)
  addXP(amount)
  toggleTheme()
  // ... more actions
}

// Persistence: Automatically saves to localStorage
// When store changes → Save to localStorage
// On app load → Load from localStorage
```

**How it works:**
1. Zustand creates a reactive store
2. Components subscribe to store changes
3. Actions update store → triggers re-render
4. Zustand middleware persists to localStorage
5. On page reload, state is restored from localStorage

---

### 2. **Page Components** (`app/*/page.tsx`)

**Pseudo Code for a Polish Module Page:**
```typescript
Page Component {
  // 1. Get state from store
  state = useStore()
  
  // 2. Local UI state
  settingsDialogOpen = useState(false)
  
  // 3. Side effects
  useEffect(() => {
    generateTasksIfNeeded()
  })
  
  // 4. Event handlers
  handleTaskToggle(taskId, completed) {
    if (completed) {
      completeTask(taskId)
      celebrate(sound, visual, muted)
    } else {
      uncompleteTask(taskId)
    }
  }
  
  // 5. Computed values
  completionPercentage = (completedTasks / totalTasks) * 100
  timeEstimate = adhdMultiplier ? time * 1.5 : time
  
  // 6. Render
  return (
    <AppShell>
      <Header />
      <StatsCards />
      <TaskList>
        {tasks.map(task => (
          <TaskItem 
            task={task}
            onToggle={handleTaskToggle}
            tips={task.tips}
          />
        ))}
      </TaskList>
    </AppShell>
  )
}
```

**Flow:**
1. Component mounts → Reads from store
2. User interacts → Calls action function
3. Action updates store → Component re-renders
4. Visual feedback (sound/confetti) triggers
5. State persists to localStorage

---

### 3. **Celebration System** (`lib/utils/celebration.ts`)

**Pseudo Code:**
```typescript
// Sound Effects
playSoundEffect(type, muted) {
  if (muted || type === "none") return
  
  switch (type) {
    case "default":
      playTone(523.25) // C5
      playTone(659.25) // E5
      break
    case "chime":
      playTone(523.25)
      playTone(659.25)
      playTone(783.99) // G5
      break
    // ... more types
  }
}

// Visual Effects
triggerVisualEffect(type) {
  if (type === "none") return
  
  switch (type) {
    case "confetti":
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      })
      // Multiple bursts for effect
      setTimeout(() => confetti(...), 250)
      break
    case "stars":
      for (i = 0; i < 5; i++) {
        setTimeout(() => confetti(...), i * 100)
      }
      break
    // ... more types
  }
}

// Combined celebration
celebrate(soundType, visualType, muted) {
  playSoundEffect(soundType, muted)
  triggerVisualEffect(visualType)
}
```

**How it works:**
1. Task completion triggers `celebrate()`
2. Sound effect plays via Web Audio API
3. Visual effect triggers via canvas-confetti
4. Both respect user settings (muted, effect type)

---

### 4. **Task Completion Flow**

**Pseudo Code:**
```typescript
completeTask(taskId) {
  // 1. Find task
  task = findTaskById(taskId)
  if (task.completed) return
  
  // 2. Calculate streak
  today = getToday()
  lastCompleted = progress.lastCompletedDate
  
  if (lastCompleted === today) {
    // Already completed today
    newStreak = currentStreak
  } else if (lastCompleted === yesterday) {
    // Consecutive day
    newStreak = currentStreak + 1
  } else {
    // Streak broken
    newStreak = 1
  }
  
  longestStreak = max(newStreak, longestStreak)
  
  // 3. Award XP
  xpReward = 25
  newTotalXP = totalXP + xpReward
  newWeeklyXP = weeklyXP + xpReward
  
  // 4. Update state
  updateStore({
    tasks: markTaskCompleted(taskId),
    progress: {
      currentStreak: newStreak,
      longestStreak: longestStreak,
      totalXP: newTotalXP,
      weeklyXP: newWeeklyXP,
      lastCompletedDate: today
    }
  })
  
  // 5. Add to main XP system
  addXP(xpReward)
  
  // 6. Trigger celebration (called from page component)
  celebrate(settings.soundEffect, settings.visualEffect, muted)
}
```

---

### 5. **Data Flow Diagram**

```
User Action (Click checkbox)
    ↓
Page Component Handler
    ↓
Store Action Function
    ↓
Update Store State
    ↓
┌─────────────────┬─────────────────┐
│                 │                 │
Component Re-render    Persist to localStorage
│                 │                 │
│                 │                 │
UI Updates        Data Saved
    │                 │
    └────────┬────────┘
             │
    Celebration Triggers
             │
    ┌────────┴────────┐
    │                 │
Sound Effect    Visual Effect
```

---

### 6. **Module Structure**

Each module (HuntTober, LinkedIn, Portfolio) follows this pattern:

```
Module {
  // State
  tasks: Task[]
  settings: Settings
  progress: Progress
  
  // Actions
  completeTask(id)
  uncompleteTask(id)
  updateSettings(settings)
  generateTasks()
  
  // Features
  - Task list with checkboxes
  - Tips dialog for each task
  - Progress tracking
  - Streak calculation
  - XP rewards
  - Celebration effects
  - ADHD time multiplier
}
```

---

### 7. **Tips System**

**Pseudo Code:**
```typescript
// Task Definition
Task {
  id: string
  title: string
  description: string
  timeEstimate: number
  tips: string[]  // Array of tip strings
}

// Tips Dialog Component
TipsDialog {
  props: { tips: string[], taskTitle: string }
  
  render() {
    return (
      <Dialog>
        <Trigger>
          <LightbulbIcon />
        </Trigger>
        <Content>
          <Title>Tips for: {taskTitle}</Title>
          {tips.map((tip, index) => (
            <TipItem number={index + 1} text={tip} />
          ))}
        </Content>
      </Dialog>
    )
  }
}

// Usage in Task List
TaskItem {
  render() {
    return (
      <div>
        <Checkbox />
        <Title>{task.title}</Title>
        {task.tips && <TipsDialog tips={task.tips} />}
        <TimeEstimate />
      </div>
    )
  }
}
```

---

### 8. **XP & Leveling System**

**Pseudo Code:**
```typescript
// Level calculation
levelFromXP(xp) {
  return floor(sqrt(xp / 100)) + 1
}

// XP for next level
xpForNextLevel(currentXP) {
  currentLevel = levelFromXP(currentXP)
  nextLevelXP = (currentLevel ** 2) * 100
  return nextLevelXP
}

// Add XP with multiplier
addXP(amount) {
  multiplier = getMultiplier(streakWeeks)
  xpToAdd = floor(amount * multiplier)
  newXP = currentXP + xpToAdd
  newLevel = levelFromXP(newXP)
  
  updateStore({
    weeklyProgress: {
      xp: newXP,
      level: newLevel,
      multiplier: multiplier
    }
  })
}

// Streak multiplier
getMultiplier(streakWeeks) {
  if (streakWeeks >= 4) return 2.0
  if (streakWeeks >= 2) return 1.5
  return 1.0
}
```

---

### 9. **Persistence System**

**Pseudo Code:**
```typescript
// Zustand persist middleware
createStore(
  persist(
    (set, get) => ({
      // State and actions
    }),
    {
      name: "netquests-storage",  // localStorage key
    }
  )
)

// How it works:
// 1. Every state change → Serialize to JSON
// 2. Save to localStorage under key "netquests-storage"
// 3. On page load → Deserialize from localStorage
// 4. Restore state → App continues where user left off
```

---

## 🔄 Complete User Flow Example

**Scenario: User completes a HuntTober task**

```
1. User clicks checkbox on "Update LinkedIn profile" task
   ↓
2. handleTaskToggle("task-123", true) called
   ↓
3. completeHuntoberTask("task-123") called
   ↓
4. Store action:
   - Find task
   - Calculate streak (check if yesterday was completed)
   - Award 25 XP
   - Update task.completed = true
   - Update progress (streak, XP, etc.)
   - Call addXP(25) for main system
   ↓
5. State update triggers:
   - Component re-render (checkbox shows checked)
   - Progress bar updates
   - XP counter updates
   - Streak counter updates
   ↓
6. celebrate() called:
   - playSoundEffect("default", false)
   - triggerVisualEffect("confetti")
   ↓
7. Zustand persist middleware:
   - Serialize entire state
   - Save to localStorage
   ↓
8. User sees:
   - ✅ Task marked complete
   - 🎉 Confetti animation
   - 🔊 Success sound
   - 📊 Updated stats
```

---

## 📦 Key Technologies

1. **Next.js 15 (App Router)**
   - File-based routing
   - Server/Client components
   - Automatic code splitting

2. **Zustand**
   - Lightweight state management
   - No boilerplate
   - Built-in persistence

3. **TypeScript**
   - Type safety
   - Better IDE support
   - Self-documenting code

4. **Tailwind CSS**
   - Utility-first styling
   - Responsive design
   - Dark mode support

5. **Radix UI**
   - Accessible components
   - Unstyled primitives
   - Customizable

6. **Canvas Confetti**
   - Visual celebrations
   - Customizable effects

---

## 🎯 Design Patterns Used

1. **Single Source of Truth**: Zustand store
2. **Unidirectional Data Flow**: Actions → Store → UI
3. **Component Composition**: Reusable UI components
4. **Separation of Concerns**: Logic in store, UI in components
5. **Persistence Pattern**: Middleware handles save/load
6. **Observer Pattern**: Components subscribe to store changes

---

This architecture ensures:
- ✅ Predictable state management
- ✅ Easy to add new modules
- ✅ Persistent user data
- ✅ Smooth user experience
- ✅ Maintainable codebase


