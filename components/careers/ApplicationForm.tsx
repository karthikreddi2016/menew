'use client'

import { useState } from 'react'
import type { CareerRole } from '@/lib/careers/roles'

interface ApplicationFormProps {
  role: CareerRole
  onSuccess?: () => void
  showHeading?: boolean
}

export function ApplicationForm({
  role,
  onSuccess,
  showHeading = true,
}: ApplicationFormProps) {
  const [answers, setAnswers] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {}
    role.questions.forEach((q) => {
      if (q.type === 'select' && q.options && q.options.length > 0) {
        initial[q.id] = q.options[0]
      } else {
        initial[q.id] = ''
      }
    })
    return initial
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  function handleChange(id: string, value: string) {
    setAnswers((prev) => ({ ...prev, [id]: value }))
    if (error) setError(null)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    try {
      const res = await fetch('/api/careers/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roleSlug: role.slug,
          answers,
        }),
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit application.')
      }

      setSubmitted(true)
      onSuccess?.()
    } catch (err: any) {
      setError(err?.message || 'Something went wrong. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="text-center py-6">
        <div className="w-14 h-14 rounded-full bg-[#00C288] text-white mx-auto flex items-center justify-center mb-4 shadow-md">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h3 className="font-serif text-[24px] font-normal text-[#191919]">
          Application Sent!
        </h3>
        <p className="font-inter text-[14px] text-[#545454] mt-2">
          Thank you for applying for the <strong>{role.title}</strong> role. Our team will review your portfolio and get back to you shortly!
        </p>
      </div>
    )
  }

  return (
    <div>
      {showHeading && (
        <>
          <h3 className="font-serif text-[24px] font-normal text-[#191919] tracking-[-0.25px]">
            {role.formHeading}
          </h3>
          <p className="font-inter text-[13px] text-[#6f6f6f] mt-1 mb-5">
            {role.team} &bull; {role.location} &bull; {role.employmentType}
          </p>
        </>
      )}

      {error && (
        <div className="mb-4 rounded-[10px] bg-red-50 border border-red-200 px-3.5 py-2.5 font-inter text-[13px] text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {role.questions.map((q, index) => (
          <div key={q.id}>
            <label
              htmlFor={`${role.slug}-${q.id}`}
              className="block font-inter text-[13px] font-medium text-[#191919] mb-1.5"
            >
              {index + 1}. {q.label}
              {q.required && <span className="text-red-500 ml-0.5">*</span>}
            </label>

            {q.type === 'textarea' ? (
              <textarea
                id={`${role.slug}-${q.id}`}
                rows={2}
                required={q.required}
                value={answers[q.id] || ''}
                onChange={(e) => handleChange(q.id, e.target.value)}
                placeholder={q.placeholder}
                className="w-full rounded-[10px] border border-[#EDEDED] bg-white px-4 py-2.5 font-inter text-[14px] text-[#191919] placeholder:text-[#9CA3AF] outline-none focus:border-[#2952E1] focus:ring-1 focus:ring-[#2952E1] resize-y"
              />
            ) : q.type === 'select' && q.options ? (
              <div className="grid grid-cols-2 gap-2.5">
                {q.options.map((opt) => {
                  const isSelected = answers[q.id] === opt
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleChange(q.id, opt)}
                      className={`rounded-[10px] py-2.5 px-4 font-inter text-[14px] font-medium text-center transition-all cursor-pointer ${
                        isSelected
                          ? 'border-2 border-[#2952E1] bg-[#2952E1]/5 text-[#2952E1] font-semibold'
                          : 'border border-[#EDEDED] bg-white text-[#191919] hover:bg-gray-50'
                      }`}
                    >
                      {opt}
                    </button>
                  )
                })}
              </div>
            ) : (
              <input
                id={`${role.slug}-${q.id}`}
                type={q.type}
                required={q.required}
                value={answers[q.id] || ''}
                onChange={(e) => handleChange(q.id, e.target.value)}
                placeholder={q.placeholder}
                className="w-full rounded-[10px] border border-[#EDEDED] bg-white px-4 py-2.5 font-inter text-[14px] text-[#191919] placeholder:text-[#9CA3AF] outline-none focus:border-[#2952E1] focus:ring-1 focus:ring-[#2952E1]"
              />
            )}
          </div>
        ))}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full mt-2 rounded-full bg-[#2952E1] hover:bg-[#1e42c7] text-white py-3 font-inter font-medium text-[15px] shadow-[0_4px_14px_0_rgba(41,82,225,0.35)] transition-all disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Submitting Application…' : 'Submit Application'}
        </button>
      </form>
    </div>
  )
}
