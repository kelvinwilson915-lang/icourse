'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { supabase } from '@/lib/supabase-client'
import { createCheckoutSession } from '@/lib/api'

export default function CheckoutPage({ params }: { params: { courseId: string } }) {
  const router = useRouter()
  const [course, setCourse] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [paymentGateway, setPaymentGateway] = useState('paystack')
  const [formData, setFormData] = useState({
    firstName: '',
    email: '',
    phone: ''
  })
  const [user, setUser] = useState<any>(null)

  const fetchCourse = useCallback(async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/courses`)
      if (res.ok) {
        const courses = await res.json()
        const found = courses.find((c: any) => c.id === params.courseId)
        if (found) {
          setCourse(found)
        }
      }
    } catch (error) {
      console.error('Error fetching course:', error)
    } finally {
      setLoading(false)
    }
  }, [params.courseId])

  useEffect(() => {
    const init = async () => {
      // Check auth 
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        setUser(session.user)
        // Auto-fill from user metadata if available
        setFormData(prev => ({
          ...prev,
          email: session.user.email || '',
          firstName: session.user.user_metadata?.full_name?.split(' ')[0] || prev.firstName,
          // phone might not be in metadata standardly but can be added if we store it
        }))
      }

      await fetchCourse()
    }

    init()
  }, [params.courseId, fetchCourse])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setProcessing(true)

    try {
      const { data: { session } } = await supabase.auth.getSession()
      const token = session?.access_token

      const data = await createCheckoutSession(
        params.courseId,
        formData.firstName,
        formData.email,
        formData.phone,
        token
      )

      // Redirect to payment gateway
      window.location.href = data.authorizationUrl

    } catch (error) {
      console.error('Checkout error:', error)
      alert('Failed to initialize payment. Please try again.')
      setProcessing(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-green"></div>
      </div>
    )
  }

  if (!course) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Course not found</h1>
        <Link href="/" className="text-primary-green hover:underline">Return Home</Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto bg-white rounded-3xl shadow-xl overflow-hidden">
        <div className="px-8 py-6 bg-gray-900 text-white text-center">
          <h2 className="text-2xl font-bold">Secure Checkout</h2>
        </div>

        <div className="p-8">
          {/* Course Summary */}
          <div className="flex items-center gap-4 mb-8 p-4 bg-gray-50 rounded-2xl border border-gray-100">
            <div className="relative w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden">
              <Image
                src={course.thumbnail_url || '/placeholder.png'}
                alt={course.title}
                fill
                className="object-cover"
              />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 line-clamp-1">{course.title}</h3>
              <p className="text-primary-green font-bold">₦{parseFloat(course.price).toLocaleString()}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Payment Gateway Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Choose Payment Method
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentGateway('paystack')}
                  className={`p-4 rounded-xl border-2 transition ${paymentGateway === 'paystack'
                    ? 'border-primary-green bg-green-50'
                    : 'border-gray-200 hover:border-gray-300'
                    }`}
                >
                  <div className="text-center">
                    <div className="font-bold text-gray-900">Paystack</div>
                    <div className="text-xs text-gray-500 mt-1">Card, Bank Transfer</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentGateway('flutterwave')}
                  className={`p-4 rounded-xl border-2 transition ${paymentGateway === 'flutterwave'
                    ? 'border-primary-green bg-green-50'
                    : 'border-gray-200 hover:border-gray-300'
                    }`}
                >
                  <div className="text-center">
                    <div className="font-bold text-gray-900">Flutterwave</div>
                    <div className="text-xs text-gray-500 mt-1">Multiple Options</div>
                  </div>
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
                First Name
              </label>
              <input
                type="text"
                id="firstName"
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-green focus:border-transparent transition-shadow"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-green focus:border-transparent transition-shadow"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number (Optional)
              </label>
              <input
                type="tel"
                id="phone"
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-green focus:border-transparent transition-shadow"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>

            <button
              type="submit"
              disabled={processing}
              className="w-full py-4 bg-primary-green hover:bg-primary-green-hover text-white font-bold rounded-xl shadow-lg hover:shadow-green-200 transition-all transform hover:-translate-y-1 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {processing ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Processing...
                </>
              ) : (
                <>
                  Pay ₦{parseFloat(course.price).toLocaleString()} with {paymentGateway === 'paystack' ? 'Paystack' : 'Flutterwave'}
                </>
              )}
            </button>

            <p className="text-center text-xs text-gray-400 mt-4">
              Secured by {paymentGateway === 'paystack' ? 'Paystack' : 'Flutterwave'}. Your information is safe.
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}
