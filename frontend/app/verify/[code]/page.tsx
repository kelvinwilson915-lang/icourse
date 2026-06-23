'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'

export default function VerifyCertificatePage() {
    const params = useParams()
    const verificationCode = params.code as string
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState<any>(null)

    async function verifyCertificate() {
        setLoading(true)
        try {
            const res = await fetch(
                `http://localhost:5000/api/certificates/verify/${verificationCode}`
            )
            const data = await res.json()
            setResult(data)
        } catch (error) {
            console.error('Error verifying certificate:', error)
            setResult({ valid: false, message: 'Error verifying certificate' })
        }
        setLoading(false)
    }

    return (
        <div className="min-h-screen bg-dark-bg flex items-center justify-center p-6">
            <div className="max-w-md w-full bg-dark-card rounded-lg p-8">
                <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-primary-green bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg
                            className="w-8 h-8 text-primary-green"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                            />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold text-white mb-2">
                        Certificate Verification
                    </h1>
                    <p className="text-gray-400 text-sm">
                        Verification Code: <span className="font-mono">{verificationCode}</span>
                    </p>
                </div>

                {!result ? (
                    <button
                        onClick={verifyCertificate}
                        disabled={loading}
                        className="w-full px-6 py-3 bg-primary-green text-white rounded-lg hover:bg-green-600 transition disabled:opacity-50"
                    >
                        {loading ? 'Verifying...' : 'Verify Certificate'}
                    </button>
                ) : result.valid ? (
                    <div className="bg-green-500 bg-opacity-10 border border-green-500 rounded-lg p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <svg
                                className="w-8 h-8 text-green-500"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                    clipRule="evenodd"
                                />
                            </svg>
                            <h2 className="text-xl font-bold text-green-500">Valid Certificate</h2>
                        </div>
                        <div className="space-y-3">
                            <div>
                                <p className="text-gray-400 text-sm">Student Name</p>
                                <p className="text-white font-semibold">{result.certificate.user_name}</p>
                            </div>
                            <div>
                                <p className="text-gray-400 text-sm">Course Title</p>
                                <p className="text-white">{result.certificate.course_title}</p>
                            </div>
                            <div>
                                <p className="text-gray-400 text-sm">Instructor</p>
                                <p className="text-white">{result.certificate.instructor_name}</p>
                            </div>
                            <div>
                                <p className="text-gray-400 text-sm">Issued Date</p>
                                <p className="text-white">
                                    {new Date(result.certificate.issued_date).toLocaleDateString()}
                                </p>
                            </div>
                            <div>
                                <p className="text-gray-400 text-sm">Certificate Number</p>
                                <p className="text-white font-mono text-sm">
                                    {result.certificate.certificate_number}
                                </p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="bg-red-500 bg-opacity-10 border border-red-500 rounded-lg p-6 text-center">
                        <svg
                            className="w-12 h-12 text-red-500 mx-auto mb-3"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                        >
                            <path
                                fillRule="evenodd"
                                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                                clipRule="evenodd"
                            />
                        </svg>
                        <h2 className="text-xl font-bold text-red-500 mb-2">Invalid Certificate</h2>
                        <p className="text-gray-400">{result.message}</p>
                    </div>
                )}
            </div>
        </div>
    )
}
