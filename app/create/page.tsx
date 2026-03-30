'use client'

import * as React from 'react'
import { useOrganizationList } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function CreateOrganizationPage() {
  const { isLoaded, createOrganization, setActive } = useOrganizationList()
  const [name, setName] = React.useState('')
  const [slug, setSlug] = React.useState('')
  const [slugTouched, setSlugTouched] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [error, setError] = React.useState('')
  const router = useRouter()

  const generateSlug = (value: string) =>
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setName(value)
    if (!slugTouched) setSlug(generateSlug(value))
  }

  const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSlugTouched(true)
    setSlug(generateSlug(e.target.value))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!isLoaded) return
    setIsSubmitting(true)
    setError('')

    try {
      const organization = await createOrganization({ name, slug: slug || undefined })
      await setActive({ organization: organization.id })
      router.push('/')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create organization. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#0a0a0f] flex items-center justify-center px-4">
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
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>

          <div className="mb-7">
            <h1 className="text-2xl font-semibold text-white tracking-tight mb-1">Create an organization</h1>
            <p className="text-sm text-white/40">Set up a workspace for your team</p>
          </div>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="name" className="block text-xs font-medium text-white/50 uppercase tracking-widest">
                Organization Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={name}
                onChange={handleNameChange}
                placeholder="Acme Inc."
                required
                className="w-full bg-white/[0.04] border border-white/[0.08] text-white rounded-xl px-4 py-3.5 text-sm placeholder:text-white/20 focus:outline-none focus:border-[#6c47ff]/60 focus:bg-white/[0.06] transition-all"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="slug" className="block text-xs font-medium text-white/50 uppercase tracking-widest">
                URL Slug{' '}
                <span className="normal-case text-white/25 tracking-normal font-normal">— optional</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-white/25 select-none pointer-events-none">
                  myapp.com/
                </span>
                <input
                  id="slug"
                  name="slug"
                  type="text"
                  value={slug}
                  onChange={handleSlugChange}
                  placeholder="acme-inc"
                  className="w-full bg-white/[0.04] border border-white/[0.08] text-white rounded-xl pl-[6.5rem] pr-4 py-3.5 text-sm placeholder:text-white/20 focus:outline-none focus:border-[#6c47ff]/60 focus:bg-white/[0.06] transition-all"
                />
              </div>
              <p className="text-xs text-white/25 pl-1">Lowercase letters, numbers, and hyphens only</p>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !name.trim()}
              className="w-full mt-2 bg-[#6c47ff] hover:bg-[#5a3ad9] disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium rounded-xl py-3.5 transition-all duration-150 text-sm shadow-lg shadow-[#6c47ff]/20"
            >
              {isSubmitting ? 'Creating…' : 'Create organization'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-white/[0.06] text-center">
            <p className="text-sm text-white/30">
              Already part of a team?{' '}
              <Link href="/" className="text-[#6c47ff] hover:text-[#8b6bff] transition-colors font-medium">
                Back to dashboard
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}