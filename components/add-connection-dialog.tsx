"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useNetQuestsStore } from "@/lib/store"
import { useToast } from "@/hooks/use-toast"
import type { Connection } from "@/lib/types"

interface AddConnectionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AddConnectionDialog({ open, onOpenChange }: AddConnectionDialogProps) {
  const { addConnection } = useNetQuestsStore()
  const { toast } = useToast()
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    position: "",
    eventName: "",
    eventDate: "",
    spark: "",
    email: "",
    linkedin: "",
    twitter: "",
    status: "discovered" as Connection["status"],
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name.trim()) {
      toast({
        title: "Name required",
        description: "Please enter a name for this connection",
        variant: "destructive",
      })
      return
    }

    addConnection({
      name: formData.name.trim(),
      company: formData.company.trim() || undefined,
      position: formData.position.trim() || undefined,
      eventName: formData.eventName.trim() || undefined,
      eventDate: formData.eventDate || undefined,
      spark: formData.spark.trim() || undefined,
      email: formData.email.trim() || undefined,
      socials: {
        linkedin: formData.linkedin.trim() || undefined,
        twitter: formData.twitter.trim() || undefined,
      },
      status: formData.status,
    })

    toast({
      title: "Connection added!",
      description: `${formData.name} has been added to your network`,
    })

    // Reset form
    setFormData({
      name: "",
      company: "",
      position: "",
      eventName: "",
      eventDate: "",
      spark: "",
      email: "",
      linkedin: "",
      twitter: "",
      status: "discovered",
    })

    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Connection</DialogTitle>
          <DialogDescription>Add someone new to your professional network</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name (Required) */}
          <div className="space-y-2">
            <Label htmlFor="name">
              Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="John Doe"
              required
            />
          </div>

          {/* Company & Position */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="company">Company</Label>
              <Input
                id="company"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                placeholder="Acme Corp"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="position">Position</Label>
              <Input
                id="position"
                value={formData.position}
                onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                placeholder="Senior Engineer"
              />
            </div>
          </div>

          {/* Event Info */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="eventName">Event Name</Label>
              <Input
                id="eventName"
                value={formData.eventName}
                onChange={(e) => setFormData({ ...formData, eventName: e.target.value })}
                placeholder="Tech Meetup"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="eventDate">Event Date</Label>
              <Input
                id="eventDate"
                type="date"
                value={formData.eventDate}
                onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
              />
            </div>
          </div>

          {/* Spark */}
          <div className="space-y-2">
            <Label htmlFor="spark">Spark / Notes</Label>
            <Textarea
              id="spark"
              value={formData.spark}
              onChange={(e) => setFormData({ ...formData, spark: e.target.value })}
              placeholder="What made this connection memorable?"
              rows={3}
            />
          </div>

          {/* Contact Info */}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="john@example.com"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="linkedin">LinkedIn URL</Label>
              <Input
                id="linkedin"
                value={formData.linkedin}
                onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                placeholder="linkedin.com/in/johndoe"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="twitter">Twitter Handle</Label>
              <Input
                id="twitter"
                value={formData.twitter}
                onChange={(e) => setFormData({ ...formData, twitter: e.target.value })}
                placeholder="@johndoe"
              />
            </div>
          </div>

          {/* Status */}
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select
              value={formData.status}
              onValueChange={(value) => setFormData({ ...formData, status: value as any })}
            >
              <SelectTrigger id="status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="discovered">Discovered</SelectItem>
                <SelectItem value="first_touch">First Touch</SelectItem>
                <SelectItem value="chatted">Chatted</SelectItem>
                <SelectItem value="follow_up">Follow Up</SelectItem>
                <SelectItem value="referred">Referred</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Connection</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
