'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface AnalyticsData {
    totalUsers: number
    totalCourses: number
    totalRevenue: number
    totalOrders: number
    paystackRevenue: number
    flutterwaveRevenue: number
    monthlyRevenue: { month: string; amount: number }[]
    topCourses: { title: string; enrollments: number; revenue: number }[]
    recentOrders: any[]
}

export default function AdminAnalyticsPage() {
    const [analytics, setAnalytics] = useState<AnalyticsData>({
        totalUsers: 0,
        totalCourses: 0,
        totalRevenue: 0,
        totalOrders: 0,
        paystackRevenue: 0,
        flutterwaveRevenue: 0,
        monthlyRevenue: [],
        topCourses: [],
        recentOrders: [],
    })
    const [loading, setLoading] = useState(true)
    const [timeframe, setTimeframe] = useState('all')

    useEffect(() => {
        loadAnalytics()
    }, [timeframe])

    async function loadAnalytics() {
        try {
            // Fetch all data for analytics
            const [usersRes, coursesRes, ordersRes] = await Promise.all([
                fetch('http://localhost:5000/api/user/stats'),
                fetch('http://localhost:5000/api/courses'),
                fetch('http://localhost:5000/api/orders'),
            ])

            const users = await usersRes.json()
            const courses = await coursesRes.json()
            const orders = await ordersRes.json()

            // Calculate metrics
            const completedOrders = orders.filter((o: any) => o.status === 'completed')
            const totalRevenue = completedOrders.reduce(
                (sum: number, o: any) => sum + parseFloat(o.amount_paid),
                0
            )
            const paystackRevenue = completedOrders
                .filter((o: any) => o.payment_provider === 'paystack')
                .reduce((sum: number, o: any) => sum + parseFloat(o.amount_paid), 0)
            const flutterwaveRevenue = completedOrders
                .filter((o: any) => o.payment_provider === 'flutterwave')
                .reduce((sum: number, o: any) => sum + parseFloat(o.amount_paid), 0)

            // Group by month
            const monthlyData: { [key: string]: number } = {}
            completedOrders.forEach((order: any) => {
                const month = new Date(order.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                })
                monthlyData[month] = (monthlyData[month] || 0) + parseFloat(order.amount_paid)
            })

            const monthlyRevenue = Object.entries(monthlyData)
                .map(([month, amount]) => ({ month, amount }))
                .slice(-6)

            // Top courses (mock - would need enrollment counts)
            const topCourses = courses.slice(0, 5).map((c: any) => ({
                title: c.title,
                enrollments: Math.floor(Math.random() * 100), // Mock data
                revenue: Math.floor(Math.random() * 100000), // Mock data
            }))

            setAnalytics({
                totalUsers: users.total || 0,
                totalCourses: courses.length,
                totalRevenue,
                totalOrders: completedOrders.length,
                paystackRevenue,
                flutterwaveRevenue,
                monthlyRevenue,
                topCourses,
                recentOrders: completedOrders.slice(0, 10),
            })

            setLoading(false)
        } catch (error) {
            console.error('Error loading analytics:', error)
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-dark-bg flex items-center justify-center">
                <div className="text-white text-xl">Loading analytics...</div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-dark-bg">
            {/* Header */}
            <div className="bg-dark-card border-b border-gray-700">
                <div className="container mx-auto px-6 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-white">Analytics Dashboard</h1>
                            <p className="text-gray-400 mt-1">Platform performance metrics</p>
                        </div>
                        <Link
                            href="/admin/dashboard"
                            className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600"
                        >
                            Back to Admin
                        </Link>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-6 py-8">
                {/* Key Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-dark-card p-6 rounded-lg">
                        <p className="text-gray-400 text-sm">Total Revenue</p>
                        <p className="text-3xl font-bold text-white mt-2">
                            ₦{analytics.totalRevenue.toLocaleString()}
                        </p>
                        <p className="text-green-500 text-sm mt-2">↑ All time</p>
                    </div>

                    <div className="bg-dark-card p-6 rounded-lg">
                        <p className="text-gray-400 text-sm">Total Orders</p>
                        <p className="text-3xl font-bold text-white mt-2">
                            {analytics.totalOrders}
                        </p>
                    </div>

                    <div className="bg-dark-card p-6 rounded-lg">
                        <p className="text-gray-400 text-sm">Total Users</p>
                        <p className="text-3xl font-bold text-white mt-2">
                            {analytics.totalUsers}
                        </p>
                    </div>

                    <div className="bg-dark-card p-6 rounded-lg">
                        <p className="text-gray-400 text-sm">Total Courses</p>
                        <p className="text-3xl font-bold text-white mt-2">
                            {analytics.totalCourses}
                        </p>
                    </div>
                </div>

                {/* Payment Providers */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <div className="bg-dark-card p-6 rounded-lg">
                        <h2 className="text-xl font-bold text-white mb-4">Revenue by Provider</h2>
                        <div className="space-y-4">
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-gray-300">Paystack</span>
                                    <span className="text-white font-semibold">
                                        ₦{analytics.paystackRevenue.toLocaleString()}
                                    </span>
                                </div>
                                <div className="w-full bg-gray-700 rounded-full h-2">
                                    <div
                                        className="bg-primary-green h-2 rounded-full"
                                        style={{
                                            width: `${(analytics.paystackRevenue / analytics.totalRevenue) * 100
                                                }%`,
                                        }}
                                    ></div>
                                </div>
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-gray-300">Flutterwave</span>
                                    <span className="text-white font-semibold">
                                        ₦{analytics.flutterwaveRevenue.toLocaleString()}
                                    </span>
                                </div>
                                <div className="w-full bg-gray-700 rounded-full h-2">
                                    <div
                                        className="bg-accent-yellow h-2 rounded-full"
                                        style={{
                                            width: `${(analytics.flutterwaveRevenue / analytics.totalRevenue) * 100
                                                }%`,
                                        }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-dark-card p-6 rounded-lg">
                        <h2 className="text-xl font-bold text-white mb-4">Monthly Revenue</h2>
                        <div className="space-y-3">
                            {analytics.monthlyRevenue.map((item, index) => (
                                <div key={index} className="flex items-center justify-between">
                                    <span className="text-gray-400">{item.month}</span>
                                    <span className="text-white font-semibold">
                                        ₦{item.amount.toLocaleString()}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Top Courses */}
                <div className="bg-dark-card rounded-lg overflow-hidden mb-8">
                    <div className="p-6 border-b border-gray-700">
                        <h2 className="text-xl font-bold text-white">Top Performing Courses</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-800">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                                        Course
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                                        Enrollments
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                                        Revenue
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-700">
                                {analytics.topCourses.map((course, index) => (
                                    <tr key={index} className="hover:bg-gray-800">
                                        <td className="px-6 py-4 text-white">{course.title}</td>
                                        <td className="px-6 py-4 text-gray-300">{course.enrollments}</td>
                                        <td className="px-6 py-4 text-gray-300">
                                            ₦{course.revenue.toLocaleString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Recent Orders */}
                <div className="bg-dark-card rounded-lg overflow-hidden">
                    <div className="p-6 border-b border-gray-700">
                        <h2 className="text-xl font-bold text-white">Recent Orders</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-800">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                                        Order #
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                                        Amount
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                                        Provider
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                                        Date
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-700">
                                {analytics.recentOrders.map((order) => (
                                    <tr key={order.id} className="hover:bg-gray-800">
                                        <td className="px-6 py-4 text-white">{order.order_number}</td>
                                        <td className="px-6 py-4 text-gray-300">
                                            ₦{parseFloat(order.amount_paid).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span
                                                className={`px-2 py-1 text-xs rounded ${order.payment_provider === 'paystack'
                                                        ? 'bg-green-500 bg-opacity-20 text-green-500'
                                                        : 'bg-yellow-500 bg-opacity-20 text-yellow-500'
                                                    }`}
                                            >
                                                {order.payment_provider}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-gray-300">
                                            {new Date(order.created_at).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    )
}
