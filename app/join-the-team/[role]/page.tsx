import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { TopAnnouncementBar } from '@/components/layout/TopAnnouncementBar'
import { Footer } from '@/components/layout/Footer'
import { ApplicationForm } from '@/components/careers/ApplicationForm'
import { CAREER_ROLES, getCareerRoleBySlug } from '@/lib/careers/roles'

export function generateStaticParams() {
  return CAREER_ROLES.map((role) => ({ role: role.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ role: string }>
}): Promise<Metadata> {
  const { role: roleSlug } = await params
  const role = getCareerRoleBySlug(roleSlug)

  if (!role) {
    return { title: 'Role Not Found | Menew' }
  }

  return {
    title: `${role.formHeading}`,
    description: `Apply for ${role.title} (${role.team} • ${role.location} • ${role.employmentType}) at Menew Studio.`,
  }
}

export default async function RoleApplicationPage({
  params,
}: {
  params: Promise<{ role: string }>
}) {
  const { role: roleSlug } = await params
  const role = getCareerRoleBySlug(roleSlug)

  if (!role) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-between">
      {/* Header */}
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

            <Link
              href="/join-the-team"
              className="font-inter text-[14px] font-medium text-[#2952E1] hover:underline"
            >
              View All Open Positions &rarr;
            </Link>
          </div>
        </div>
      </header>

      {/* Main Standalone Form Card */}
      <main className="flex-1 max-w-[680px] w-full mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="mb-6">
          <Link
            href="/join-the-team"
            className="inline-flex items-center gap-1.5 font-inter text-[13px] font-medium text-[#545454] hover:text-[#2952E1] transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            <span>Back to Join Our Team</span>
          </Link>
        </div>

        <div className="rounded-[24px] bg-white border border-[#EDEDED] p-6 sm:p-10 shadow-xs">
          <ApplicationForm role={role} showHeading={true} />
        </div>
      </main>

      <Footer />
    </div>
  )
}
