'use client'

import * as React from 'react'
import { useOrganizationList, useAuth } from '@clerk/nextjs'
import { useRouter, useSearchParams } from 'next/navigation'

function AcceptInvitationContent() {
  const { isSignedIn, isLoaded: authLoaded } = useAuth()
  const { isLoaded, setActive, userMemberships } = useOrganizationList({
    userMemberships: { pageSize: 20 },
  })
  const router = useRouter()
  const searchParams = useSearchParams()
  const [status, setStatus] = React.useState<'loading' | 'success' | 'error'>('loading')
  const [errorMsg, setErrorMsg] = React.useState('')

  React.useEffect(() => {
    if (!authLoaded) return

    if (!isSignedIn) {
      const ticket = searchParams.get('__clerk_ticket')
      router.replace(ticket ? `/sign-up?__clerk_ticket=${ticket}` : '/sign-up')
      return
    }

    if (!isLoaded || !setActive) return

    const memberships = userMemberships?.data ?? []

    if (memberships.length === 0) {
      router.replace('/create')
      return
    }

    setActive({ organization: memberships[0].organization.id })
      .then(() => {
        setStatus('success')
        router.replace('/')
      })
      .catch((err: unknown) => {
        setErrorMsg(err instanceof Error ? err.message : 'Something went wrong.')
        setStatus('error')
      })
  }, [authLoaded, isSignedIn, isLoaded, setActive, userMemberships, router, searchParams])

  return (
    <div className="text-center space-y-3">
      {status === 'loading' && (
        <>
          <div className="w-8 h-8 rounded-full border-2 border-[#6c47ff] border-t-transparent animate-spin mx-auto" />
          <p className="text-sm text-white/40">Setting up your workspace…</p>
        </>
      )}
      {status === 'success' && (
        <>
          <div className="w-8 h-8 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin mx-auto" />
          <p className="text-sm text-emerald-400">Joined! Redirecting…</p>
        </>
      )}
      {status === 'error' && (
        <div className="space-y-3">
          <p className="text-sm text-red-400">{errorMsg || 'Failed to accept invitation.'}</p>
          <button
            onClick={() => router.replace('/')}
            className="text-sm text-[#6c47ff] hover:text-[#8b6bff] transition-colors"
          >
            Go to dashboard
          </button>
        </div>
      )}
    </div>
  )
}

export default function AcceptInvitationPage() {
  return (
    <main className="min-h-screen bg-[#0a0a0f] flex items-center justify-center px-4">
      <React.Suspense
        fallback={
          <div className="text-center space-y-3">
            <div className="w-8 h-8 rounded-full border-2 border-[#6c47ff] border-t-transparent animate-spin mx-auto" />
            <p className="text-sm text-white/40">Setting up your workspace…</p>
          </div>
        }
      >
        <AcceptInvitationContent />
      </React.Suspense>
    </main>
  )
}