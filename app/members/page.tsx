'use client'

import * as React from 'react'
import { useUser, useOrganization } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function MembersPage() {
  const { user, isLoaded: userLoaded } = useUser()
  const { organization, membership, isLoaded: orgLoaded } = useOrganization()
  const router = useRouter()

  const isLoaded = userLoaded && orgLoaded
  const isMember = membership?.role === 'org:member'

  // Redirect non-members (including admins) once data is loaded
  React.useEffect(() => {
    if (isLoaded && !isMember) {
      router.push('/dashboard')
    }
  }, [isLoaded, isMember, router])

  // Show loading state while checking permissions
  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="w-5 h-5 rounded-full border-2 border-[#6c47ff] border-t-transparent animate-spin" />
      </div>
    )
  }

  // Show loading during redirect (prevents flash of unauthorized content)
  if (!isMember) {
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
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full bg-emerald-500/[0.04] blur-[120px]" />
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#0a0a0f]/80 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 2a8 8 0 100 16A8 8 0 0010 2zm0 14a6 6 0 110-12 6 6 0 010 12z" />
              </svg>
            </div>
            <span className="font-semibold text-sm text-white tracking-tight">MyApp Members</span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="text-xs text-white/30 hover:text-white/60 transition-colors"
            >
              ← Back to Dashboard
            </Link>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.06]">
              <div className="w-5 h-5 rounded-full bg-emerald-500/40 flex items-center justify-center text-xs text-white font-semibold">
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
        {/* Member Badge */}
        <div className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25">
          <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <span className="text-sm font-medium text-emerald-400">Member Access</span>
        </div>

        {/* Organization Info */}
        <div className="bg-[#111118] border border-white/[0.07] rounded-2xl p-6 mb-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center text-xl font-bold text-emerald-400 shrink-0">
              {organization?.name[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-semibold text-white">{organization?.name}</h1>
              {organization?.slug && (
                <p className="text-sm text-white/30 mt-1">/{organization.slug}</p>
              )}
              <p className="text-sm text-white/50 mt-3">
                Welcome to the members area. Access your workspace and collaborate with your team.
              </p>
            </div>
          </div>
        </div>

        {/* Member Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* My Tasks */}
          <div className="bg-[#111118] border border-white/[0.07] rounded-2xl p-6 hover:border-white/[0.12] transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4">
              <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-white mb-2">My Tasks</h3>
            <p className="text-sm text-white/40 mb-4">
              View and manage your assigned tasks and to-dos.
            </p>
            <div className="flex items-center justify-between">
              <button className="text-sm text-emerald-400 hover:text-emerald-300 font-medium transition-colors">
                View Tasks →
              </button>
              <span className="text-xs bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded-md">
                12 active
              </span>
            </div>
          </div>

          {/* Team Projects */}
          <div className="bg-[#111118] border border-white/[0.07] rounded-2xl p-6 hover:border-white/[0.12] transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4">
              <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-white mb-2">Team Projects</h3>
            <p className="text-sm text-white/40 mb-4">
              Collaborate on shared projects with your team.
            </p>
            <div className="flex items-center justify-between">
              <button className="text-sm text-emerald-400 hover:text-emerald-300 font-medium transition-colors">
                Browse Projects →
              </button>
              <span className="text-xs bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded-md">
                5 projects
              </span>
            </div>
          </div>

          {/* Documents */}
          <div className="bg-[#111118] border border-white/[0.07] rounded-2xl p-6 hover:border-white/[0.12] transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4">
              <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-white mb-2">Documents</h3>
            <p className="text-sm text-white/40 mb-4">
              Access shared files and documentation.
            </p>
            <button className="text-sm text-emerald-400 hover:text-emerald-300 font-medium transition-colors">
              Open Library →
            </button>
          </div>

          {/* Team Chat */}
          <div className="bg-[#111118] border border-white/[0.07] rounded-2xl p-6 hover:border-white/[0.12] transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4">
              <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-white mb-2">Team Chat</h3>
            <p className="text-sm text-white/40 mb-4">
              Communicate with your team in real-time.
            </p>
            <div className="flex items-center justify-between">
              <button className="text-sm text-emerald-400 hover:text-emerald-300 font-medium transition-colors">
                Open Chat →
              </button>
              <span className="text-xs bg-red-500/10 text-red-400 px-2 py-1 rounded-md">
                3 unread
              </span>
            </div>
          </div>

          {/* Calendar */}
          <div className="bg-[#111118] border border-white/[0.07] rounded-2xl p-6 hover:border-white/[0.12] transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4">
              <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-white mb-2">Calendar</h3>
            <p className="text-sm text-white/40 mb-4">
              View team events and schedule meetings.
            </p>
            <button className="text-sm text-emerald-400 hover:text-emerald-300 font-medium transition-colors">
              View Calendar →
            </button>
          </div>

          {/* My Profile */}
          <div className="bg-[#111118] border border-white/[0.07] rounded-2xl p-6 hover:border-white/[0.12] transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4">
              <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-white mb-2">My Profile</h3>
            <p className="text-sm text-white/40 mb-4">
              Update your personal information and preferences.
            </p>
            <button className="text-sm text-emerald-400 hover:text-emerald-300 font-medium transition-colors">
              Edit Profile →
            </button>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="mt-6 bg-[#111118] border border-white/[0.07] rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/[0.06] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Recent Activity</h2>
            <span className="text-xs text-white/25">Last 7 days</span>
          </div>

          <div className="divide-y divide-white/[0.04]">
            {/* Activity Item 1 */}
            <div className="px-6 py-4 flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white">Completed task: <span className="text-white/60">Update marketing deck</span></p>
                <p className="text-xs text-white/25 mt-1">2 hours ago</p>
              </div>
            </div>

            {/* Activity Item 2 */}
            <div className="px-6 py-4 flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white">Commented on: <span className="text-white/60">Q4 Planning Document</span></p>
                <p className="text-xs text-white/25 mt-1">Yesterday</p>
              </div>
            </div>

            {/* Activity Item 3 */}
            <div className="px-6 py-4 flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white">Joined project: <span className="text-white/60">Website Redesign</span></p>
                <p className="text-xs text-white/25 mt-1">3 days ago</p>
              </div>
            </div>

            {/* Activity Item 4 */}
            <div className="px-6 py-4 flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-orange-500/10 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white">Uploaded file: <span className="text-white/60">brand-guidelines.pdf</span></p>
                <p className="text-xs text-white/25 mt-1">5 days ago</p>
              </div>
            </div>
          </div>
        </div>

        {/* Info Banner */}
        <div className="mt-6 bg-blue-500/5 border border-blue-500/20 rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-blue-400 mb-1">Member Workspace</h3>
              <p className="text-sm text-white/60">
                This is your personal member workspace. For advanced features and admin controls, please contact your organization administrator.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}