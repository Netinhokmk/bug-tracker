"use client"

import type React from "react"
import { useState, useEffect } from "react"
import type { Bug, BugStatus } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Link2, X, ImageIcon, VideoIcon } from "lucide-react"

interface BugFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (bug: Omit<Bug, "id" | "createdAt">) => void
  initialData?: Bug
}

export function BugForm({ open, onOpenChange, onSubmit, initialData }: BugFormProps) {
  const [title, setTitle] = useState(initialData?.title || "")
  const [description, setDescription] = useState(initialData?.description || "")
  const [status, setStatus] = useState<BugStatus>(initialData?.status || "pending")
  const [mediaUrl, setMediaUrl] = useState(initialData?.mediaUrl || "")
  const [mediaType, setMediaType] = useState<"image" | "video">(initialData?.mediaType || "image")

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title)
      setDescription(initialData.description)
      setStatus(initialData.status)
      setMediaUrl(initialData.mediaUrl || "")
      setMediaType(initialData.mediaType || "image")
    } else {
      setTitle("")
      setDescription("")
      setStatus("pending")
      setMediaUrl("")
      setMediaType("image")
    }
  }, [initialData, open])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    onSubmit({
      title,
      description,
      status,
      mediaUrl: mediaUrl || undefined,
      mediaType: mediaUrl ? mediaType : undefined,
    })

    setTitle("")
    setDescription("")
    setStatus("pending")
    setMediaUrl("")
    setMediaType("image")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-foreground">{initialData ? "Editar Bug/Tarefa" : "Novo Bug/Tarefa"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Título</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Botão não funciona na página de login"
              required
              className="bg-input border-border"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva o bug ou tarefa em detalhes..."
              rows={3}
              className="bg-input border-border"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as BugStatus)}>
              <SelectTrigger className="bg-input border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pendente</SelectItem>
                <SelectItem value="in-progress">Em Progresso</SelectItem>
                <SelectItem value="resolved">Resolvido</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Link de Mídia (Discord, Imgur, etc.)</Label>
            <div className="flex gap-2 mb-2">
              <Button
                type="button"
                variant={mediaType === "image" ? "default" : "outline"}
                size="sm"
                onClick={() => setMediaType("image")}
                className="gap-1"
              >
                <ImageIcon className="h-4 w-4" />
                Imagem
              </Button>
              <Button
                type="button"
                variant={mediaType === "video" ? "default" : "outline"}
                size="sm"
                onClick={() => setMediaType("video")}
                className="gap-1"
              >
                <VideoIcon className="h-4 w-4" />
                Vídeo
              </Button>
            </div>
            <div className="relative">
              <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
                placeholder="Cole o link da imagem ou vídeo..."
                className="pl-10 bg-input border-border"
              />
              {mediaUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                  onClick={() => setMediaUrl("")}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
            {mediaUrl && (
              <div className="mt-2 rounded-lg overflow-hidden border border-border">
                {mediaType === "video" ? (
                  <video src={mediaUrl} className="w-full h-40 object-cover" controls />
                ) : (
                  <img
                    src={mediaUrl || "/placeholder.svg"}
                    alt="Preview"
                    className="w-full h-40 object-cover"
                    onError={(e) => {
                      e.currentTarget.src = "/broken-image-icon.png"
                    }}
                  />
                )}
              </div>
            )}
          </div>

          <div className="flex gap-2 justify-end pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit">{initialData ? "Salvar" : "Criar"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
