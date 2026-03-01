'use client'

import { useState } from 'react'
import { Modal, Button, Textarea, Input } from '@/components/ui'
import { toast } from '@/lib/toast/toastManager'
import { logError } from '@/lib/error/logger'

interface ErrorReportDialogProps {
  error?: Error & { digest?: string }
  onClose: () => void
}

/**
 * Error Report Dialog
 * 
 * Allows users to report bugs with context about what happened.
 * Collects error details and user description.
 */
export const ErrorReportDialog = ({ error, onClose }: ErrorReportDialogProps) => {
  const [description, setDescription] = useState('')
  const [steps, setSteps] = useState('')
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // Collect error details
      const errorDetails = {
        message: error?.message || 'Unknown error',
        stack: error?.stack || '',
        digest: error?.digest || '',
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
        url: typeof window !== 'undefined' ? window.location.href : '',
        timestamp: new Date().toISOString(),
      }

      // Submit error report
      const response = await fetch('/api/errors/report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          description,
          steps,
          email,
          errorDetails,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to submit error report')
      }

      // Log the report submission
      logError('User submitted error report', {
        context: 'error_report',
        severity: 'info',
        metadata: { description, steps, email },
      })

      setIsSubmitted(true)
      toast.success('Thank you!', 'Your error report has been submitted')

      // Close dialog after a short delay
      setTimeout(() => {
        onClose()
      }, 2000)
    } catch (err) {
      toast.error('Failed to submit report', 'Please try again later')
      logError(err instanceof Error ? err : new Error(String(err)), {
        context: 'error_report_submission',
        severity: 'error',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSubmitted) {
    return (
      <Modal isOpen onClose={onClose} title="Thank You!" size="md">
        <div className="text-center py-6">
          <div className="w-16 h-16 bg-success-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">✓</span>
          </div>
          <p className="text-text-secondary">
            Your error report has been submitted. We'll look into this issue.
          </p>
        </div>
      </Modal>
    )
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Report an Error"
      description="Help us improve by describing what happened"
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Textarea
          label="What happened?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          placeholder="Describe the error you encountered..."
          helperText="Required"
          isRequired
        />

        <Textarea
          label="What were you doing?"
          value={steps}
          onChange={(e) => setSteps(e.target.value)}
          rows={3}
          placeholder="Step 1: I clicked...\nStep 2: Then I..."
          helperText="Help us reproduce the issue"
        />

        <Input
          label="Email (optional)"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          helperText="We'll contact you if we need more information"
        />

        {/* Error details (collapsed) */}
        {error && (
          <details className="text-xs">
            <summary className="cursor-pointer text-text-tertiary hover:text-text-secondary">
              Technical details
            </summary>
            <div className="mt-2 p-3 bg-white/5 rounded border border-white/10">
              <p className="font-mono text-text-tertiary break-all">
                {error.message}
              </p>
              {error.digest && (
                <p className="mt-2 text-text-muted">Error ID: {error.digest}</p>
              )}
            </div>
          </details>
        )}

        <div className="flex gap-3 justify-end pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
            disabled={!description.trim()}
          >
            Submit Report
          </Button>
        </div>
      </form>
    </Modal>
  )
}
