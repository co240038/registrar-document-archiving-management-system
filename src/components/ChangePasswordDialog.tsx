import { useState } from 'react'
import { Eye, EyeOff, XCircle } from 'lucide-react'
import { useToast } from '@/components/ui/Toast'
import type { User } from '@/types'

interface ChangePasswordDialogProps {
  user: User
  onClose: () => void
}

// Everyone changes only their own password: actorId and targetUserId are the
// signed-in account, and the current password is always required.
function ChangePasswordDialog({ user, onClose }: ChangePasswordDialogProps) {
  const { showSuccess } = useToast()
  const [form, setForm] = useState({ current: '', next: '', confirm: '' })
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [error, setError] = useState('')
  const [isChanging, setIsChanging] = useState(false)

  const resetAndClose = () => {
    setForm({ current: '', next: '', confirm: '' })
    setShowNewPassword(false)
    setError('')
    onClose()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isChanging) return

    if (form.next.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (form.next !== form.confirm) {
      setError('The two new passwords do not match.')
      return
    }
    if (!form.current) {
      setError('Enter your current password.')
      return
    }

    setIsChanging(true)
    setError('')
    try {
      const result = await window.electronAPI.changePassword(user.id, user.id, form.next, form.current)
      if (result.success) {
        setForm({ current: '', next: '', confirm: '' })
        setShowNewPassword(false)
        onClose()
        showSuccess('Your password was changed.')
      } else {
        setError(result.error || 'Failed to change password')
      }
    } finally {
      setIsChanging(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f1b2d]/45 p-4 backdrop-blur-[2px]"
      onClick={resetAndClose}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-lg bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#e7eaf0] px-6 py-4">
          <h2 className="text-base font-bold text-[#172a43]">Change password</h2>
          <button type="button" onClick={resetAndClose} className="rounded p-1 text-[#8a95a5] hover:bg-[#f1f4f7]">
            <XCircle size={18} />
          </button>
        </div>

        <div className="space-y-3 p-6">
          {error && (
            <div className="rounded-md bg-[#fff0ef] px-3 py-2 text-xs font-semibold text-[#b94843]">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#47576b]">Current password</label>
            <input
              type="password"
              value={form.current}
              onChange={(e) => setForm({ ...form, current: e.target.value })}
              autoComplete="current-password"
              className="w-full rounded-md border border-[#d7dde5] px-3 py-2 text-xs text-[#263950] focus:border-[#24558d] focus:outline-none focus:ring-2 focus:ring-[#dceafb]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#47576b]">New password</label>
            <div className="relative">
              <input
                type={showNewPassword ? 'text' : 'password'}
                value={form.next}
                onChange={(e) => setForm({ ...form, next: e.target.value })}
                autoComplete="new-password"
                className="w-full rounded-md border border-[#d7dde5] px-3 py-2 pr-9 text-xs text-[#263950] focus:border-[#24558d] focus:outline-none focus:ring-2 focus:ring-[#dceafb]"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 px-2.5 text-[#8a95a5]"
                title={showNewPassword ? 'Hide password' : 'Show password'}
              >
                {showNewPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#47576b]">Confirm new password</label>
            <input
              type={showNewPassword ? 'text' : 'password'}
              value={form.confirm}
              onChange={(e) => setForm({ ...form, confirm: e.target.value })}
              autoComplete="new-password"
              className="w-full rounded-md border border-[#d7dde5] px-3 py-2 text-xs text-[#263950] focus:border-[#24558d] focus:outline-none focus:ring-2 focus:ring-[#dceafb]"
            />
          </div>

          <p className="text-[10px] text-[#8a95a5]">At least 6 characters.</p>
        </div>

        <div className="flex justify-end gap-2 border-t border-[#e7eaf0] px-6 py-4">
          <button
            type="button"
            onClick={resetAndClose}
            disabled={isChanging}
            className="rounded-md border border-[#d7dde5] bg-white px-4 py-2 text-xs font-bold text-[#34445a] hover:bg-[#f4f6f8] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isChanging}
            className="rounded-md bg-[#24558d] px-4 py-2 text-xs font-bold text-white hover:bg-[#1d4778] disabled:opacity-50"
          >
            {isChanging ? 'Saving...' : 'Change password'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default ChangePasswordDialog
