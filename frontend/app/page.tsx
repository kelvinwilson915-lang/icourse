import CourseCard from '@/components/CourseCard'
import WhatsAppButton from '@/components/WhatsAppButton'
import AdsTracker from '@/components/AdsTracker'
import HowItWorks from '@/components/HowItWorks'
import Link from 'next/link'
import Image from 'next/image'

async function getCourses() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/courses`, {
      next: { revalidate: 60 }
    })
    if (!res.ok) {
      throw new Error('Failed to fetch courses')
    }
    return res.json()
  } catch (error) {
    console.error("Error loading courses:", error)
    return []
  }
}

export default async function HomePage() {
  const courses = await getCourses()

  return (
    <>
      {/* Floating Sidebar (Currency) */}
      <div className="fixed right-0 top-1/2 transform -translate-y-1/2 z-50 hidden lg:flex flex-col bg-gray-900 text-white rounded-l-lg overflow-hidden text-xs font-medium">
        <div className="p-3 hover:bg-gray-800 cursor-pointer border-b border-gray-800">NGN</div>
        <div className="p-3 hover:bg-gray-800 cursor-pointer border-b border-gray-800">GHS</div>
        <div className="p-3 hover:bg-gray-800 cursor-pointer border-b border-gray-800">KES</div>
        <div className="p-3 hover:bg-gray-800 cursor-pointer border-b border-gray-800">ZMW</div>
        <div className="p-3 bg-yellow-500 text-black cursor-pointer border-b border-gray-800">USD</div>
        <div className="p-3 hover:bg-gray-800 cursor-pointer border-b border-gray-800">ZAR</div>
        <div className="p-3 hover:bg-gray-800 cursor-pointer border-b border-gray-800">XAF</div>
        <div className="p-3 hover:bg-gray-800 cursor-pointer">RWF</div>
      </div>

      {/* Hero Section */}
      <section className="relative bg-white pt-12 pb-20 overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

            {/* Left Content */}
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 bg-orange-50 text-orange-600 px-4 py-2 rounded-full text-sm font-bold mb-6">
                <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></span>
                No. 1 Leading E-Learning In Africa
              </div>

              <h1 className="text-5xl md:text-7xl font-bold text-gray-900 leading-[1.1] mb-8 tracking-tight">
                Where learning <br />
                meets innovation. <br />
                Unleash your <br />
                potential with <br />
                <span className="font-serif italic font-normal text-5xl md:text-7xl" style={{ fontFamily: 'var(--font-playfair)' }}>dynamic</span> <span className="text-orange-300 font-serif italic" style={{ fontFamily: 'var(--font-playfair)' }}>Content</span>
              </h1>

              <p className="text-lg text-gray-500 mb-10 max-w-lg leading-relaxed">
                With lots of expert instructors, and flexible, engaging content.
                Ready to embark on a journey of growth?
              </p>
            </div>

            {/* Right Content (Generated Image) */}
            <div className="relative hidden lg:block">
              <Image
                src="/hero.png"
                alt="Students and Instructors Collage"
                width={600}
                height={600}
                className="w-full h-auto object-contain transform scale-110"
                priority
              />
            </div>

          </div>
        </div>
      </section>

      {/* Categories Section (Static for now) */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold text-gray-900">Browse our top categories</h2>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            {[
              { name: 'Shoe Making', slug: 'shoe-making' },
              { name: 'Web Design', slug: 'web-design' },
              { name: 'Digital Marketing', slug: 'digital-marketing' },
              { name: 'Video Editing', slug: 'video-editing' },
              { name: 'Crypto Trading', slug: 'crypto-trading' }
            ].map((cat) => (
              <Link
                key={cat.slug}
                href={`/category/${cat.slug}`}
                className="px-6 py-3 bg-white rounded-full shadow-sm hover:shadow-md cursor-pointer transition-shadow border border-gray-100 text-gray-700 font-medium hover:border-primary-green hover:text-primary-green"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* New Courses Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Browse our new courses</h2>
              <div className="w-16 h-1 bg-primary-green mt-2 rounded-full"></div>
            </div>
            <Link href="/courses" className="text-primary-green font-medium hover:underline">View All</Link>
          </div>

          {courses.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
              {courses.map((course: any) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No new courses available.</p>
          )}
        </div>
      </section>

      <HowItWorks />

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 border-t border-gray-800">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-2xl font-bold text-primary-green mb-4">iCourse</h3>
              <p className="text-gray-400 text-sm">
                Empowering you with skills for the future. Learn at your own pace, anywhere, anytime.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><Link href="/" className="hover:text-white">Home</Link></li>
                <li><Link href="/courses" className="hover:text-white">Courses</Link></li>
                <li><Link href="/my-courses" className="hover:text-white">My Dashboard</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Support</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><Link href="#" className="hover:text-white">FAQ</Link></li>
                <li><Link href="#" className="hover:text-white">Contact Us</Link></li>
                <li><Link href="#" className="hover:text-white">Terms of Service</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Newsletter</h4>
              <p className="text-gray-400 text-sm mb-4">Get the latest updates and offers.</p>
              <div className="flex">
                <input type="email" placeholder="Enter email" className="bg-gray-800 text-white px-4 py-2 rounded-l-lg focus:outline-none w-full" />
                <button className="bg-primary-green px-4 py-2 rounded-r-lg font-bold">Go</button>
              </div>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-gray-800 text-center text-gray-500 text-sm">
            &copy; {new Date().getFullYear()} iCourse. All rights reserved.
          </div>
        </div>
      </footer>

      <WhatsAppButton />
      <AdsTracker />
    </>
  )
}
