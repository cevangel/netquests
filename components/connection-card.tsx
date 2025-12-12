"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Building2, Briefcase, Calendar, Mail, Linkedin, Twitter, MoreVertical, Trash2, Edit } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import type { Connection } from "@/lib/types"
import { useNetQuestsStore } from "@/lib/store"
import { EditConnectionDialog } from "@/components/edit-connection-dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface ConnectionCardProps {
  connection: Connection
}

const statusConfig = {
  discovered: { label: "Discovered", variant: "secondary" as const },
  first_touch: { label: "First Touch", variant: "default" as const },
  chatted: { label: "Chatted", variant: "outline" as const },
  follow_up: { label: "Follow Up", variant: "default" as const },
  referred: { label: "Referred", variant: "default" as const },
  closed: { label: "Closed", variant: "secondary" as const },
}

export function ConnectionCard({ connection }: ConnectionCardProps) {
  const { deleteConnection } = useNetQuestsStore()
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)

  const handleDelete = () => {
    deleteConnection(connection.id)
    setIsDeleteDialogOpen(false)
  }

  return (
    <>
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1 flex-1 min-w-0">
              <h3 className="font-semibold text-lg leading-none truncate">{connection.name}</h3>
              {connection.company && (
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Building2 className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{connection.company}</span>
                </div>
              )}
              {connection.position && (
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Briefcase className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{connection.position}</span>
                </div>
              )}
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setIsEditDialogOpen(true)}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setIsDeleteDialogOpen(true)} className="text-destructive">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Status Badge */}
          <Badge variant={statusConfig[connection.status].variant}>{statusConfig[connection.status].label}</Badge>

          {/* Spark */}
          {connection.spark && (
            <p className="text-sm text-muted-foreground line-clamp-2" title={connection.spark}>
              {connection.spark}
            </p>
          )}

          {/* Event Info */}
          {connection.eventName && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3 shrink-0" />
              <span className="truncate">{connection.eventName}</span>
            </div>
          )}

          {/* Contact Info */}
          <div className="flex items-center gap-2 flex-wrap">
            {connection.email && (
              <a
                href={`mailto:${connection.email}`}
                className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                <Mail className="h-3 w-3" />
                Email
              </a>
            )}
            {connection.socials?.linkedin && (
              <a
                href={connection.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                <Linkedin className="h-3 w-3" />
                LinkedIn
              </a>
            )}
            {connection.socials?.twitter && (
              <a
                href={connection.socials.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                <Twitter className="h-3 w-3" />
                Twitter
              </a>
            )}
          </div>

          {/* Next Follow-up */}
          {connection.nextFollowUpAt && (
            <div className="pt-2 border-t border-border">
              <p className="text-xs text-muted-foreground">
                Follow up {formatDistanceToNow(new Date(connection.nextFollowUpAt), { addSuffix: true })}
              </p>
            </div>
          )}

          {/* Interactions Count */}
          <div className="text-xs text-muted-foreground">
            {connection.interactions.length} interaction{connection.interactions.length !== 1 ? "s" : ""}
          </div>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <EditConnectionDialog connection={connection} open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen} />

      {/* Delete Confirmation */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Connection?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {connection.name}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
