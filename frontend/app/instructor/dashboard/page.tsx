'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase-client'
import { getInstructorProfile, getInstructorStats, getInstructorCourses } from '@/lib/api'

interface InstructorStats {
    total_courses: number
    total_students: number
    total_revenue: number
}

interface Course {
    id: string
    title: string
    is_published: boolean
    total_enrollments: number
    price: number
}

export default function InstructorDashboard() {
    const router = useRouter()
    const [loading, setLoading] = useState(true)
    const [instructor, setInstructor] = useState<any>(null)
    const [stats, setStats] = useState<InstructorStats>({
        total_courses: 0,
        total_students: 0,
        total_revenue: 0,
    })
    const [courses, setCourses] = useState<Course[]>([])
    const [user, setUser] = useState<any>(null)

    useEffect(() => {
        const checkUser = async () => {
            const { data: { session } } = await supabase.auth.getSession()

            if (!session) {
                router.push('/login')
                return
            }

            setUser(session.user)
            loadInstructorData(session.access_token)
        }

        checkUser()
    }, [])

    async function loadInstructorData(token: string) {
        try {
            // Get instructor profile
            const instructorData = await getInstructorProfile(token)

            if (!instructorData) {
                // Not an instructor yet
                setInstructor(null)
                setLoading(false)
                return
            }

            setInstructor(instructorData)

            // Get stats
            const statsData = await getInstructorStats(token)
            setStats(statsData)

            // Get courses
            const coursesData = await getInstructorCourses(token)
            setCourses(coursesData)

            setLoading(false)
        } catch (error) {
            console.error('Error loading instructor data:', error)
            setLoading(false)
        }
    }

    async function applyAsInstructor() {
        if (!user) return

        try {
            const displayName = prompt('Enter your display name:')
            if (!displayName) return

            const expertise = prompt('Enter your areas of expertise (comma-separated):')
            if (!expertise) return

            const { data: { session } } = await supabase.auth.getSession()
            if (!session) return

            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/instructors/apply`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    // Note: /apply might be public or require auth. 
                    // Ideally we should use authenticated fetcher here too.
                },
                body: JSON.stringify({
                    user_id: user.id,
                    display_name: displayName,
                    expertise: expertise.split(',').map((e) => e.trim()),
                }),
            })

            alert('Application submitted! Please wait for admin approval.')
            loadInstructorData(session.access_token)
        } catch (error) {
            console.error('Error applying:', error)
            alert('Error submitting application')
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-dark-bg flex items-center justify-center">
                <div className="text-white text-xl">Loading...</div>
            </div>
        )
    }

    // Not an instructor
    if (!instructor) {
        return (
            <div className="min-h-screen bg-dark-bg flex items-center justify-center">
                <div className="max-w-md bg-dark-card p-8 rounded-lg text-center">
                    <h1 className="text-2xl font-bold text-white mb-4">
                        Become an Instructor
                    </h1>
                    <p className="text-gray-400 mb-6">
                        Share your knowledge and earn money by teaching on iCourse
                    </p>
                    <button
                        onClick={applyAsInstructor}
                        className="w-full px-6 py-3 bg-primary-green text-white rounded-lg hover:bg-green-600 transition"
                    >
                        Apply Now
                    </button>
                </div>
            </div>
        )
    }

    // Pending approval
    if (instructor.status === 'pending') {
        return (
            <div className="min-h-screen bg-dark-bg flex items-center justify-center">
                <div className="max-w-md bg-dark-card p-8 rounded-lg text-center">
                    <div className="w-16 h-16 bg-accent-yellow rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg
                            className="w-8 h-8 text-white"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold text-white mb-4">
                        Application Pending
                    </h1>
                    <p className="text-gray-400">
                        Your instructor application is being reviewed. We&apos;ll notify you once approved.
                    </p>
                </div>
            </div>
        )
    }

    // Approved instructor dashboard
    return (
        <div className="min-h-screen bg-dark-bg">
            {/* Header */}
            <div className="bg-dark-card border-b border-gray-700">
                <div className="container mx-auto px-6 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-white">Instructor Dashboard</h1>
                            <p className="text-gray-400 mt-1">Welcome back, {instructor.display_name}!</p>
                        </div>
                        <Link
                            href="/instructor/courses/new"
                            className="px-6 py-3 bg-primary-green text-white rounded-lg hover:bg-green-600 transition"
                        >
                            + Create Course
                        </Link>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-6 py-8">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-dark-card p-6 rounded-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-400 text-sm">Total Courses</p>
                                <p className="text-3xl font-bold text-white mt-2">
                                    {stats.total_courses}
                                </p>
                            </div>
                            <div className="w-12 h-12 bg-primary-green bg-opacity-20 rounded-lg flex items-center justify-center">
                                <svg
                                    className="w-6 h-6 text-primary-green"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                                    />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-dark-card p-6 rounded-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-400 text-sm">Total Students</p>
                                <p className="text-3xl font-bold text-white mt-2">
                                    {stats.total_students}
                                </p>
                            </div>
                            <div className="w-12 h-12 bg-accent-yellow bg-opacity-20 rounded-lg flex items-center justify-center">
                                <svg
                                    className="w-6 h-6 text-accent-yellow"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                                    />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-dark-card p-6 rounded-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-400 text-sm">Total Earnings</p>
                                <p className="text-3xl font-bold text-white mt-2">
                                    ₦{stats.total_revenue.toLocaleString()}
                                </p>
                            </div>
                            <div className="w-12 h-12 bg-green-500 bg-opacity-20 rounded-lg flex items-center justify-center">
                                <svg
                                    className="w-6 h-6 text-green-500"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                    />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Courses Table */}
                <div className="bg-dark-card rounded-lg overflow-hidden">
                    <div className="p-6 border-b border-gray-700">
                        <h2 className="text-xl font-bold text-white">My Courses</h2>
                    </div>

                    {courses.length === 0 ? (
                        <div className="p-12 text-center">
                            <p className="text-gray-400 mb-4">You haven&apos;t created any courses yet</p>
                            <Link
                                href="/instructor/courses/new"
                                className="inline-block px-6 py-3 bg-primary-green text-white rounded-lg hover:bg-green-600 transition"
                            >
                                Create Your First Course
                            </Link>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-800">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                                            Course
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                                            Students
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                                            Price
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-700">
                                    {courses.map((course) => (
                                        <tr key={course.id} className="hover:bg-gray-800 transition">
                                            <td className="px-6 py-4">
                                                <div className="text-white font-medium">{course.title}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                {course.is_published ? (
                                                    <span className="px-2 py-1 bg-green-500 bg-opacity-20 text-green-500 text-xs rounded">
                                                        Published
                                                    </span>
                                                ) : (
                                                    <span className="px-2 py-1 bg-gray-500 bg-opacity-20 text-gray-400 text-xs rounded">
                                                        Draft
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-gray-300">
                                                {course.total_enrollments || 0}
                                            </td>
                                            <td className="px-6 py-4 text-gray-300">
                                                ₦{course.price.toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4">
                                                <Link
                                                    href={`/instructor/courses/${course.id}/edit`}
                                                    className="text-primary-green hover:underline"
                                                >
                                                    Edit
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Quick Actions */}
                <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Link
                        href="/instructor/earnings"
                        className="bg-dark-card p-6 rounded-lg hover:bg-gray-800 transition"
                    >
                        <h3 className="text-white font-semibold mb-2">View Earnings</h3>
                        <p className="text-gray-400 text-sm">
                            Check your earnings and request payouts
                        </p>
                    </Link>

                    <Link
                        href="/instructor/profile"
                        className="bg-dark-card p-6 rounded-lg hover:bg-gray-800 transition"
                    >
                        <h3 className="text-white font-semibold mb-2">Edit Profile</h3>
                        <p className="text-gray-400 text-sm">
                            Update your instructor profile and bank details
                        </p>
                    </Link>

                    <Link
                        href="/instructor/analytics"
                        className="bg-dark-card p-6 rounded-lg hover:bg-gray-800 transition"
                    >
                        <h3 className="text-white font-semibold mb-2">Analytics</h3>
                        <p className="text-gray-400 text-sm">
                            View detailed analytics for your courses
                        </p>
                    </Link>
                </div>
            </div>
        </div>
    )
}
