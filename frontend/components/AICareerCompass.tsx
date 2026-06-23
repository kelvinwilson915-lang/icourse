'use client'

import { useState } from 'react'

export default function AICareerCompass() {
    const [isOpen, setIsOpen] = useState(false)
    const [input, setInput] = useState('')
    const [loading, setLoading] = useState(false)
    const [roadmap, setRoadmap] = useState<string>('')

    const handleGenerateRoadmap = async () => {
        if (!input.trim()) return

        setLoading(true)
        setRoadmap('')

        try {
            const response = await fetch('/api/ai-compass', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ careerGoal: input }),
            })

            const data = await response.json()

            if (response.ok) {
                setRoadmap(data.roadmap)
            } else {
                setRoadmap(`<p class="text-red-600">Error: ${data.error || 'Failed to generate roadmap'}</p>`)
            }
        } catch (error) {
            setRoadmap('<p class="text-red-600">Failed to connect to AI service. Please try again.</p>')
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            {/* Floating Action Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-6 right-6 z-50 w-16 h-16 rounded-full bg-gradient-to-br from-primary-green to-accent-yellow shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center group hover:scale-110"
                aria-label="AI Career Compass"
            >
                <svg
                    className="w-8 h-8 text-white transition-transform group-hover:rotate-12"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                    />
                </svg>
            </button>

            {/* Glassmorphism Card */}
            {isOpen && (
                <div className="fixed bottom-24 right-6 z-50 w-full max-w-md animate-fade-in">
                    <div className="backdrop-blur-xl bg-white/90 rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
                        {/* Header */}
                        <div className="bg-gradient-to-r from-primary-green to-accent-yellow p-6">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="text-xl font-bold text-white mb-1">
                                        🎯 AI Career Compass
                                    </h3>
                                    <p className="text-white/90 text-sm">
                                        Not sure where to start? Ask iCourse AI.
                                    </p>
                                </div>
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="text-white/80 hover:text-white transition-colors"
                                >
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="p-6 space-y-4">
                            {/* Input Field */}
                            <div className="space-y-2">
                                <label htmlFor="career-goal" className="block text-sm font-medium text-gray-700">
                                    What&apos;s your career goal?
                                </label>
                                <input
                                    id="career-goal"
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleGenerateRoadmap()}
                                    placeholder="e.g., I want to become a Data Analyst"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-green focus:border-transparent transition-all text-gray-900 placeholder-gray-400"
                                    disabled={loading}
                                />
                            </div>

                            {/* Generate Button */}
                            <button
                                onClick={handleGenerateRoadmap}
                                disabled={loading || !input.trim()}
                                className="w-full bg-gradient-to-r from-primary-green to-primary-green-hover text-white font-semibold py-3 px-6 rounded-xl hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                        </svg>
                                        Generating...
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                        </svg>
                                        Generate Roadmap
                                    </>
                                )}
                            </button>

                            {/* Results Area */}
                            {roadmap && (
                                <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-100 max-h-80 overflow-y-auto">
                                    <div
                                        className="prose prose-sm max-w-none"
                                        dangerouslySetInnerHTML={{ __html: roadmap }}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
        </>
    )
}
