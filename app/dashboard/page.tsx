"use client"

import { AppShell } from "@/components/ui/app-shell"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useNetQuestsStore } from "@/lib/store"
import { Users, MessageSquare, Send, TrendingUp, Target, Zap, Calendar, Award } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

export default function DashboardPage() {
  const { connections, weeklyProgress, quests, bingoTiles } = useNetQuestsStore()

  // Calculate stats
  const upcomingFollowUps = connections
    .filter((c) => c.nextFollowUpAt)
    .sort((a, b) => new Date(a.nextFollowUpAt!).getTime() - new Date(b.nextFollowUpAt!).getTime())
    .slice(0, 5)

  const recentConnections = [...connections]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5)

  const activeQuests = quests.filter((q) => !q.completed)
  const completedBingoTiles = bingoTiles.filter((t) => t.done).length

  const targetProgress = {
    connections: (weeklyProgress.totals.connections / weeklyProgress.targets.connections) * 100,
    chats: (weeklyProgress.totals.chats / weeklyProgress.targets.chats) * 100,
    followUps: (weeklyProgress.totals.followUps / weeklyProgress.targets.followUps) * 100,
  }

  return (
    <AppShell>
      <div className="container mx-auto p-4 md:p-6 lg:p-8 space-y-6 pb-20 md:pb-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold text-balance">Dashboard</h1>
          <p className="text-muted-foreground text-pretty">Track your networking progress and level up your career</p>
        </div>

        {/* Weekly Progress Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">New Connections</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {weeklyProgress.totals.connections} / {weeklyProgress.targets.connections}
              </div>
              <Progress value={targetProgress.connections} className="mt-2" />
              <p className="text-xs text-muted-foreground mt-2">
                {targetProgress.connections >= 100
                  ? "Target reached!"
                  : `${Math.round(targetProgress.connections)}% of weekly target`}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Coffee Chats</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {weeklyProgress.totals.chats} / {weeklyProgress.targets.chats}
              </div>
              <Progress value={targetProgress.chats} className="mt-2" />
              <p className="text-xs text-muted-foreground mt-2">
                {targetProgress.chats >= 100
                  ? "Target reached!"
                  : `${Math.round(targetProgress.chats)}% of weekly target`}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Follow-ups</CardTitle>
              <Send className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {weeklyProgress.totals.followUps} / {weeklyProgress.targets.followUps}
              </div>
              <Progress value={targetProgress.followUps} className="mt-2" />
              <p className="text-xs text-muted-foreground mt-2">
                {targetProgress.followUps >= 100
                  ? "Target reached!"
                  : `${Math.round(targetProgress.followUps)}% of weekly target`}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Stats Overview */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Connections</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{connections.length}</div>
              <p className="text-xs text-muted-foreground">All time</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Quests</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeQuests.length}</div>
              <p className="text-xs text-muted-foreground">{quests.length - activeQuests.length} completed</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Bingo Progress</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {completedBingoTiles} / {bingoTiles.length}
              </div>
              <p className="text-xs text-muted-foreground">
                {Math.round((completedBingoTiles / bingoTiles.length) * 100)}% complete
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">XP Multiplier</CardTitle>
              <Zap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{weeklyProgress.multiplier}x</div>
              <p className="text-xs text-muted-foreground">{weeklyProgress.streakWeeks} week streak</p>
            </CardContent>
          </Card>
        </div>

        {/* Two Column Layout */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Upcoming Follow-ups */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Upcoming Follow-ups
              </CardTitle>
              <CardDescription>Stay on top of your networking game</CardDescription>
            </CardHeader>
            <CardContent>
              {upcomingFollowUps.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No follow-ups scheduled</p>
              ) : (
                <div className="space-y-4">
                  {upcomingFollowUps.map((connection) => (
                    <div
                      key={connection.id}
                      className="flex items-start justify-between gap-4 pb-4 border-b last:border-0 last:pb-0"
                    >
                      <div className="space-y-1 flex-1">
                        <p className="text-sm font-medium leading-none">{connection.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {connection.company && connection.position
                            ? `${connection.position} at ${connection.company}`
                            : connection.company || connection.position || "No details"}
                        </p>
                      </div>
                      <Badge variant="outline" className="shrink-0">
                        {formatDistanceToNow(new Date(connection.nextFollowUpAt!), { addSuffix: true })}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Connections */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Recent Connections
              </CardTitle>
              <CardDescription>Your latest networking wins</CardDescription>
            </CardHeader>
            <CardContent>
              {recentConnections.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No connections yet</p>
              ) : (
                <div className="space-y-4">
                  {recentConnections.map((connection) => (
                    <div
                      key={connection.id}
                      className="flex items-start justify-between gap-4 pb-4 border-b last:border-0 last:pb-0"
                    >
                      <div className="space-y-1 flex-1">
                        <p className="text-sm font-medium leading-none">{connection.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {connection.company && connection.position
                            ? `${connection.position} at ${connection.company}`
                            : connection.company || connection.position || "No details"}
                        </p>
                      </div>
                      <Badge variant="secondary" className="shrink-0">
                        {formatDistanceToNow(new Date(connection.createdAt), { addSuffix: true })}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Active Quests Preview */}
        {activeQuests.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Active Quests
              </CardTitle>
              <CardDescription>Complete quests to earn bonus XP</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {activeQuests.slice(0, 3).map((quest) => (
                  <div
                    key={quest.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/50"
                  >
                    <span className="text-sm font-medium">{quest.title}</span>
                    <Badge variant="outline" className="bg-accent text-accent-foreground">
                      +{quest.rewardXP} XP
                    </Badge>
                  </div>
                ))}
              </div>
              {activeQuests.length > 3 && (
                <Button variant="link" className="w-full mt-4" asChild>
                  <a href="/quests">View all quests →</a>
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  )
}
