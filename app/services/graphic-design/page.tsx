'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface GraphicOption {
  label: string
  serviceSlug: string
  type: string
}

const graphicOptions: GraphicOption[] = [
  { label: 'Brochure', serviceSlug: 'brochure', type: 'Brochure' },
  { label: 'Social Media Post', serviceSlug: 'social_media', type: 'Social Media Post' },
  { label: 'Banner / Flex', serviceSlug: 'banners_flex', type: 'Banner / Flex' },
  { label: 'Poster', serviceSlug: 'poster', type: 'Poster' },
  { label: 'Business Card', serviceSlug: 'business_card', type: 'Business Card' },
  { label: 'Thumbnail', serviceSlug: 'graphic_design', type: 'Thumbnail' },
  { label: 'Flyer / Leaflet', serviceSlug: 'graphic_design', type: 'Flyer / Leaflet' },
  { label: 'Other Design', serviceSlug: 'graphic_design', type: 'Other' },
]

export default function GraphicDesignChoosePage() {
  const router = useRouter()
  const [selectedOption, setSelectedOption] = useState<GraphicOption>(graphicOptions[0])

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
    router.push(`/order?service=${selectedOption.serviceSlug}&type=${slug}`)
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

        {/* White Card Container holding Options */}
        <div className="bg-white rounded-[20px] border border-[#EDEDED] p-6 sm:p-10 shadow-xs max-w-[960px] w-full mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {graphicOptions.map((opt) => {
              const isSelected = selectedOption.label === opt.label
              return (
                <button
                  type="button"
                  key={opt.label}
                  onClick={() => setSelectedOption(opt)}
                  className={`rounded-[12px] py-4 px-4 font-inter text-[14px] sm:text-[15px] font-medium text-center transition-all cursor-pointer ${
                    isSelected
                      ? 'border-2 border-[#2952E1] bg-[#2952E1]/5 text-[#2952E1] font-semibold shadow-xs'
                      : 'border border-[#EDEDED] bg-white text-[#111827] hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {opt.label}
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
