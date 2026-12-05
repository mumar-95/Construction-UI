import { Upload, FileText, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { useDemo } from '@/context/DemoContext'
import { Button } from './Button'
import { useToast } from './Toast'

export function FileUpload({
  label = 'Upload files',
  accept = '.pdf,.png,.jpg,.jpeg,.dwg,.docx',
  multiple = true,
  onFiles,
}: {
  label?: string
  accept?: string
  multiple?: boolean
  onFiles?: (files: File[]) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState<File[]>([])
  const { toast } = useToast()
  const { setResult } = useDemo()

  function handleFiles(list: FileList | null) {
    if (!list?.length) return
    const next = multiple ? Array.from(list) : [list[0]]
    setFiles(next)
    onFiles?.(next)
    const names = next.map((f) => f.name).join(', ')
    setResult(`Selected file(s): ${names}\nReady for demo upload. Click Confirm Upload if shown.`)
    toast({
      title: 'Files selected',
      description: `${next.length} file(s) ready locally.`,
      tone: 'info',
    })
  }

  return (
    <div className="space-y-3">
      <div
        className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border bg-canvas px-4 py-8 text-center transition hover:border-orange/50 hover:bg-orange-soft/40"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          handleFiles(e.dataTransfer.files)
        }}
      >
        <div className="mb-3 rounded-full bg-white p-3 shadow-card">
          <Upload className="size-5 text-orange" />
        </div>
        <p className="text-sm font-semibold text-navy">{label}</p>
        <p className="mt-1 text-xs text-steel">Drag & drop or click · Demo only</p>
        <input
          ref={inputRef}
          type="file"
          multiple={multiple}
          accept={accept}
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
      {files.length > 0 ? (
        <ul className="space-y-2">
          {files.map((f) => (
            <li
              key={f.name + f.size}
              className="flex items-center justify-between rounded-lg border border-border bg-white px-3 py-2 text-sm"
            >
              <span className="flex items-center gap-2 text-navy">
                <FileText className="size-4 text-steel" />
                {f.name}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setFiles((prev) => prev.filter((x) => x !== f))
                  onFiles?.([])
                }}
                aria-label="Remove file"
              >
                <X className="size-4" />
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
