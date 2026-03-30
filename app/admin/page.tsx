'use client'

import * as React from 'react'
import { useUser, useOrganization } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function AdminPage() {
  const { user, isLoaded: userLoaded } = useUser()
  const { organization, membership, isLoaded: orgLoaded } = useOrganization()
  const router = useRouter()

  const isLoaded = userLoaded && orgLoaded
  const isAdmin = membership?.role === 'org:admin'

  // Redirect non-admins once data is loaded
  React.useEffect(() => {
    if (isLoaded && !isAdmin) {
      router.push('/dashboard')
    }
  }, [isLoaded, isAdmin, router])

  // Show loading state while checking permissions
  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="w-5 h-5 rounded-full border-2 border-[#6c47ff] border-t-transparent animate-spin" />
      </div>
    )
  }

  // Show loading during redirect (prevents flash of unauthorized content)
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="w-5 h-5 rounded-full border-2 border-[#6c47ff] border-t-transparent animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      {/* Ambient glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full bg-[#6c47ff]/[0.04] blur-[120px]" />
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#0a0a0f]/80 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#6c47ff] flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 2a8 8 0 100 16A8 8 0 0010 2zm0 14a6 6 0 110-12 6 6 0 010 12z" />
              </svg>
            </div>
            <span className="font-semibold text-sm text-white tracking-tight">MyApp Admin</span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="text-xs text-white/30 hover:text-white/60 transition-colors"
            >
              ← Back to Dashboard
            </Link>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.06]">
              <div className="w-5 h-5 rounded-full bg-[#6c47ff]/40 flex items-center justify-center text-xs text-white font-semibold">
                {(user?.firstName?.[0] ?? user?.emailAddresses[0]?.emailAddress?.[0] ?? 'U').toUpperCase()}
              </div>
              <span className="text-sm text-white/60 max-w-[8rem] truncate">
                {user?.firstName ?? user?.emailAddresses[0]?.emailAddress}
              </span>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-8 relative">
        {/* Admin Badge */}
        <div className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#6c47ff]/10 border border-[#6c47ff]/25">
          <svg className="w-4 h-4 text-[#6c47ff]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
          </svg>
          <span className="text-sm font-medium text-[#6c47ff]">Admin Access</span>
        </div>

        {/* Organization Info */}
        <div className="bg-[#111118] border border-white/[0.07] rounded-2xl p-6 mb-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#6c47ff]/20 flex items-center justify-center text-xl font-bold text-[#6c47ff] shrink-0">
              {organization?.name[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-semibold text-white">{organization?.name}</h1>
              {organization?.slug && (
                <p className="text-sm text-white/30 mt-1">/{organization.slug}</p>
              )}
              <p className="text-sm text-white/50 mt-3">
                You have full administrative access to manage this organization.
              </p>
            </div>
          </div>
        </div>

        {/* Admin Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Organization Settings */}
          <div className="bg-[#111118] border border-white/[0.07] rounded-2xl p-6 hover:border-white/[0.12] transition-all">
            <div className="w-10 h-10 rounded-xl bg-[#6c47ff]/10 flex items-center justify-center mb-4">
              <svg className="w-5 h-5 text-[#6c47ff]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-white mb-2">Organization Settings</h3>
            <p className="text-sm text-white/40 mb-4">
              Manage organization details, branding, and preferences.
            </p>
            <button className="text-sm text-[#6c47ff] hover:text-[#5a3ad9] font-medium transition-colors">
              Configure →
            </button>
          </div>

          {/* Member Management */}
          <div className="bg-[#111118] border border-white/[0.07] rounded-2xl p-6 hover:border-white/[0.12] transition-all">
            <div className="w-10 h-10 rounded-xl bg-[#6c47ff]/10 flex items-center justify-center mb-4">
              <svg className="w-5 h-5 text-[#6c47ff]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-white mb-2">Member Management</h3>
            <p className="text-sm text-white/40 mb-4">
              Add, remove, or change member roles and permissions.
            </p>
            <Link 
              href="/dashboard"
              className="text-sm text-[#6c47ff] hover:text-[#5a3ad9] font-medium transition-colors"
            >
              Manage Members →
            </Link>
          </div>

          {/* Billing & Subscription */}
          <div className="bg-[#111118] border border-white/[0.07] rounded-2xl p-6 hover:border-white/[0.12] transition-all">
            <div className="w-10 h-10 rounded-xl bg-[#6c47ff]/10 flex items-center justify-center mb-4">
              <svg className="w-5 h-5 text-[#6c47ff]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-white mb-2">Billing & Subscription</h3>
            <p className="text-sm text-white/40 mb-4">
              View invoices, update payment methods, and manage plans.
            </p>
            <button className="text-sm text-[#6c47ff] hover:text-[#5a3ad9] font-medium transition-colors">
              View Billing →
            </button>
          </div>

          {/* Security & Access */}
          <div className="bg-[#111118] border border-white/[0.07] rounded-2xl p-6 hover:border-white/[0.12] transition-all">
            <div className="w-10 h-10 rounded-xl bg-[#6c47ff]/10 flex items-center justify-center mb-4">
              <svg className="w-5 h-5 text-[#6c47ff]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-white mb-2">Security & Access</h3>
            <p className="text-sm text-white/40 mb-4">
              Configure authentication, SSO, and security policies.
            </p>
            <button className="text-sm text-[#6c47ff] hover:text-[#5a3ad9] font-medium transition-colors">
              Security Settings →
            </button>
          </div>

          {/* Analytics & Reports */}
          <div className="bg-[#111118] border border-white/[0.07] rounded-2xl p-6 hover:border-white/[0.12] transition-all">
            <div className="w-10 h-10 rounded-xl bg-[#6c47ff]/10 flex items-center justify-center mb-4">
              <svg className="w-5 h-5 text-[#6c47ff]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-white mb-2">Analytics & Reports</h3>
            <p className="text-sm text-white/40 mb-4">
              View usage statistics, activity logs, and reports.
            </p>
            <button className="text-sm text-[#6c47ff] hover:text-[#5a3ad9] font-medium transition-colors">
              View Analytics →
            </button>
          </div>

          {/* API & Integrations */}
          <div className="bg-[#111118] border border-white/[0.07] rounded-2xl p-6 hover:border-white/[0.12] transition-all">
            <div className="w-10 h-10 rounded-xl bg-[#6c47ff]/10 flex items-center justify-center mb-4">
              <svg className="w-5 h-5 text-[#6c47ff]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-white mb-2">API & Integrations</h3>
            <p className="text-sm text-white/40 mb-4">
              Manage API keys, webhooks, and third-party integrations.
            </p>
            <button className="text-sm text-[#6c47ff] hover:text-[#5a3ad9] font-medium transition-colors">
              Manage APIs →
            </button>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="mt-6 bg-red-500/5 border border-red-500/20 rounded-2xl p-6">
          <h2 className="text-base font-semibold text-red-400 mb-2 flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            Danger Zone
          </h2>
          <p className="text-sm text-white/40 mb-4">
            Irreversible actions that affect your entire organization.
          </p>
          <button className="px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium hover:bg-red-500/20 transition-all">
            Delete Organization
          </button>
        </div>
      </div>
    </div>
  )
}