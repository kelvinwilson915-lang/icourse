'use client'

import { useState } from 'react'

export default function TopBanner() {
    const [isVisible, setIsVisible] = useState(true)

    if (!isVisible) return null

    return (
        <div className="bg-gradient-to-r from-purple-600 to-indigo-700 text-white py-2 px-4 relative z-50">
            <div className="container mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <span className="text-xl">🎉</span>
                    <p className="font-medium text-sm sm:text-base">
                        Flash Sale | 70% discount on Courses!
                    </p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex gap-2 text-xs font-bold text-gray-900">
                        <div className="bg-white rounded px-2 py-1">09 <span className="text-[10px] font-normal block text-gray-500">Hours</span></div>
                        <div className="bg-white rounded px-2 py-1">55 <span className="text-[10px] font-normal block text-gray-500">Mins</span></div>
                        <div className="bg-white rounded px-2 py-1">49 <span className="text-[10px] font-normal block text-gray-500">Secs</span></div>
                    </div>

                    <button
                        onClick={() => setIsVisible(false)}
                        className="text-white/80 hover:text-white transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    )
}
