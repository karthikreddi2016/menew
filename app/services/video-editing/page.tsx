'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { VIDEO_EDITING_OPTIONS, type ServiceOptionPricing } from '@/lib/pricing/catalog'

export default function VideoEditingChoosePage() {
  const router = useRouter()
  const [selectedOption, setSelectedOption] = useState<ServiceOptionPricing>(
    VIDEO_EDITING_OPTIONS[0]
  )

  function handleBack() {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back()
    } else {
      router.push('/dashboard')
    }
  }

  function handleNext() {
    if (!selectedOption) return
    const slug = encodeURIComponent(selectedOption.type)
    router.push(`/order?service=video_editing&type=${slug}`)
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-between">
      {/* ── Top Back Navigation Bar ── */}
      <header className="bg-white border-b border-[#EDEDED] py-3.5 px-4 sm:px-8">
        <div className="max-w-[1280px] mx-auto flex items-center justify-start">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-2 font-inter text-[14px] font-medium text-[#49454f] hover:text-[#2952E1] transition-colors cursor-pointer"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            <span>Back</span>
          </button>
        </div>
      </header>

      {/* ── Main Choose Your Need Content ── */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-8 py-10 sm:py-16 flex flex-col justify-center">
        {/* Header Title & Subtitle */}
        <div className="text-center mb-10">
          <h1 className="font-serif text-[32px] sm:text-[40px] text-[#111827] font-normal tracking-[-0.01em]">
            Choose Your Need
          </h1>
          <p className="font-inter text-[15px] sm:text-[16px] text-[#6f6f6f] mt-2">
            Pick one, we&apos;ll guide you next.
          </p>
        </div>

        {/* White Card Container holding 6 Video Editing Options */}
        <div className="bg-white rounded-[20px] border border-[#EDEDED] p-6 sm:p-10 shadow-xs max-w-[980px] w-full mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {VIDEO_EDITING_OPTIONS.map((opt) => {
              const isSelected = selectedOption.label === opt.label
              return (
                <button
                  type="button"
                  key={opt.label}
                  onClick={() => setSelectedOption(opt)}
                  className={`rounded-[12px] py-4 px-5 font-inter text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                    isSelected
                      ? 'border-2 border-[#2952E1] bg-[#2952E1]/5 text-[#2952E1] shadow-xs'
                      : 'border border-[#EDEDED] bg-white text-[#111827] hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <span className="text-[14px] sm:text-[15px] font-semibold leading-snug">
                    {opt.label}
                  </span>
                  <div className="space-y-0.5">
                    <p className={`text-[15px] font-bold ${isSelected ? 'text-[#2952E1]' : 'text-[#111827]'}`}>
                      {opt.isPersonalised
                        ? `Starts at ₹${opt.price.toLocaleString('en-IN')}`
                        : `₹${opt.price.toLocaleString('en-IN')}`}
                    </p>
                    <p className="text-[11px] text-[#6f6f6f]">
                      Standard: {opt.standardTurnaround}
                      {opt.urgentTurnaround && opt.urgentTurnaround !== 'Depends on Request'
                        ? ` • Urgent: ${opt.urgentTurnaround}`
                        : ''}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Next Button aligned to bottom right inside/below the box */}
          <div className="mt-8 flex justify-end">
            <button
              type="button"
              onClick={handleNext}
              className="rounded-full bg-[#2952E1] text-white px-10 py-3 font-inter font-medium text-[15px] shadow-sm hover:bg-[#1e42c7] active:scale-95 transition-all cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-[#EDEDED] py-6 px-4 text-center">
        <p className="font-inter text-[13px] text-[#6f6f6f]">
          Copyright &copy; 2026-2027 Menew Company All rights reserved.
        </p>
      </footer>
    </div>
  )
}
