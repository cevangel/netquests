"use client"

import { AppShell } from "@/components/ui/app-shell"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useNetQuestsStore } from "@/lib/store"
import { Download, FileJson, FileSpreadsheet, Trash2, AlertTriangle, Database } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useToast } from "@/hooks/use-toast"

export default function ExportPage() {
  const { connections, weeklyProgress, quests, bingoTiles, resetData } = useNetQuestsStore()
  const { toast } = useToast()

  const exportToJSON = () => {
    const data = {
      connections,
      weeklyProgress,
      quests,
      bingoTiles,
      exportedAt: new Date().toISOString(),
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `netquests-backup-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    toast({
      title: "Export successful!",
      description: "Your data has been exported as JSON",
    })
  }

  const exportToCSV = () => {
    // CSV Headers
    const headers = [
      "Name",
      "Company",
      "Position",
      "Email",
      "LinkedIn",
      "Twitter",
      "Status",
      "Event Name",
      "Event Date",
      "Spark",
      "Interactions Count",
      "Next Follow-up",
      "Added On LinkedIn",
      "Created At",
    ]

    // CSV Rows
    const rows = connections.map((c) => [
      c.name,
      c.company || "",
      c.position || "",
      c.email || "",
      c.socials?.linkedin || "",
      c.socials?.twitter || "",
      c.status,
      c.eventName || "",
      c.eventDate || "",
      c.spark || "",
      c.interactions.length.toString(),
      c.nextFollowUpAt || "",
      c.addedOnLinkedIn ? "Yes" : "No",
      c.createdAt,
    ])

    // Combine headers and rows
    const csvContent = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `netquests-connections-${new Date().toISOString().split("T")[0]}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    toast({
      title: "Export successful!",
      description: "Your connections have been exported as CSV",
    })
  }

  const handleResetData = () => {
    resetData()
    toast({
      title: "Data reset",
      description: "All your data has been reset to defaults",
      variant: "destructive",
    })
  }

  return (
    <AppShell>
      <div className="container mx-auto p-4 md:p-6 lg:p-8 space-y-6 pb-20 md:pb-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold text-balance">Export & Data</h1>
          <p className="text-muted-foreground text-pretty">
            Export your networking data or manage your stored information
          </p>
        </div>

        {/* Data Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              Your Data Overview
            </CardTitle>
            <CardDescription>Summary of your stored networking information</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Total Connections</p>
                <p className="text-2xl font-bold">{connections.length}</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Total Interactions</p>
                <p className="text-2xl font-bold">{connections.reduce((sum, c) => sum + c.interactions.length, 0)}</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Active Quests</p>
                <p className="text-2xl font-bold">{quests.filter((q) => !q.completed).length}</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Bingo Progress</p>
                <p className="text-2xl font-bold">
                  {bingoTiles.filter((t) => t.done).length} / {bingoTiles.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Export Options */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Export as JSON */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileJson className="h-5 w-5" />
                Export as JSON
              </CardTitle>
              <CardDescription>Download all your data in JSON format for backup or migration</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Includes:</p>
                <ul className="text-sm space-y-1 ml-4 list-disc text-muted-foreground">
                  <li>All connections and interactions</li>
                  <li>Weekly progress and XP</li>
                  <li>Quests and bingo tiles</li>
                  <li>Complete data structure</li>
                </ul>
              </div>
              <Button onClick={exportToJSON} className="w-full">
                <Download className="h-4 w-4 mr-2" />
                Download JSON
              </Button>
            </CardContent>
          </Card>

          {/* Export as CSV */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5" />
                Export as CSV
              </CardTitle>
              <CardDescription>Download your connections in CSV format for spreadsheet analysis</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Includes:</p>
                <ul className="text-sm space-y-1 ml-4 list-disc text-muted-foreground">
                  <li>Connection details</li>
                  <li>Contact information</li>
                  <li>Event and interaction data</li>
                  <li>Status and follow-up dates</li>
                </ul>
              </div>
              <Button onClick={exportToCSV} className="w-full" variant="secondary">
                <Download className="h-4 w-4 mr-2" />
                Download CSV
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Data Management */}
        <Card className="border-destructive/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Danger Zone
            </CardTitle>
            <CardDescription>Irreversible actions that affect your data</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-lg border border-destructive/50 bg-destructive/5">
              <div className="space-y-1">
                <p className="font-medium">Reset All Data</p>
                <p className="text-sm text-muted-foreground">
                  This will delete all your connections, progress, and reset the app to defaults
                </p>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="shrink-0">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Reset Data
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete all your connections, interactions,
                      progress, quests, and bingo data. Consider exporting your data first.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleResetData} className="bg-destructive text-destructive-foreground">
                      Yes, reset everything
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardContent>
        </Card>

        {/* Storage Info */}
        <Card>
          <CardHeader>
            <CardTitle>Data Storage</CardTitle>
            <CardDescription>How your data is stored</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3">
              <Badge variant="outline" className="mt-0.5">
                Local
              </Badge>
              <div className="space-y-1">
                <p className="text-sm font-medium">Browser Storage</p>
                <p className="text-sm text-muted-foreground">
                  All your data is stored locally in your browser using localStorage. Your data never leaves your device
                  unless you explicitly export it.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Badge variant="outline" className="mt-0.5">
                Private
              </Badge>
              <div className="space-y-1">
                <p className="text-sm font-medium">Privacy First</p>
                <p className="text-sm text-muted-foreground">
                  No data is sent to any servers. Your networking information remains completely private and under your
                  control.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  )
}
