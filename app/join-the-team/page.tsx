'use client'

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Footer } from '@/components/layout/Footer'
import { TopAnnouncementBar } from '@/components/layout/TopAnnouncementBar'
import { ApplicationForm } from '@/components/careers/ApplicationForm'
import { CAREER_ROLES, getCareerRoleBySlug, type CareerRole } from '@/lib/careers/roles'

function RoleIcon({ kind }: { kind: CareerRole['iconKind'] }) {
  if (kind === 'pen') {
    return (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-[#191919]">
        <path d="M12 19l7-7 3 3-7 7-3-3z" />
        <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L11 18l7-5z" />
        <path d="M2 2l7.586 7.586" />
        <circle cx="11" cy="11" r="2" />
      </svg>
    )
  }

  if (kind === 'video') {
    return (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-[#191919]">
        <polygon points="23 7 16 12 23 17 23 7" />
        <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
      </svg>
    )
  }

  if (kind === 'sparkles') {
    return (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-[#191919]">
        <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
        <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
        <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
        <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.992 6.012 17.461 2 12 2z" />
      </svg>
    )
  }

  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-[#191919]">
      <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
      <line x1="7" y1="2" x2="7" y2="22" />
      <line x1="17" y1="2" x2="17" y2="22" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <polygon points="10 8 16 12 10 16 10 8" fill="currentColor" />
    </svg>
  )
}

function JoinTheTeamContent() {
  const searchParams = useSearchParams()
  const [selectedJob, setSelectedJob] = useState<CareerRole | null>(null)
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null)

  useEffect(() => {
    const roleParam = searchParams.get('role')
    if (roleParam) {
      const matched = getCareerRoleBySlug(roleParam)
      if (matched) setSelectedJob(matched)
    }
  }, [searchParams])

  async function handleCopyLink(slug: string) {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://www.menew.studio'
    const shareUrl = `${origin}/join-the-team/${slug}`
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopiedSlug(slug)
      setTimeout(() => setCopiedSlug(null), 2000)
    } catch {
      // Fallback ignored if clipboard unavailable
    }
  }

  return (
    <div className="min-h-screen bg-white flex flex-col justify-between">
      {/* ── Top Navbar ── */}
      <header className="sticky top-0 z-40 bg-white">
        <TopAnnouncementBar />
        <div className="border-b border-[#EDEDED] py-3.5">
          <div className="max-w-[1340px] mx-auto px-4 sm:px-8 xl:px-10 flex items-center justify-between">
            <Link href="/" className="inline-block shrink-0">
              <div className="h-[39px] w-[150px] overflow-hidden relative" aria-label="Menew">
                <div
                  style={{
                    position: 'absolute',
                    width: '167.91px',
                    height: '165.83px',
                    left: '-8.955px',
                    top: '-63.414px',
                    backgroundImage: "url('/images/logo.png')",
                    backgroundSize: '100% 100%',
                  }}
                />
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-8">
              <Link
                href="/about"
                className="font-inter text-[15px] text-[#191919] hover:text-[#2952E1] transition-colors"
              >
                About
              </Link>
              <Link
                href="/services"
                className="font-inter text-[15px] text-[#191919] hover:text-[#2952E1] transition-colors"
              >
                Services
              </Link>
              <Link
                href="/contact"
                className="font-inter text-[15px] text-[#191919] hover:text-[#2952E1] transition-colors"
              >
                Contact
              </Link>
              <Link
                href="/join-the-team"
                className="font-inter text-[15px] font-medium text-[#2952E1] transition-colors"
              >
                Join the Team
              </Link>
            </nav>

            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="rounded-full bg-[#E8EFFF] text-[#2952E1] font-inter font-medium text-[14px] px-6 py-2.5 hover:bg-[#d5e2ff] transition-all"
              >
                Login
              </Link>
              <Link
                href="/order"
                className="rounded-full bg-[#2952E1] hover:bg-[#1e42c7] text-white font-inter font-medium text-[14px] px-6 py-2.5 shadow-[0_4px_14px_0_rgba(41,82,225,0.3)] transition-all"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* ── Main Join the Team Content ── */}
      <main className="flex-1 w-full pb-20">
        {/* Hero Section */}
        <section className="pt-16 pb-12 sm:pt-20 sm:pb-16 text-center max-w-[1340px] mx-auto px-4 sm:px-8 xl:px-10">
          <h1 className="font-serif text-[40px] sm:text-[50px] md:text-[56px] text-[#191919] font-normal tracking-[-0.02em] leading-[1.12] max-w-[760px] mx-auto">
            Build Value, with the<br />help of your skills
          </h1>

          <p className="font-inter text-[15px] sm:text-[16px] text-[#545454] max-w-[480px] mx-auto mt-4 mb-8 leading-relaxed">
            We&apos;re on a mission to build the best design on demand team and create values to the future.
          </p>

          <div className="flex items-center justify-center gap-4">
            <Link
              href="/about"
              className="font-inter font-medium text-[15px] text-[#2952E1] hover:underline px-4 py-2.5"
            >
              About Us
            </Link>
            <a
              href="#open-positions"
              className="inline-flex items-center justify-center rounded-full bg-[#2952E1] hover:bg-[#1e42c7] text-white px-7 py-3 font-inter font-medium text-[15px] shadow-[0_4px_14px_0_rgba(41,82,225,0.35)] transition-all active:scale-95"
            >
              See Open Positions
            </a>
          </div>
        </section>

        {/* Open Positions */}
        <section id="open-positions" className="pt-16 sm:pt-20 max-w-[1340px] mx-auto px-4 sm:px-8 xl:px-10">
          <div className="mb-8 sm:mb-10">
            <h2 className="font-serif text-[32px] sm:text-[36px] font-normal text-[#191919] tracking-[-0.25px]">
              Join Our Team
            </h2>
            <p className="font-inter text-[15px] text-[#545454] mt-1">
              Be the part of something creative
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {CAREER_ROLES.map((job) => (
              <div
                key={job.slug}
                className="rounded-[16px] border border-[#E5E7EB] bg-white p-7 sm:p-8 flex flex-col justify-between min-h-[220px] shadow-2xs hover:border-[#2952E1]/40 hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-serif text-[22px] font-normal text-[#191919] tracking-[-0.25px]">
                      {job.title}
                    </h3>
                    <p className="font-serif text-[18px] text-[#191919] mt-0.5">
                      {job.team}
                    </p>
                  </div>
                  <div className="shrink-0 p-1 text-[#191919]">
                    <RoleIcon kind={job.iconKind} />
                  </div>
                </div>

                <div className="mt-4">
                  <p className="font-inter text-[13px] text-[#6f6f6f] mb-3">
                    {job.location} &bull; {job.employmentType}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedJob(job)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#2952E1] hover:bg-[#1e42c7] text-white px-6 py-2.5 font-inter font-medium text-[14px] shadow-[0_4px_12px_0_rgba(41,82,225,0.3)] active:scale-95 transition-all cursor-pointer"
                    >
                      <span>Apply</span>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    </button>

                    <Link
                      href={`/join-the-team/${job.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#F9FAFB] text-[#191919] px-4 py-2.5 font-inter font-medium text-[13px] transition-all"
                    >
                      <span>Open Form Page</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleCopyLink(job.slug)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white hover:border-[#2952E1]/50 text-[#545454] hover:text-[#2952E1] px-4 py-2.5 font-inter font-medium text-[13px] transition-all cursor-pointer"
                    >
                      <span>{copiedSlug === job.slug ? 'Link Copied!' : 'Copy Share Link'}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* ── Application Modal ── */}
      {selectedJob && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setSelectedJob(null)}
        >
          <div
            className="w-full max-w-[540px] max-h-[90vh] overflow-y-auto rounded-[24px] bg-white p-6 sm:p-8 shadow-2xl border border-[#EDEDED] relative animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <button
              type="button"
              onClick={() => setSelectedJob(null)}
              className="absolute top-5 right-5 text-gray-400 hover:text-gray-600 p-1 cursor-pointer"
              aria-label="Close modal"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>

            <ApplicationForm
              key={selectedJob.slug}
              role={selectedJob}
              onSuccess={() => {
                setTimeout(() => {
                  setSelectedJob(null)
                }, 2500)
              }}
            />
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}

export default function JoinTheTeamPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center font-inter text-black/40">
          Loading…
        </div>
      }
    >
      <JoinTheTeamContent />
    </Suspense>
  )
}
