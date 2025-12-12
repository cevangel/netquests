"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Lightbulb, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface TipsDialogProps {
  tips?: string[]
  taskTitle: string
}

export function TipsDialog({ tips, taskTitle }: TipsDialogProps) {
  if (!tips || tips.length === 0) {
    return null
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <Lightbulb className="h-4 w-4" />
          <span className="sr-only">View tips</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-primary" />
            Tips for: {taskTitle}
          </DialogTitle>
          <DialogDescription>Helpful tips to complete this task</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-4">
          {tips.map((tip, index) => (
            <div key={index} className="flex gap-3">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
                {index + 1}
              </div>
              <p className="text-sm leading-relaxed text-foreground">{tip}</p>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}


