'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase-client'

interface Certificate {
    id: string
    certificate_number: string
    verification_code: string
    issued_at: string
    pdf_url: string
    course: {
        title: string
        thumbnail_url: string
    }
    instructor: {
        display_name: string
    }
}

export default function CertificatesPage() {
    const router = useRouter()
    const [certificates, setCertificates] = useState<Certificate[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const checkUser = async () => {
            const { data: { session } } = await supabase.auth.getSession()

            if (!session) {
                router.push('/login')
                return
            }

            loadCertificates(session.user.id)
        }
        checkUser()
    }, [])

    async function loadCertificates(userId: string) {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/certificates/user/${userId}`)
            const data = await res.json()

            setCertificates(data.certificates || [])
            setLoading(false)
        } catch (error) {
            console.error('Error loading certificates:', error)
            setLoading(false)
        }
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        })
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-dark-bg flex items-center justify-center">
                <div className="text-white text-xl">Loading certificates...</div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-dark-bg">
            {/* Header */}
            <div className="bg-dark-card border-b border-gray-700">
                <div className="container mx-auto px-6 py-8">
                    <h1 className="text-3xl font-bold text-white">My Certificates</h1>
                    <p className="text-gray-400 mt-2">
                        View and download your course completion certificates
                    </p>
                </div>
            </div>

            <div className="container mx-auto px-6 py-8">
                {certificates.length === 0 ? (
                    <div className="bg-dark-card rounded-lg p-12 text-center">
                        <div className="w-20 h-20 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg
                                className="w-10 h-10 text-gray-500"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                />
                            </svg>
                        </div>
                        <h2 className="text-xl font-semibold text-white mb-2">
                            No certificates yet
                        </h2>
                        <p className="text-gray-400 mb-6">
                            Complete a course to earn your first certificate
                        </p>
                        <Link
                            href="/courses"
                            className="inline-block px-6 py-3 bg-primary-green text-white rounded-lg hover:bg-green-600 transition"
                        >
                            Browse Courses
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {certificates.map((cert) => (
                            <div
                                key={cert.id}
                                className="bg-dark-card rounded-lg overflow-hidden hover:shadow-xl transition"
                            >
                                {/* Certificate Preview */}
                                <div className="relative h-48 bg-gradient-to-br from-primary-green to-accent-yellow p-6 flex flex-col justify-center items-center text-center">
                                    <div className="text-white text-sm font-semibold mb-2">
                                        CERTIFICATE OF COMPLETION
                                    </div>
                                    <div className="text-white text-lg font-bold mb-2">
                                        {cert.course.title}
                                    </div>
                                    <div className="text-white text-xs opacity-80">
                                        Issued {formatDate(cert.issued_at)}
                                    </div>
                                </div>

                                {/* Certificate Details */}
                                <div className="p-6">
                                    <div className="mb-4">
                                        <p className="text-gray-400 text-sm mb-1">Instructor</p>
                                        <p className="text-white">{cert.instructor.display_name}</p>
                                    </div>

                                    <div className="mb-4">
                                        <p className="text-gray-400 text-sm mb-1">Certificate Number</p>
                                        <p className="text-white font-mono text-sm">
                                            {cert.certificate_number}
                                        </p>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-3">
                                        <a
                                            href={cert.pdf_url}
                                            download
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex-1 px-4 py-2 bg-primary-green text-white text-center rounded-lg hover:bg-green-600 transition text-sm"
                                        >
                                            Download PDF
                                        </a>
                                        <button
                                            onClick={() => {
                                                navigator.clipboard.writeText(
                                                    `https://icourse.com/verify/${cert.verification_code}`
                                                )
                                                alert('Verification link copied!')
                                            }}
                                            className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition text-sm"
                                        >
                                            Share
                                        </button>
                                    </div>

                                    {/* Verification */}
                                    <div className="mt-4 pt-4 border-t border-gray-700">
                                        <a
                                            href={`/verify/${cert.verification_code}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-primary-green text-sm hover:underline flex items-center gap-1"
                                        >
                                            <svg
                                                className="w-4 h-4"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                                />
                                            </svg>
                                            Verify Certificate
                                        </a>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
