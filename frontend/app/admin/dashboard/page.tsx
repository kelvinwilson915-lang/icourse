'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase-client'
import { getPendingInstructors, approveInstructor, rejectInstructor } from '@/lib/api'

interface InstructorApplicant {
    id: string
    user_id: string
    display_name: string
    expertise: string[]
    status: string
    created_at: string
    user: {
        email: string
        first_name: string
        last_name: string
    }
}

export default function AdminDashboard() {
    const [user, setUser] = useState<any>(null)
    const [token, setToken] = useState<string | null>(null)
    const [pendingInstructors, setPendingInstructors] = useState<InstructorApplicant[]>([])
    const [loading, setLoading] = useState(true)
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalCourses: 0,
        totalRevenue: 0,
        pendingApprovals: 0,
    })

    useEffect(() => {
        const checkUser = async () => {
            const { data: { session } } = await supabase.auth.getSession()

            if (!session) {
                // In production, redirect to login
                // router.push('/login')
                return
            }

            setUser(session.user)
            setToken(session.access_token)
            loadAdminData(session.access_token)
        }

        checkUser()
    }, [])

    async function loadAdminData(accessToken: string) {
        try {
            // Get pending instructors
            const instructorsData = await getPendingInstructors(accessToken)
            setPendingInstructors(instructorsData)

            // Get system stats
            // const statsData = await getAdminStats(accessToken)
            setStats({
                totalUsers: 0,
                totalCourses: 0,
                totalRevenue: 0,
                pendingApprovals: instructorsData.length,
            })

            setLoading(false)
        } catch (error) {
            console.error('Error loading admin data:', error)
            setLoading(false)
        }
    }

    async function handleApproveInstructor(instructorId: string) {
        if (!token || !user) return

        try {
            await approveInstructor(instructorId, user.id, token)
            alert('Instructor approved successfully!')
            loadAdminData(token)
        } catch (error) {
            console.error('Error approving instructor:', error)
            alert('Error approving instructor')
        }
    }

    async function handleRejectInstructor(instructorId: string) {
        if (!token) return
        if (!confirm('Are you sure you want to reject this application?')) return

        try {
            await rejectInstructor(instructorId, token)
            alert('Instructor application rejected')
            loadAdminData(token)
        } catch (error) {
            console.error('Error rejecting instructor:', error)
            alert('Error rejecting instructor')
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-dark-bg flex items-center justify-center">
                <div className="text-white text-xl">Loading admin panel...</div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-dark-bg">
            {/* Header */}
            <div className="bg-dark-card border-b border-gray-700">
                <div className="container mx-auto px-6 py-6">
                    <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
                    <p className="text-gray-400 mt-1">Manage iCourse Platform</p>
                </div>
            </div>

            <div className="container mx-auto px-6 py-8">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-dark-card p-6 rounded-lg">
                        <p className="text-gray-400 text-sm">Total Users</p>
                        <p className="text-3xl font-bold text-white mt-2">{stats.totalUsers}</p>
                    </div>

                    <div className="bg-dark-card p-6 rounded-lg">
                        <p className="text-gray-400 text-sm">Total Courses</p>
                        <p className="text-3xl font-bold text-white mt-2">{stats.totalCourses}</p>
                    </div>

                    <div className="bg-dark-card p-6 rounded-lg">
                        <p className="text-gray-400 text-sm">Total Revenue</p>
                        <p className="text-3xl font-bold text-white mt-2">
                            ₦{stats.totalRevenue.toLocaleString()}
                        </p>
                    </div>

                    <div className="bg-dark-card p-6 rounded-lg">
                        <p className="text-gray-400 text-sm">Pending Approvals</p>
                        <p className="text-3xl font-bold text-accent-yellow mt-2">
                            {stats.pendingApprovals}
                        </p>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    <Link
                        href="/admin/users"
                        className="bg-dark-card p-4 rounded-lg hover:bg-gray-800 transition text-center"
                    >
                        <div className="text-white font-semibold">Manage Users</div>
                    </Link>

                    <Link
                        href="/admin/courses"
                        className="bg-dark-card p-4 rounded-lg hover:bg-gray-800 transition text-center"
                    >
                        <div className="text-white font-semibold">Manage Courses</div>
                    </Link>

                    <Link
                        href="/admin/payouts"
                        className="bg-dark-card p-4 rounded-lg hover:bg-gray-800 transition text-center"
                    >
                        <div className="text-white font-semibold">Manage Payouts</div>
                    </Link>

                    <Link
                        href="/admin/support"
                        className="bg-dark-card p-4 rounded-lg hover:bg-gray-800 transition text-center"
                    >
                        <div className="text-white font-semibold">Support Tickets</div>
                    </Link>
                </div>

                {/* Pending Instructor Approvals */}
                <div className="bg-dark-card rounded-lg overflow-hidden mb-8">
                    <div className="p-6 border-b border-gray-700">
                        <h2 className="text-xl font-bold text-white">Pending Instructor Applications</h2>
                    </div>

                    {pendingInstructors.length === 0 ? (
                        <div className="p-12 text-center text-gray-400">
                            No pending instructor applications
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-800">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                                            Name
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                                            Email
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                                            Expertise
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                                            Applied
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-700">
                                    {pendingInstructors.map((instructor) => (
                                        <tr key={instructor.id} className="hover:bg-gray-800 transition">
                                            <td className="px-6 py-4">
                                                <div className="text-white font-medium">
                                                    {instructor.display_name}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-gray-300">
                                                {instructor.user.email}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-wrap gap-1">
                                                    {instructor.expertise.map((exp, idx) => (
                                                        <span
                                                            key={idx}
                                                            className="px-2 py-1 bg-primary-green bg-opacity-20 text-primary-green text-xs rounded"
                                                        >
                                                            {exp}
                                                        </span>
                                                    ))}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-gray-300">
                                                {new Date(instructor.created_at).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleApproveInstructor(instructor.id)}
                                                        className="px-3 py-1 bg-primary-green text-white text-sm rounded hover:bg-green-600 transition"
                                                    >
                                                        Approve
                                                    </button>
                                                    <button
                                                        onClick={() => handleRejectInstructor(instructor.id)}
                                                        className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600 transition"
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Recent Activity */}
                <div className="bg-dark-card rounded-lg p-6">
                    <h2 className="text-xl font-bold text-white mb-4">Recent Activity</h2>
                    <p className="text-gray-400 text-center py-8">
                        Activity log coming soon...
                    </p>
                </div>
            </div>
        </div>
    )
}
