import { useEffect, useRef, type ReactNode } from 'react'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { cn } from '@/utils/cn'

type MessageType = 'error' | 'success' | 'info'

const TYPE_STYLES: Record<MessageType, { wrap: string; icon: ReactNode }> = {
  error: {
    wrap: 'border-[#f0b4b0] bg-[#fff0ef] text-[#8a2f2b]',
    icon: <AlertCircle size={18} className="shrink-0 text-[#b94843]" />
  },
  success: {
    wrap: 'border-[#a9dcc4] bg-[#e5f5ee] text-[#1f6b4f]',
    icon: <CheckCircle2 size={18} className="shrink-0 text-[#2b9b72]" />
  },
  info: {
    wrap: 'border-[#c5dff4] bg-[#eef5fb] text-[#1d4778]',
    icon: <Info size={18} className="shrink-0 text-[#24558d]" />
  }
}

interface InlineMessageProps {
  type: MessageType | ''
  text: string
  onDismiss: () => void
  /** Extra content rendered below the message text (e.g. action buttons). */
  children?: ReactNode
  className?: string
}

/**
 * Inline alert that matches the floating Toast style: icon, border, X button.
 * Auto-dismisses after 10 seconds unless the user clicks X first.
 */
export default function InlineMessage({ type, text, onDismiss, children, className }: InlineMessageProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!text) return
    // Reset the timer every time a new message appears
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(onDismiss, 10_000)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])

  if (!text || !type) return null

  const style = TYPE_STYLES[type]

  return (
    <div
      role="alert"
      className={cn(
        'mb-5 flex items-start gap-3 rounded-lg border px-4 py-3 shadow-sm',
        style.wrap,
        className
      )}
    >
      {style.icon}
      <div className="flex-1 text-xs font-semibold leading-relaxed">
        {text}
        {children}
      </div>
      <button
        type="button"
        onClick={() => {
          if (timerRef.current) clearTimeout(timerRef.current)
          onDismiss()
        }}
        className="shrink-0 rounded p-0.5 opacity-70 transition hover:opacity-100"
        aria-label="Dismiss notification"
      >
        <X size={16} />
      </button>
    </div>
  )
}
