'use client'

import * as React from 'react'
import { useSignUp } from '@clerk/nextjs'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

export default function SignUpPage() {
  const { isLoaded, signUp, setActive } = useSignUp()
  const [emailAddress, setEmailAddress] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [verifying, setVerifying] = React.useState(false)
  const [code, setCode] = React.useState('')
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [error, setError] = React.useState('')
  const [ticketProcessing, setTicketProcessing] = React.useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const ticket = searchParams.get('__clerk_ticket')
  const isInvitation = !!ticket

  // Auto-process ticket to extract email — does NOT set password yet
  React.useEffect(() => {
    if (!isLoaded || !ticket || ticketProcessing) return
    setTicketProcessing(true)

    const processTicket = async () => {
      try {
        const attempt = await signUp.create({
          strategy: 'ticket',
          ticket,
        })

        if (attempt.status === 'complete') {
          // No password required — directly complete
          await setActive({ session: attempt.createdSessionId })
          router.replace('/accept-invitation')
        } else if (attempt.status === 'missing_requirements') {
          // Password required — show the form with pre-filled email
          setEmailAddress(attempt.emailAddress ?? '')
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Invalid or expired invitation.')
      }
    }

    processTicket()
  }, [isLoaded, ticket])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!isLoaded || !signUp) return
    setIsSubmitting(true)
    setError('')

    try {
      if (isInvitation && ticket) {
        // ✅ Ticket was already consumed in processTicket()
        // Use signUp.update() to add password to the existing attempt
        // NOT signUp.create() — that would try to reuse the spent ticket
        const attempt = await signUp.update({ password })

        if (attempt.status === 'complete') {
          await setActive({ session: attempt.createdSessionId })
          router.replace('/accept-invitation')
          return
        }

        if (attempt.status === 'missing_requirements') {
          await signUp.prepareEmailAddressVerification({ strategy: 'email_code' })
          setVerifying(true)
          return
        }
      } else {
        // Normal signup — create a fresh attempt
        await signUp.create({ emailAddress, password })
        await signUp.prepareEmailAddressVerification({ strategy: 'email_code' })
        setVerifying(true)
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleVerify = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!isLoaded || !signUp) return
    setIsSubmitting(true)
    setError('')

    try {
      const attempt = await signUp.attemptEmailAddressVerification({ code })

      if (attempt.status === 'complete') {
        await setActive({ session: attempt.createdSessionId })
        router.replace(isInvitation ? '/accept-invitation' : '/create-organization')
      } else {
        setError('Verification failed. Please check your code and try again.')
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Invalid code. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // ── Early return 1: processing invitation ticket ──────────────────────────
  // processTicket() useEffect fires while THIS state is active,
  // so the captcha div MUST be present here in the DOM
  if (isInvitation && !error && emailAddress === '') {
    return (
      <main className="min-h-screen bg-[#0a0a0f] flex items-center justify-center px-4">
        {/* ✅ Captcha div present so signUp.create() can find it */}
        <div id="clerk-captcha" className="hidden" />
        <div className="text-center space-y-3">
          <div className="w-8 h-8 rounded-full border-2 border-[#6c47ff] border-t-transparent animate-spin mx-auto" />
          <p className="text-sm text-white/40">Processing invitation…</p>
        </div>
      </main>
    )
  }

  // ── Early return 2: email verification code screen ────────────────────────
  if (verifying) {
    return (
      <main className="min-h-screen bg-[#0a0a0f] flex items-center justify-center px-4">
        {/* ✅ Captcha div present for safety */}
        <div id="clerk-captcha" className="hidden" />

        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-[#6c47ff]/[0.06] blur-[120px]" />
        </div>

        <div className="w-full max-w-md relative">
          <div className="text-center mb-8">
            <Link href="/" className="inline-flex items-center gap-2 text-white/80 hover:text-white transition-colors">
              <div className="w-8 h-8 rounded-lg bg-[#6c47ff] flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 2a8 8 0 100 16A8 8 0 0010 2zm0 14a6 6 0 110-12 6 6 0 010 12z" />
                </svg>
              </div>
              <span className="font-semibold text-sm tracking-tight">MyApp</span>
            </Link>
          </div>

          <div className="bg-[#111118] border border-white/[0.07] rounded-2xl p-8 shadow-2xl shadow-black/60">
            <div className="w-12 h-12 rounded-xl bg-[#6c47ff]/15 border border-[#6c47ff]/30 flex items-center justify-center mb-6">
              <svg className="w-5 h-5 text-[#6c47ff]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>

            <h1 className="text-2xl font-semibold text-white tracking-tight mb-1">
              Verify your email
            </h1>
            <p className="text-sm text-white/40 mb-8">
              We sent a code to{' '}
              <span className="text-white/60 font-medium">{emailAddress}</span>
            </p>

            {error && (
              <div className="mb-5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleVerify} className="space-y-5">
              <div className="space-y-2">
                <label
                  htmlFor="code"
                  className="block text-xs font-medium text-white/50 uppercase tracking-widest"
                >
                  Verification Code
                </label>
                <input
                  id="code"
                  name="code"
                  type="text"
                  inputMode="numeric"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="000000"
                  maxLength={6}
                  className="w-full bg-white/[0.04] border border-white/[0.08] text-white text-center text-xl font-mono tracking-[0.5em] rounded-xl px-4 py-3.5 placeholder:text-white/20 focus:outline-none focus:border-[#6c47ff]/60 focus:bg-white/[0.06] transition-all"
                />
              </div>
              <button
                type="submit"
                disabled={isSubmitting || code.length < 6}
                className="w-full bg-[#6c47ff] hover:bg-[#5a3ad9] disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium rounded-xl py-3.5 transition-all duration-150 text-sm shadow-lg shadow-[#6c47ff]/20"
              >
                {isSubmitting ? 'Verifying…' : 'Verify & Create Account'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-white/30">
              Didn&apos;t receive a code?{' '}
              <button
                type="button"
                onClick={async () => {
                  if (!signUp) return
                  await signUp.prepareEmailAddressVerification({ strategy: 'email_code' })
                }}
                className="text-[#6c47ff] hover:text-[#8b6bff] transition-colors font-medium"
              >
                Resend
              </button>
            </p>
          </div>
        </div>
      </main>
    )
  }

  // ── Main sign-up / invitation form ────────────────────────────────────────
  return (
    <main className="min-h-screen bg-[#0a0a0f] flex items-center justify-center px-4">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-[#6c47ff]/[0.06] blur-[120px]" />
      </div>

      <div className="w-full max-w-md relative">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-white/80 hover:text-white transition-colors"
          >
            <div className="w-8 h-8 rounded-lg bg-[#6c47ff] flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 2a8 8 0 100 16A8 8 0 0010 2zm0 14a6 6 0 110-12 6 6 0 010 12z" />
              </svg>
            </div>
            <span className="font-semibold text-sm tracking-tight">MyApp</span>
          </Link>
        </div>

        {/* Card */}
        <div className="bg-[#111118] border border-white/[0.07] rounded-2xl p-8 shadow-2xl shadow-black/60">
          <div className="mb-7">
            {isInvitation ? (
              <>
                <h1 className="text-2xl font-semibold text-white tracking-tight mb-1">
                  You&apos;re invited!
                </h1>
                <p className="text-sm text-white/40">Set a password to join your team</p>
              </>
            ) : (
              <>
                <h1 className="text-2xl font-semibold text-white tracking-tight mb-1">
                  Create an account
                </h1>
                <p className="text-sm text-white/40">Get started — it&apos;s free</p>
              </>
            )}
          </div>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email — editable for normal signup, read-only for invitation */}
            {!isInvitation ? (
              <div className="space-y-2">
                <label
                  htmlFor="email"
                  className="block text-xs font-medium text-white/50 uppercase tracking-widest"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={emailAddress}
                  onChange={(e) => setEmailAddress(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full bg-white/[0.04] border border-white/[0.08] text-white rounded-xl px-4 py-3.5 text-sm placeholder:text-white/20 focus:outline-none focus:border-[#6c47ff]/60 focus:bg-white/[0.06] transition-all"
                />
              </div>
            ) : emailAddress ? (
              <div className="space-y-2">
                <label className="block text-xs font-medium text-white/50 uppercase tracking-widest">
                  Email Address
                </label>
                <div className="w-full bg-white/[0.02] border border-white/[0.05] text-white/40 rounded-xl px-4 py-3.5 text-sm">
                  {emailAddress}
                </div>
              </div>
            ) : null}

            <div className="space-y-2">
              <label
                htmlFor="password"
                className="block text-xs font-medium text-white/50 uppercase tracking-widest"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                name="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={8}
                className="w-full bg-white/[0.04] border border-white/[0.08] text-white rounded-xl px-4 py-3.5 text-sm placeholder:text-white/20 focus:outline-none focus:border-[#6c47ff]/60 focus:bg-white/[0.06] transition-all"
              />
              <p className="text-xs text-white/25 pl-1">Must be at least 8 characters</p>
            </div>

            {/*
              ✅ CAPTCHA FIX: Always in the DOM across every render state.
              Hidden via CSS for invitation flows — Clerk just needs the
              element present when signUp.create() is called.
            */}
            <div
              id="clerk-captcha"
              data-cl-theme="dark"
              className={isInvitation ? 'hidden' : ''}
            />

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 bg-[#6c47ff] hover:bg-[#5a3ad9] disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium rounded-xl py-3.5 transition-all duration-150 text-sm shadow-lg shadow-[#6c47ff]/20"
            >
              {isSubmitting
                ? 'Creating account…'
                : isInvitation
                ? 'Join organization'
                : 'Create account'}
            </button>
          </form>

          {!isInvitation && (
            <>
              <p className="mt-4 text-center text-xs text-white/25 leading-relaxed">
                By continuing, you agree to our{' '}
                <Link
                  href="/terms"
                  className="text-white/40 hover:text-white/60 transition-colors underline underline-offset-2"
                >
                  Terms
                </Link>{' '}
                and{' '}
                <Link
                  href="/privacy"
                  className="text-white/40 hover:text-white/60 transition-colors underline underline-offset-2"
                >
                  Privacy Policy
                </Link>
              </p>
              <div className="mt-6 pt-6 border-t border-white/[0.06] text-center">
                <p className="text-sm text-white/30">
                  Already have an account?{' '}
                  <Link
                    href="/sign-in"
                    className="text-[#6c47ff] hover:text-[#8b6bff] transition-colors font-medium"
                  >
                    Sign in
                  </Link>
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  )
}