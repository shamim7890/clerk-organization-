'use client'

import * as React from 'react'
import { useUser, useOrganization, useOrganizationList, useClerk } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

type OrgRole = 'org:admin' | 'org:member'

export default function DashboardPage() {
  const { user, isLoaded: userLoaded } = useUser()
  const { organization, membership, memberships, isLoaded: orgLoaded } = useOrganization({
    memberships: { pageSize: 20 },
  })
  const { userMemberships, setActive, isLoaded: listLoaded } = useOrganizationList({
    userMemberships: { pageSize: 20 },
  })
  const { signOut } = useClerk()
  const router = useRouter()

  const [inviteEmail, setInviteEmail] = React.useState('')
  const [inviteRole, setInviteRole] = React.useState<OrgRole>('org:member')
  const [isInviting, setIsInviting] = React.useState(false)
  const [inviteError, setInviteError] = React.useState('')
  const [inviteSuccess, setInviteSuccess] = React.useState('')
  const [switchingOrgId, setSwitchingOrgId] = React.useState<string | null>(null)

  const isLoaded = userLoaded && orgLoaded && listLoaded

  const handleInvite = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault()
  if (!organization || !inviteEmail.trim()) return
  setIsInviting(true)
  setInviteError('')
  setInviteSuccess('')

  try {
    const res = await fetch('/api/invite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        emailAddress: inviteEmail.trim(),
        role: inviteRole,
      }),
    })

    const data = await res.json()

    if (!res.ok) throw new Error(data.error)

    setInviteSuccess(`Invitation sent to ${inviteEmail}`)
    setInviteEmail('')
  } catch (err: unknown) {
    setInviteError(err instanceof Error ? err.message : 'Failed to send invitation.')
  } finally {
    setIsInviting(false)
  }
}

    const handleSwitchOrg = async (orgId: string) => {
    if (!setActive) return  // ← add this guard
    setSwitchingOrgId(orgId)
    try {
        await setActive({ organization: orgId })
    } finally {
        setSwitchingOrgId(null)
    }
    }

  const handleSignOut = async () => {
    await signOut()
    router.push('/sign-in')
  }

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="w-5 h-5 rounded-full border-2 border-[#6c47ff] border-t-transparent animate-spin" />
      </div>
    )
  }

  const memberList = memberships?.data ?? []
  const orgList = userMemberships?.data ?? []
  const isAdmin = membership?.role === 'org:admin'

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
            <span className="font-semibold text-sm text-white tracking-tight">MyApp</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.06]">
              <div className="w-5 h-5 rounded-full bg-[#6c47ff]/40 flex items-center justify-center text-xs text-white font-semibold">
                {(user?.firstName?.[0] ?? user?.emailAddresses[0]?.emailAddress?.[0] ?? 'U').toUpperCase()}
              </div>
              <span className="text-sm text-white/60 max-w-[8rem] truncate">
                {user?.firstName ?? user?.emailAddresses[0]?.emailAddress}
              </span>
            </div>
            <button
              onClick={handleSignOut}
              className="text-xs text-white/30 hover:text-white/60 transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left column — Organizations list */}
          <div className="lg:col-span-1 space-y-3">
            <p className="text-xs font-medium text-white/40 uppercase tracking-widest mb-4">
              Organizations
            </p>

            {orgList.length === 0 ? (
              <p className="text-sm text-white/25 px-1">No organizations yet.</p>
            ) : (
              orgList.map(({ organization: org }) => {
                const isActive = organization?.id === org.id
                return (
                  <button
                    key={org.id}
                    onClick={() => !isActive && handleSwitchOrg(org.id)}
                    disabled={isActive || switchingOrgId === org.id}
                    className={`w-full text-left flex items-center gap-3 px-4 py-3 rounded-xl border transition-all ${
                      isActive
                        ? 'bg-[#6c47ff]/10 border-[#6c47ff]/30 cursor-default'
                        : 'bg-white/[0.03] border-white/[0.06] hover:bg-white/[0.06] hover:border-white/[0.10]'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-[#6c47ff]/20 flex items-center justify-center text-sm font-bold text-[#6c47ff] shrink-0">
                      {org.name[0].toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{org.name}</p>
                      {org.slug && (
                        <p className="text-xs text-white/30 truncate">/{org.slug}</p>
                      )}
                    </div>
                    {isActive && (
                      <div className="w-1.5 h-1.5 rounded-full bg-[#6c47ff] shrink-0" />
                    )}
                    {switchingOrgId === org.id && (
                      <div className="w-3.5 h-3.5 rounded-full border border-[#6c47ff] border-t-transparent animate-spin shrink-0" />
                    )}
                  </button>
                )
              })
            )}

            <Link
              href="/create-organization"
              className="flex items-center gap-2 w-full px-4 py-3 rounded-xl border border-dashed border-white/[0.10] text-white/30 hover:text-white/60 hover:border-white/20 transition-all text-sm mt-1"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              New organization
            </Link>
          </div>

          {/* Right column — Active org details */}
          <div className="lg:col-span-2 space-y-5">
            {!organization ? (
              <div className="bg-[#111118] border border-white/[0.07] rounded-2xl p-12 flex flex-col items-center justify-center text-center">
                <div className="w-14 h-14 rounded-2xl bg-[#6c47ff]/10 border border-[#6c47ff]/20 flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-[#6c47ff]/50" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">No organization selected</h3>
                <p className="text-sm text-white/30 mb-6 max-w-xs">
                  Create a new organization or select one from the left to get started.
                </p>
                <Link
                  href="/create-organization"
                  className="inline-flex items-center gap-2 bg-[#6c47ff] hover:bg-[#5a3ad9] text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-[#6c47ff]/20"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                  Create organization
                </Link>
              </div>
            ) : (
              <>
                {/* Org header card */}
                <div className="bg-[#111118] border border-white/[0.07] rounded-2xl p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#6c47ff]/20 flex items-center justify-center text-xl font-bold text-[#6c47ff] shrink-0">
                      {organization.name[0].toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h1 className="text-xl font-semibold text-white">{organization.name}</h1>
                      {organization.slug && (
                        <p className="text-sm text-white/30 mt-0.5">/{organization.slug}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 mt-3">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.06] text-xs text-white/40">
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          {memberList.length} member{memberList.length !== 1 ? 's' : ''}
                        </span>
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg border text-xs capitalize ${
                          isAdmin
                            ? 'bg-[#6c47ff]/10 border-[#6c47ff]/25 text-[#6c47ff]'
                            : 'bg-white/[0.04] border-white/[0.06] text-white/40'
                        }`}>
                          {membership?.role?.replace('org:', '') ?? 'member'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Invite member — admins only */}
                {isAdmin && (
                  <div className="bg-[#111118] border border-white/[0.07] rounded-2xl p-6">
                    <h2 className="text-sm font-semibold text-white mb-1">Invite member</h2>
                    <p className="text-xs text-white/30 mb-5">
                      Send an invitation to add someone to this organization.
                    </p>

                    {inviteError && (
                      <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                        {inviteError}
                      </div>
                    )}
                    {inviteSuccess && (
                      <div className="mb-4 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-center gap-2">
                        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                        {inviteSuccess}
                      </div>
                    )}

                    <form onSubmit={handleInvite} className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="email"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        placeholder="colleague@example.com"
                        required
                        className="flex-1 bg-white/[0.04] border border-white/[0.08] text-white rounded-xl px-4 py-2.5 text-sm placeholder:text-white/20 focus:outline-none focus:border-[#6c47ff]/60 focus:bg-white/[0.06] transition-all"
                      />
                      <select
                        value={inviteRole}
                        onChange={(e) => setInviteRole(e.target.value as OrgRole)}
                        className="bg-white/[0.04] border border-white/[0.08] text-white/70 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#6c47ff]/60 transition-all"
                      >
                        <option value="org:member" className="bg-[#111118]">Member</option>
                        <option value="org:admin" className="bg-[#111118]">Admin</option>
                      </select>
                      <button
                        type="submit"
                        disabled={isInviting || !inviteEmail.trim()}
                        className="bg-[#6c47ff] hover:bg-[#5a3ad9] disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-all whitespace-nowrap shadow-lg shadow-[#6c47ff]/20"
                      >
                        {isInviting ? 'Sending…' : 'Send invite'}
                      </button>
                    </form>
                  </div>
                )}

                {/* Members list */}
                <div className="bg-[#111118] border border-white/[0.07] rounded-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-white/[0.06] flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-white">Members</h2>
                    <span className="text-xs text-white/25">{memberList.length}</span>
                  </div>

                  <div className="divide-y divide-white/[0.04]">
                    {memberList.length === 0 ? (
                      <div className="px-6 py-10 text-center text-sm text-white/25">
                        No members found.
                      </div>
                    ) : (
                      memberList.map((member) => {
                        const firstName = member.publicUserData?.firstName
                        const lastName = member.publicUserData?.lastName
                        const identifier = member.publicUserData?.identifier
                        const displayName =
                          firstName && lastName
                            ? `${firstName} ${lastName}`
                            : firstName ?? identifier ?? 'Unknown'
                        const initial = (firstName?.[0] ?? identifier?.[0] ?? '?').toUpperCase()
                        const isCurrentUser = user?.id === member.publicUserData?.userId

                        return (
                          <div key={member.id} className="flex items-center gap-3 px-6 py-3.5">
                            <div className="w-8 h-8 rounded-full bg-[#6c47ff]/20 flex items-center justify-center text-sm font-semibold text-[#6c47ff] shrink-0">
                              {initial}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="text-sm text-white font-medium truncate">{displayName}</p>
                                {isCurrentUser && (
                                  <span className="text-[10px] text-white/25 border border-white/[0.08] px-1.5 py-0.5 rounded-md">
                                    you
                                  </span>
                                )}
                              </div>
                              {identifier && (
                                <p className="text-xs text-white/30 truncate">{identifier}</p>
                              )}
                            </div>
                            <span className={`text-xs px-2.5 py-1 rounded-lg border capitalize shrink-0 ${
                              member.role === 'org:admin'
                                ? 'bg-[#6c47ff]/10 border-[#6c47ff]/25 text-[#6c47ff]'
                                : 'bg-white/[0.04] border-white/[0.06] text-white/30'
                            }`}>
                              {member.role?.replace('org:', '') ?? 'member'}
                            </span>
                          </div>
                        )
                      })
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}