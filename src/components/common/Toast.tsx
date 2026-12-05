import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react'

type ToastTone = 'success' | 'info' | 'warning'

interface ToastItem {
  id: string
  title: string
  description?: string
  tone: ToastTone
}

interface ToastContextValue {
  toast: (input: { title: string; description?: string; tone?: ToastTone }) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])

  const toast = useCallback((input: { title: string; description?: string; tone?: ToastTone }) => {
    const id = crypto.randomUUID()
    setItems((prev) => [...prev, { id, title: input.title, description: input.description, tone: input.tone ?? 'success' }])
    window.setTimeout(() => {
      setItems((prev) => prev.filter((t) => t.id !== id))
    }, 3200)
  }, [])

  const value = useMemo(() => ({ toast }), [toast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2">
        {items.map((item) => (
          <div
            key={item.id}
            className={cn(
              'pointer-events-auto animate-slide-up rounded-xl border bg-white p-3 shadow-elevated',
              item.tone === 'success' && 'border-success/25',
              item.tone === 'info' && 'border-[#39749b]/25',
              item.tone === 'warning' && 'border-warning/30',
            )}
          >
            <div className="flex gap-3">
              {item.tone === 'success' ? <CheckCircle2 className="mt-0.5 size-5 text-success" /> : null}
              {item.tone === 'info' ? <Info className="mt-0.5 size-5 text-[#39749b]" /> : null}
              {item.tone === 'warning' ? <AlertTriangle className="mt-0.5 size-5 text-warning" /> : null}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-navy">{item.title}</p>
                {item.description ? <p className="mt-0.5 text-xs text-steel">{item.description}</p> : null}
              </div>
              <button
                type="button"
                className="text-steel hover:text-navy"
                onClick={() => setItems((prev) => prev.filter((t) => t.id !== item.id))}
              >
                <X className="size-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
