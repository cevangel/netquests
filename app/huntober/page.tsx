"use client"

import { useEffect, useState } from "react"
import { AppShell } from "@/components/ui/app-shell"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useNetQuestsStore } from "@/lib/store"
import { celebrate } from "@/lib/utils/celebration"
import { TipsDialog } from "@/components/tips-dialog"
import { Clock, Flame, Trophy, Settings, CheckCircle2, Circle } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]

export default function HuntToberPage() {
  const {
    huntoberTasks,
    huntoberSettings,
    huntoberProgress,
    completeHuntoberTask,
    uncompleteHuntoberTask,
    updateHuntoberSettings,
    generateWeeklyTasks,
    muted,
  } = useNetQuestsStore()

  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [currentWeek, setCurrentWeek] = useState<number>(1)

  useEffect(() => {
    // Generate tasks for current week if needed
    generateWeeklyTasks()
    // Calculate current week on client side only to avoid hydration mismatch
    setCurrentWeek(Math.floor((new Date().getDate() - 1) / 7) + 1)
  }, [generateWeeklyTasks])

  const handleTaskToggle = (taskId: string, completed: boolean) => {
    if (completed) {
      completeHuntoberTask(taskId)
      celebrate(huntoberSettings.soundEffect, huntoberSettings.visualEffect, muted)
    } else {
      uncompleteHuntoberTask(taskId)
    }
  }

  // Get current week's tasks
  const weekTasks = huntoberTasks.filter((t) => t.weekNumber === currentWeek)

  // Group tasks by day
  const tasksByDay = weekTasks.reduce(
    (acc, task) => {
      if (!acc[task.dayOfWeek]) acc[task.dayOfWeek] = []
      acc[task.dayOfWeek].push(task)
      return acc
    },
    {} as Record<number, typeof weekTasks>,
  )

  // Calculate time estimates
  const getTimeEstimate = (minutes: number) => {
    return huntoberSettings.adhdMultiplier ? Math.ceil(minutes * 1.5) : minutes
  }

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`
  }

  // Calculate completion stats
  const totalTasks = weekTasks.length
  const completedTasks = weekTasks.filter((t) => t.completed).length
  const completionPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0

  return (
    <AppShell>
      <div className="container mx-auto p-4 md:p-6 lg:p-8 space-y-6 pb-20 md:pb-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-bold text-balance">HuntTober</h1>
            <p className="text-muted-foreground text-pretty">
              Your daily job hunting challenges - 5 tasks a week, Monday through Friday
            </p>
          </div>
          <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>HuntTober Settings</DialogTitle>
                <DialogDescription>Customize your experience</DialogDescription>
              </DialogHeader>
              <div className="space-y-6 py-4">
                {/* ADHD Multiplier */}
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="adhd-multiplier">ADHD Time Multiplier (1.5x)</Label>
                    <p className="text-sm text-muted-foreground">
                      Multiply time estimates by 1.5 for more realistic planning
                    </p>
                  </div>
                  <Switch
                    id="adhd-multiplier"
                    checked={huntoberSettings.adhdMultiplier}
                    onCheckedChange={(checked) =>
                      updateHuntoberSettings({ adhdMultiplier: checked })
                    }
                  />
                </div>

                {/* Sound Effect */}
                <div className="space-y-2">
                  <Label htmlFor="sound-effect">Completion Sound</Label>
                  <Select
                    value={huntoberSettings.soundEffect}
                    onValueChange={(value) =>
                      updateHuntoberSettings({ soundEffect: value as typeof huntoberSettings.soundEffect })
                    }
                  >
                    <SelectTrigger id="sound-effect">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default">Default Chime</SelectItem>
                      <SelectItem value="chime">Multi-tone Chime</SelectItem>
                      <SelectItem value="pop">Pop</SelectItem>
                      <SelectItem value="success">Success Fanfare</SelectItem>
                      <SelectItem value="coin">Coin Collection</SelectItem>
                      <SelectItem value="none">None</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Visual Effect */}
                <div className="space-y-2">
                  <Label htmlFor="visual-effect">Completion Visual</Label>
                  <Select
                    value={huntoberSettings.visualEffect}
                    onValueChange={(value) =>
                      updateHuntoberSettings({ visualEffect: value as typeof huntoberSettings.visualEffect })
                    }
                  >
                    <SelectTrigger id="visual-effect">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="confetti">Confetti</SelectItem>
                      <SelectItem value="stars">Stars</SelectItem>
                      <SelectItem value="sparks">Sparks</SelectItem>
                      <SelectItem value="rainbow">Rainbow</SelectItem>
                      <SelectItem value="fireworks">Fireworks</SelectItem>
                      <SelectItem value="none">None</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats Overview */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Week Progress</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {completedTasks} / {totalTasks}
              </div>
              <Progress value={completionPercentage} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
              <Flame className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{huntoberProgress.currentStreak}</div>
              <p className="text-xs text-muted-foreground">days in a row</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Longest Streak</CardTitle>
              <Flame className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{huntoberProgress.longestStreak}</div>
              <p className="text-xs text-muted-foreground">best streak</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total XP</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{huntoberProgress.totalXP}</div>
              <p className="text-xs text-muted-foreground">{huntoberProgress.weeklyXP} this week</p>
            </CardContent>
          </Card>
        </div>

        {/* Weekly Tasks */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Week {currentWeek} Tasks</h2>
            <Badge variant="outline">{format(new Date(), "MMMM yyyy")}</Badge>
          </div>

          {weekTasks.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16 px-4 text-center">
                <div className="rounded-full bg-muted p-6 mb-4">
                  <Trophy className="h-12 w-12 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">No tasks for this week</h3>
                <p className="text-muted-foreground mb-6 max-w-md">
                  Tasks will be generated automatically for each week
                </p>
                <Button onClick={() => generateWeeklyTasks()}>Generate This Week's Tasks</Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {DAYS.map((dayName, dayIndex) => {
                const dayTasks = tasksByDay[dayIndex] || []
                if (dayTasks.length === 0) return null

                return (
                  <Card key={dayIndex}>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        {dayName}
                        {dayTasks.every((t) => t.completed) && (
                          <CheckCircle2 className="h-5 w-5 text-primary" />
                        )}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {dayTasks.map((task) => (
                        <div
                          key={task.id}
                          className={cn(
                            "flex items-start gap-3 p-3 rounded-lg border transition-colors",
                            task.completed
                              ? "bg-muted/50 border-primary/20"
                              : "bg-card border-border hover:border-primary/50",
                          )}
                        >
                          <Checkbox
                            checked={task.completed}
                            onCheckedChange={(checked) =>
                              handleTaskToggle(task.id, checked === true)
                            }
                            className="mt-1"
                          />
                          <div className="flex-1 space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <p
                                    className={cn(
                                      "font-medium",
                                      task.completed && "line-through text-muted-foreground",
                                    )}
                                  >
                                    {task.title}
                                  </p>
                                  {task.tips && task.tips.length > 0 && (
                                    <TipsDialog tips={task.tips} taskTitle={task.title} />
                                  )}
                                </div>
                                {task.description && (
                                  <p className="text-sm text-muted-foreground">{task.description}</p>
                                )}
                              </div>
                              {task.category && (
                                <Badge variant="outline" className="shrink-0">
                                  {task.category}
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Clock className="h-3.5 w-3.5" />
                              <span>
                                {formatTime(getTimeEstimate(task.timeEstimate))}
                                {huntoberSettings.adhdMultiplier && (
                                  <span className="ml-1 text-xs">(1.5x)</span>
                                )}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  )
}

