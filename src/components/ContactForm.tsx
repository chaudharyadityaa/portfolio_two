import { useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import { send } from '@emailjs/browser'
import { Loader2, Send } from 'lucide-react'
import { profile } from '../data/profile.ts'
import PaperPlane from './PaperPlane.tsx'

type Status = 'idle' | 'sending' | 'success' | 'error'

interface FormValues {
  name: string
  email: string
  title: string
  message: string
  website: string
}

type FieldName = 'name' | 'email' | 'title' | 'message'
type FormErrors = Partial<Record<FieldName, string>>

const initialValues: FormValues = { name: '', email: '', title: '', message: '', website: '' }

const COOLDOWN_MS = 60_000
const STORAGE_KEY = 'portfolio:last-message-at'

const inputClass =
  'w-full rounded-2xl bg-white/[0.07] px-5 py-4 font-display text-base font-semibold tracking-tight text-white placeholder:font-medium placeholder:text-mist-500 transition-all duration-300 focus:bg-white/[0.12] focus:outline-none focus:ring-2 focus:ring-white/30'

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {}
  if (values.name.trim().length < 2) errors.name = 'Please enter your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.'
  }
  if (values.title.trim().length < 3) errors.title = 'Please add a short subject.'
  if (values.message.trim().length < 10) {
    errors.message = 'Your message should be at least 10 characters.'
  }
  return errors
}

function lastSentAt(): number {
  try {
    return Number(window.localStorage.getItem(STORAGE_KEY)) || 0
  } catch {
    return 0
  }
}

function rememberSent() {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(Date.now()))
  } catch {
    // Storage can be blocked (private mode); the form still works without it.
  }
}

interface FieldProps {
  id: string
  label: string
  error?: string
  children: ReactNode
}

function Field({ id, label, error, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-2.5 block font-display text-sm font-extrabold tracking-wide text-mist-100 uppercase">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-rose-300">
          {error}
        </p>
      )}
    </div>
  )
}

export default function ContactForm() {
  const [values, setValues] = useState<FormValues>(initialValues)
  const [errors, setErrors] = useState<FormErrors>({})
  const [status, setStatus] = useState<Status>('idle')
  const [feedback, setFeedback] = useState('')
  const [planeFlying, setPlaneFlying] = useState(false)

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const field = event.target.name as keyof FormValues
    const { value } = event.target
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => {
      const next = { ...current }
      delete next[field as FieldName]
      return next
    })
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status === 'sending') return

    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setStatus('idle')
      setFeedback('')
      return
    }

    // Hidden "website" field: real visitors never fill it, bots often do.
    if (values.website) {
      setValues(initialValues)
      setStatus('success')
      setFeedback("Thanks! Your message is on its way. I'll reply soon.")
      setPlaneFlying(true)
      return
    }

    if (Date.now() - lastSentAt() < COOLDOWN_MS) {
      setStatus('error')
      setFeedback('You just sent a message. Please wait a minute before sending another.')
      return
    }

    const serviceId = import.meta.env.VITE_APP_EMAILJS_SERVICE_ID
    const templateId = import.meta.env.VITE_APP_EMAILJS_TEMPLATE_ID
    const publicKey = import.meta.env.VITE_APP_EMAILJS_PUBLIC_KEY
    if (!serviceId || !templateId || !publicKey) {
      setStatus('error')
      setFeedback(`The form is not available right now. Please email me at ${profile.email}.`)
      return
    }

    setStatus('sending')
    setFeedback('')
    try {
      await send(
        serviceId,
        templateId,
        {
          name: values.name.trim(),
          email: values.email.trim(),
          title: values.title.trim(),
          message: values.message.trim(),
          time:
            new Date().toLocaleString('en-IN', {
              dateStyle: 'medium',
              timeStyle: 'short',
              timeZone: 'Asia/Kolkata',
            }) + ' IST',
        },
        { publicKey },
      )
      rememberSent()
      setValues(initialValues)
      setStatus('success')
      setFeedback("Thanks! Your message is on its way. I'll reply soon.")
      setPlaneFlying(true)
    } catch {
      setStatus('error')
      setFeedback(`Something went wrong sending your message. Please email me at ${profile.email}.`)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="relative space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label="Your name" error={errors.name}>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            maxLength={80}
            placeholder="Enter your name"
            value={values.name}
            onChange={handleChange}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? 'name-error' : undefined}
            className={inputClass}
          />
        </Field>
        <Field id="email" label="Your email" error={errors.email}>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={120}
            placeholder="abc@company.com"
            value={values.email}
            onChange={handleChange}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? 'email-error' : undefined}
            className={inputClass}
          />
        </Field>
      </div>

      <Field id="title" label="Subject" error={errors.title}>
        <input
          id="title"
          name="title"
          type="text"
          maxLength={120}
          placeholder="Enter the subject"
          value={values.title}
          onChange={handleChange}
          aria-invalid={errors.title ? true : undefined}
          aria-describedby={errors.title ? 'title-error' : undefined}
          className={inputClass}
        />
      </Field>

      <Field id="message" label="Message" error={errors.message}>
        <textarea
          id="message"
          name="message"
          rows={5}
          maxLength={2000}
          placeholder="Write your message here"
          value={values.message}
          onChange={handleChange}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? 'message-error' : undefined}
          className={`${inputClass} resize-y`}
        />
      </Field>

      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={values.website}
            onChange={handleChange}
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-4 pt-1">
        <button
          type="submit"
          disabled={status === 'sending'}
          className="magnetic-btn inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-ink-950 transition-all hover:bg-mist-300 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === 'sending' ? (
            <>
              <Loader2 size={17} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
              Sending…
            </>
          ) : (
            <>
              <Send size={17} aria-hidden="true" />
              Send message
            </>
          )}
        </button>

        <p
          role="status"
          aria-live="polite"
          className={status === 'error' ? 'text-sm text-rose-300' : 'sr-only'}
        >
          {feedback}
        </p>
      </div>

      <PaperPlane active={planeFlying} onDone={() => setPlaneFlying(false)} />
    </form>
  )
}