"use client"

import { AppShell } from "@/components/ui/app-shell"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { useNetQuestsStore } from "@/lib/store"
import { Target, Award, CheckCircle2, Circle, Sparkles, Linkedin, Globe, ArrowRight, FileText, Mail, Github } from "lucide-react"
import { cn } from "@/lib/utils"
import Link from "next/link"

export default function QuestsPage() {
  const {
    quests,
    bingoTiles,
    completeQuest,
    toggleBingoTile,
    weeklyProgress,
    huntoberTasks,
    huntoberProgress,
    linkedinTasks,
    linkedinProgress,
    portfolioTasks,
    portfolioProgress,
    resumeTasks,
    resumeProgress,
    coverLetterTasks,
    coverLetterProgress,
    githubTasks,
    githubProgress,
  } = useNetQuestsStore()

  const activeQuests = quests.filter((q) => !q.completed)
  const completedQuests = quests.filter((q) => q.completed)
  const completedBingoCount = bingoTiles.filter((t) => t.done).length
  const bingoProgress = (completedBingoCount / bingoTiles.length) * 100

  // Check for bingo (3x3 grid)
  const hasBingo = () => {
    const grid = [
      [bingoTiles[0]?.done, bingoTiles[1]?.done, bingoTiles[2]?.done],
      [bingoTiles[3]?.done, bingoTiles[4]?.done, bingoTiles[5]?.done],
      [bingoTiles[6]?.done, bingoTiles[7]?.done, bingoTiles[8]?.done],
    ]

    // Check rows
    for (let i = 0; i < 3; i++) {
      if (grid[i][0] && grid[i][1] && grid[i][2]) return true
    }

    // Check columns
    for (let i = 0; i < 3; i++) {
      if (grid[0][i] && grid[1][i] && grid[2][i]) return true
    }

    // Check diagonals
    if (grid[0][0] && grid[1][1] && grid[2][2]) return true
    if (grid[0][2] && grid[1][1] && grid[2][0]) return true

    return false
  }

  const isBingo = hasBingo()

  return (
    <AppShell>
      <div className="container mx-auto p-4 md:p-6 lg:p-8 space-y-6 pb-20 md:pb-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold text-balance">Quests & Challenges</h1>
          <p className="text-muted-foreground text-pretty">Complete quests and fill your bingo card to earn bonus XP</p>
        </div>

        {/* Module Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          {/* HuntTober Module */}
          <Link href="/huntober">
            <Card className="h-full transition-all hover:shadow-lg hover:scale-[1.02] cursor-pointer">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-primary" />
                    HuntTober
                  </CardTitle>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </div>
                <CardDescription>Daily job hunting challenges - 5 tasks a week</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Tasks Completed</span>
                    <span className="font-semibold">
                      {huntoberTasks.filter((t) => t.completed).length} / {huntoberTasks.length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Current Streak</span>
                    <span className="font-semibold flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      {huntoberProgress.currentStreak} days
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Total XP</span>
                    <span className="font-semibold">{huntoberProgress.totalXP} XP</span>
                  </div>
                  {huntoberTasks.length > 0 && (
                    <Progress
                      value={(huntoberTasks.filter((t) => t.completed).length / huntoberTasks.length) * 100}
                      className="mt-2"
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* LinkedIn Polish Module */}
          <Link href="/linkedin-polish">
            <Card className="h-full transition-all hover:shadow-lg hover:scale-[1.02] cursor-pointer">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Linkedin className="h-5 w-5 text-primary" />
                    LinkedIn/AngelList Polish
                  </CardTitle>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </div>
                <CardDescription>Polish your LinkedIn and AngelList profiles</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Tasks Completed</span>
                    <span className="font-semibold">
                      {linkedinTasks.filter((t) => t.completed).length} / {linkedinTasks.length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Current Streak</span>
                    <span className="font-semibold flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      {linkedinProgress.currentStreak} days
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Total XP</span>
                    <span className="font-semibold">{linkedinProgress.totalXP} XP</span>
                  </div>
                  {linkedinTasks.length > 0 && (
                    <Progress
                      value={(linkedinTasks.filter((t) => t.completed).length / linkedinTasks.length) * 100}
                      className="mt-2"
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* Portfolio Polish Module */}
          <Link href="/portfolio-polish">
            <Card className="h-full transition-all hover:shadow-lg hover:scale-[1.02] cursor-pointer">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5 text-primary" />
                    Portfolio Polish
                  </CardTitle>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </div>
                <CardDescription>Enhance your portfolio website and projects</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Tasks Completed</span>
                    <span className="font-semibold">
                      {portfolioTasks.filter((t) => t.completed).length} / {portfolioTasks.length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Current Streak</span>
                    <span className="font-semibold flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      {portfolioProgress.currentStreak} days
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Total XP</span>
                    <span className="font-semibold">{portfolioProgress.totalXP} XP</span>
                  </div>
                  {portfolioTasks.length > 0 && (
                    <Progress
                      value={(portfolioTasks.filter((t) => t.completed).length / portfolioTasks.length) * 100}
                      className="mt-2"
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* Resume Polish Module */}
          <Link href="/resume-polish">
            <Card className="h-full transition-all hover:shadow-lg hover:scale-[1.02] cursor-pointer">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    Resume Polish
                  </CardTitle>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </div>
                <CardDescription>Polish your resume for job applications</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Tasks Completed</span>
                    <span className="font-semibold">
                      {resumeTasks.filter((t) => t.completed).length} / {resumeTasks.length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Current Streak</span>
                    <span className="font-semibold flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      {resumeProgress.currentStreak} days
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Total XP</span>
                    <span className="font-semibold">{resumeProgress.totalXP} XP</span>
                  </div>
                  {resumeTasks.length > 0 && (
                    <Progress
                      value={(resumeTasks.filter((t) => t.completed).length / resumeTasks.length) * 100}
                      className="mt-2"
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* Cover Letter Polish Module */}
          <Link href="/cover-letter-polish">
            <Card className="h-full transition-all hover:shadow-lg hover:scale-[1.02] cursor-pointer">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="h-5 w-5 text-primary" />
                    Cover Letter Polish
                  </CardTitle>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </div>
                <CardDescription>Craft compelling cover letters</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Tasks Completed</span>
                    <span className="font-semibold">
                      {coverLetterTasks.filter((t) => t.completed).length} / {coverLetterTasks.length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Current Streak</span>
                    <span className="font-semibold flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      {coverLetterProgress.currentStreak} days
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Total XP</span>
                    <span className="font-semibold">{coverLetterProgress.totalXP} XP</span>
                  </div>
                  {coverLetterTasks.length > 0 && (
                    <Progress
                      value={(coverLetterTasks.filter((t) => t.completed).length / coverLetterTasks.length) * 100}
                      className="mt-2"
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* Github Polish Module */}
          <Link href="/github-polish">
            <Card className="h-full transition-all hover:shadow-lg hover:scale-[1.02] cursor-pointer">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Github className="h-5 w-5 text-primary" />
                    Github Polish
                  </CardTitle>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </div>
                <CardDescription>Showcase your code and projects</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Tasks Completed</span>
                    <span className="font-semibold">
                      {githubTasks.filter((t) => t.completed).length} / {githubTasks.length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Current Streak</span>
                    <span className="font-semibold flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      {githubProgress.currentStreak} days
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Total XP</span>
                    <span className="font-semibold">{githubProgress.totalXP} XP</span>
                  </div>
                  {githubTasks.length > 0 && (
                    <Progress
                      value={(githubTasks.filter((t) => t.completed).length / githubTasks.length) * 100}
                      className="mt-2"
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Stats Overview */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Quests</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeQuests.length}</div>
              <p className="text-xs text-muted-foreground">{completedQuests.length} completed</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Bingo Progress</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {completedBingoCount} / {bingoTiles.length}
              </div>
              <Progress value={bingoProgress} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current Level</CardTitle>
              <Sparkles className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Level {weeklyProgress.level}</div>
              <p className="text-xs text-muted-foreground">{weeklyProgress.xp} XP earned</p>
            </CardContent>
          </Card>
        </div>

        {/* Bingo Board */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Networking Bingo
                </CardTitle>
                <CardDescription>Complete a row, column, or diagonal to win!</CardDescription>
              </div>
              {isBingo && (
                <Badge variant="default" className="bg-accent text-accent-foreground">
                  <Sparkles className="h-3 w-3 mr-1" />
                  BINGO!
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3 md:gap-4">
              {bingoTiles.map((tile) => (
                <button
                  key={tile.id}
                  onClick={() => toggleBingoTile(tile.id)}
                  className={cn(
                    "relative aspect-square rounded-lg border-2 p-3 md:p-4 transition-all hover:scale-105",
                    "flex items-center justify-center text-center text-sm md:text-base font-medium",
                    tile.done
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-card hover:border-primary/50",
                  )}
                >
                  {tile.done && <CheckCircle2 className="absolute top-2 right-2 h-4 w-4 md:h-5 md:w-5 text-primary" />}
                  <span className={cn("text-balance", tile.done && "pr-6")}>{tile.label}</span>
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-4 text-center">
              Click tiles to mark them as complete. Get 3 in a row to achieve BINGO!
            </p>
          </CardContent>
        </Card>

        {/* Active Quests */}
        {activeQuests.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Active Quests
              </CardTitle>
              <CardDescription>Complete these challenges to earn bonus XP</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {activeQuests.map((quest) => (
                  <div
                    key={quest.id}
                    className="flex items-center justify-between gap-4 p-4 rounded-lg border border-border bg-muted/50 hover:bg-muted transition-colors"
                  >
                    <div className="flex items-start gap-3 flex-1">
                      <Circle className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" />
                      <div className="space-y-1 flex-1">
                        <p className="font-medium leading-none">{quest.title}</p>
                        {quest.dueISO && (
                          <p className="text-xs text-muted-foreground">
                            Due: {new Date(quest.dueISO).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="bg-accent text-accent-foreground shrink-0">
                        +{quest.rewardXP} XP
                      </Badge>
                      <Button size="sm" onClick={() => completeQuest(quest.id)}>
                        Complete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Completed Quests */}
        {completedQuests.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-primary" />
                Completed Quests
              </CardTitle>
              <CardDescription>Your networking achievements</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {completedQuests.map((quest) => (
                  <div
                    key={quest.id}
                    className="flex items-center justify-between gap-4 p-4 rounded-lg border border-border bg-card opacity-75"
                  >
                    <div className="flex items-start gap-3 flex-1">
                      <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                      <div className="space-y-1 flex-1">
                        <p className="font-medium leading-none line-through">{quest.title}</p>
                      </div>
                    </div>
                    <Badge variant="secondary" className="shrink-0">
                      +{quest.rewardXP} XP
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Empty State */}
        {activeQuests.length === 0 && completedQuests.length === 0 && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16 px-4 text-center">
              <div className="rounded-full bg-muted p-6 mb-4">
                <Target className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No Quests Available</h3>
              <p className="text-muted-foreground max-w-md">
                Check back later for new networking challenges and opportunities to earn bonus XP!
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  )
}
