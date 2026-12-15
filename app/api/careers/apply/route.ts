import { NextResponse } from 'next/server'
import { getCareerRoleBySlug } from '@/lib/careers/roles'
import { appendJobApplicationToGoogleSheet } from '@/lib/services/google-sheets'

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      roleSlug?: string
      answers?: Record<string, string>
    }

    const roleSlug = body.roleSlug?.trim()
    const answers = body.answers || {}

    if (!roleSlug) {
      return NextResponse.json({ error: 'Missing job role.' }, { status: 400 })
    }

    const role = getCareerRoleBySlug(roleSlug)
    if (!role) {
      return NextResponse.json({ error: 'Invalid job role.' }, { status: 400 })
    }

    for (const q of role.questions) {
      const val = (answers[q.id] || '').trim()
      if (q.required && !val) {
        return NextResponse.json(
          { error: `Please answer: ${q.label}` },
          { status: 400 }
        )
      }
    }

    const grouped: Record<string, string[]> = {
      fullName: [],
      email: [],
      phone: [],
      city: [],
      tools: [],
      experienceOrProjects: [],
      portfolio: [],
      availabilityOrSalary: [],
      joining: [],
    }

    const qaLines: string[] = []

    role.questions.forEach((q, idx) => {
      const answer = (answers[q.id] || '').trim()
      qaLines.push(`${idx + 1}. ${q.label}: ${answer}`)
      if (answer) {
        if (q.sheetColumn === 'experienceOrProjects' && role.questions.filter((x) => x.sheetColumn === 'experienceOrProjects').length > 1) {
          grouped[q.sheetColumn].push(`${q.label.replace(/\?$/, '')}: ${answer}`)
        } else {
          grouped[q.sheetColumn].push(answer)
        }
      }
    })

    const sheetResult = await appendJobApplicationToGoogleSheet({
      roleTitle: role.title,
      roleSlug: role.slug,
      fullName: grouped.fullName.join(' '),
      email: grouped.email.join(' '),
      phone: grouped.phone.join(' '),
      city: grouped.city.join(' '),
      tools: grouped.tools.join(', '),
      experienceOrProjects: grouped.experienceOrProjects.join(' | '),
      portfolio: grouped.portfolio.join(' | '),
      availabilityOrSalary: grouped.availabilityOrSalary.join(' | '),
      joining: grouped.joining.join(' '),
      qaSummary: qaLines.join('\n'),
    })

    if (!sheetResult.ok) {
      return NextResponse.json(
        {
          error:
            sheetResult.error ||
            'Unable to save your application right now. Please try again shortly.',
        },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('[Careers Apply API Error]:', err)
    return NextResponse.json(
      { error: err?.message || 'Failed to submit application.' },
      { status: 500 }
    )
  }
}
