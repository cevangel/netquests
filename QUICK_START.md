# Quick Start Guide

## 🚀 Running the App

### Prerequisites
- Node.js 18 or higher
- pnpm (or npm/yarn)

### Steps

1. **Install pnpm** (if you don't have it):
   ```bash
   npm install -g pnpm
   ```

2. **Install dependencies**:
   ```bash
   pnpm install
   ```

3. **Start the development server**:
   ```bash
   pnpm dev
   ```

4. **Open your browser**:
   - Navigate to: http://localhost:3000
   - The app will automatically redirect to `/dashboard`

## 🧪 Testing the App

### Test HuntTober Module
1. Click "HuntTober" in the navigation
2. Click the lightbulb icon next to any task to see tips
3. Check off a task to see:
   - ✅ Task marked complete
   - 🎉 Confetti animation (if enabled)
   - 🔊 Success sound (if not muted)
   - 📊 Updated XP and streak

### Test LinkedIn Polish Module
1. Click "LinkedIn Polish" in the navigation
2. View the 7 tasks available
3. Click tips button to see helpful guidance
4. Complete tasks to earn XP

### Test Portfolio Polish Module
1. Click "Portfolio Polish" in the navigation
2. View the 8 tasks available
3. Use tips to guide your portfolio improvements
4. Track your progress

### Test Settings
1. Click "Settings" button on any module page
2. Toggle "ADHD Time Multiplier" to see time estimates change
3. Change sound effects and visual effects
4. Settings persist across sessions

## 📱 Available Routes

- `/dashboard` - Main dashboard with overview
- `/connections` - Manage your network connections
- `/quests` - Quests and bingo challenges
- `/huntober` - Job hunting weekly challenges
- `/linkedin-polish` - LinkedIn & social media optimization
- `/portfolio-polish` - Portfolio website improvements
- `/export` - Export your data

## 🐛 Troubleshooting

### Port already in use
If port 3000 is busy, Next.js will automatically use the next available port (3001, 3002, etc.). Check the terminal output for the actual URL.

### Dependencies not installing
Try:
```bash
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### Build errors
Make sure you have the latest dependencies:
```bash
pnpm install --force
```

## 📚 Learn More

- See `ARCHITECTURE.md` for detailed architecture and pseudo code
- See `README.md` for full feature documentation


