"use client"

import { useState } from "react"
import { AppShell } from "@/components/ui/app-shell"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, Filter } from "lucide-react"
import { useNetQuestsStore } from "@/lib/store"
import { ConnectionCard } from "@/components/connection-card"
import { AddConnectionDialog } from "@/components/add-connection-dialog"
import type { Connection } from "@/lib/types"

export default function ConnectionsPage() {
  const { connections } = useNetQuestsStore()
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<Connection["status"] | "all">("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

  // Filter connections
  const filteredConnections = connections.filter((connection) => {
    const matchesSearch =
      searchQuery === "" ||
      connection.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      connection.company?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      connection.position?.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === "all" || connection.status === statusFilter

    return matchesSearch && matchesStatus
  })

  // Sort by most recent
  const sortedConnections = [...filteredConnections].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )

  return (
    <AppShell>
      <div className="container mx-auto p-4 md:p-6 lg:p-8 space-y-6 pb-20 md:pb-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-bold text-balance">Connections</h1>
            <p className="text-muted-foreground text-pretty">
              Manage your network of {connections.length} professional connections
            </p>
          </div>
          <Button onClick={() => setIsAddDialogOpen(true)} size="lg">
            <Plus className="h-4 w-4 mr-2" />
            Add Connection
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, company, or position..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as any)}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="discovered">Discovered</SelectItem>
              <SelectItem value="first_touch">First Touch</SelectItem>
              <SelectItem value="chatted">Chatted</SelectItem>
              <SelectItem value="follow_up">Follow Up</SelectItem>
              <SelectItem value="referred">Referred</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {sortedConnections.length} of {connections.length} connections
          </p>
          {(searchQuery || statusFilter !== "all") && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchQuery("")
                setStatusFilter("all")
              }}
            >
              Clear filters
            </Button>
          )}
        </div>

        {/* Connections Grid */}
        {sortedConnections.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="rounded-full bg-muted p-6 mb-4">
              <Search className="h-12 w-12 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No connections found</h3>
            <p className="text-muted-foreground mb-6 max-w-md">
              {searchQuery || statusFilter !== "all"
                ? "Try adjusting your filters to see more results"
                : "Start building your network by adding your first connection"}
            </p>
            {!searchQuery && statusFilter === "all" && (
              <Button onClick={() => setIsAddDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Connection
              </Button>
            )}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {sortedConnections.map((connection) => (
              <ConnectionCard key={connection.id} connection={connection} />
            ))}
          </div>
        )}

        {/* Add Connection Dialog */}
        <AddConnectionDialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen} />
      </div>
    </AppShell>
  )
}
