import { NextRequest, NextResponse } from 'next/server'

// Placeholder for Gemini API Key - Replace with your actual key
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'YOUR_KEY_HERE'

// iCourse Available Courses - This will be your source of truth
const AVAILABLE_COURSES = [
  { id: 1, title: 'Python for Beginners', url: '/courses/python-intro' },
  { id: 2, title: 'Advanced Data Analysis with Pandas', url: '/courses/pandas' },
  { id: 3, title: 'Graphic Design Masterclass', url: '/courses/design' },
  { id: 4, title: 'Digital Marketing 101', url: '/courses/marketing' },
  { id: 5, title: 'Full Stack Web Dev (React & Node)', url: '/courses/web-dev' },
]

export async function POST(request: NextRequest) {
  try {
    const { careerGoal } = await request.json()

    if (!careerGoal || careerGoal.trim().length === 0) {
      return NextResponse.json(
        { error: 'Career goal is required' },
        { status: 400 }
      )
    }

    // Check if API key is configured
    if (GEMINI_API_KEY === 'YOUR_KEY_HERE') {
      // Return a demo response for testing
      return NextResponse.json({
        roadmap: generateDemoRoadmap(careerGoal),
      })
    }

    // Create the system instruction
    const systemInstruction = `You are an academic counselor for iCourse, an e-learning platform. Your role is to analyze users' career goals and create a personalized 3-step learning path using ONLY the courses available in our catalog.

Available Courses:
${AVAILABLE_COURSES.map((c) => `- ${c.title} (URL: ${c.url})`).join('\n')}

Rules:
1. You MUST recommend ONLY courses from the list above
2. Create a 3-step learning path (beginner → intermediate → advanced)
3. If no perfect match exists, recommend the closest relevant courses
4. Format your response as an HTML ordered list with clickable course links
5. Be encouraging and professional
6. If absolutely no courses match, politely apologize and suggest browsing all courses

Response Format:
<div class="space-y-3">
  <p class="font-semibold text-gray-900">Here's your personalized learning path to become [career goal]:</p>
  <ol class="list-decimal list-inside space-y-2 text-gray-700">
    <li><strong>Step 1:</strong> Start with <a href="[url]" class="text-primary-green font-semibold hover:underline">[Course Title]</a> - [brief reason]</li>
    <li><strong>Step 2:</strong> Continue with <a href="[url]" class="text-primary-green font-semibold hover:underline">[Course Title]</a> - [brief reason]</li>
    <li><strong>Step 3:</strong> Master your skills with <a href="[url]" class="text-primary-green font-semibold hover:underline">[Course Title]</a> - [brief reason]</li>
  </ol>
  <p class="text-sm text-gray-600 mt-3">💡 Ready to start? Click on any course to learn more!</p>
</div>`

    // Call Google Gemini API
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`

    console.log('Calling Gemini API for career goal:', careerGoal)

    const response = await fetch(geminiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `${systemInstruction}\n\nUser's Career Goal: "${careerGoal}"`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 800,
        },
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Gemini API Error Status:', response.status)
      console.error('Gemini API Error Response:', errorText)

      // Fall back to demo mode if API fails
      console.log('Falling back to demo mode')
      return NextResponse.json({
        roadmap: generateDemoRoadmap(careerGoal),
      })
    }

    const data = await response.json()
    console.log('Gemini API Success')

    const roadmap =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      'Unable to generate roadmap. Please try again.'

    return NextResponse.json({ roadmap })
  } catch (error) {
    console.error('Error in AI Compass:', error)

    // Fall back to demo mode on any error
    try {
      const { careerGoal } = await request.json()
      return NextResponse.json({
        roadmap: generateDemoRoadmap(careerGoal),
      })
    } catch {
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  }
}

// Demo roadmap generator for testing without API key
function generateDemoRoadmap(careerGoal: string): string {
  const goal = careerGoal.toLowerCase()

  // Check for shoe making
  if (goal.includes('shoe') || goal.includes('footwear') || goal.includes('cobbler')) {
    return `
      <div class="space-y-3">
        <p class="font-semibold text-gray-900">Great choice! While we don't have a specific shoe-making course yet, here's how you can start:</p>
        <ol class="list-decimal list-inside space-y-2 text-gray-700">
          <li><strong>Step 1:</strong> Start with <a href="/courses/design" class="text-primary-green font-semibold hover:underline">Graphic Design Masterclass</a> - Learn design principles for creating shoe sketches</li>
          <li><strong>Step 2:</strong> Continue with <a href="/courses/marketing" class="text-primary-green font-semibold hover:underline">Digital Marketing 101</a> - Build your brand and reach customers</li>
          <li><strong>Step 3:</strong> Explore <a href="/courses/web-dev" class="text-primary-green font-semibold hover:underline">Full Stack Web Dev</a> - Create an online store for your shoes</li>
        </ol>
        <p class="text-sm text-gray-600 mt-3">💡 Ready to start? Click on any course to learn more!</p>
      </div>
    `
  }

  // Simple keyword matching for demo
  if (goal.includes('data') || goal.includes('analyst') || goal.includes('python')) {
    return `
      <div class="space-y-3">
        <p class="font-semibold text-gray-900">Here's your personalized learning path to become a Data Analyst:</p>
        <ol class="list-decimal list-inside space-y-2 text-gray-700">
          <li><strong>Step 1:</strong> Start with <a href="/courses/python-intro" class="text-primary-green font-semibold hover:underline">Python for Beginners</a> - Build a solid foundation in programming</li>
          <li><strong>Step 2:</strong> Continue with <a href="/courses/pandas" class="text-primary-green font-semibold hover:underline">Advanced Data Analysis with Pandas</a> - Master data manipulation and analysis</li>
          <li><strong>Step 3:</strong> Expand your skills with <a href="/courses/marketing" class="text-primary-green font-semibold hover:underline">Digital Marketing 101</a> - Learn how to present data insights</li>
        </ol>
        <p class="text-sm text-gray-600 mt-3">💡 Ready to start? Click on any course to learn more!</p>
      </div>
    `
  }

  if (goal.includes('design') || goal.includes('graphic') || goal.includes('creative')) {
    return `
      <div class="space-y-3">
        <p class="font-semibold text-gray-900">Here's your personalized learning path to become a Designer:</p>
        <ol class="list-decimal list-inside space-y-2 text-gray-700">
          <li><strong>Step 1:</strong> Start with <a href="/courses/design" class="text-primary-green font-semibold hover:underline">Graphic Design Masterclass</a> - Master design fundamentals and tools</li>
          <li><strong>Step 2:</strong> Continue with <a href="/courses/marketing" class="text-primary-green font-semibold hover:underline">Digital Marketing 101</a> - Learn how to market your designs</li>
          <li><strong>Step 3:</strong> Build your portfolio with <a href="/courses/web-dev" class="text-primary-green font-semibold hover:underline">Full Stack Web Dev</a> - Create stunning web experiences</li>
        </ol>
        <p class="text-sm text-gray-600 mt-3">💡 Ready to start? Click on any course to learn more!</p>
      </div>
    `
  }

  if (goal.includes('web') || goal.includes('developer') || goal.includes('full stack')) {
    return `
      <div class="space-y-3">
        <p class="font-semibold text-gray-900">Here's your personalized learning path to become a Web Developer:</p>
        <ol class="list-decimal list-inside space-y-2 text-gray-700">
          <li><strong>Step 1:</strong> Start with <a href="/courses/python-intro" class="text-primary-green font-semibold hover:underline">Python for Beginners</a> - Learn programming basics</li>
          <li><strong>Step 2:</strong> Continue with <a href="/courses/web-dev" class="text-primary-green font-semibold hover:underline">Full Stack Web Dev (React & Node)</a> - Master modern web development</li>
          <li><strong>Step 3:</strong> Enhance your skills with <a href="/courses/design" class="text-primary-green font-semibold hover:underline">Graphic Design Masterclass</a> - Create beautiful user interfaces</li>
        </ol>
        <p class="text-sm text-gray-600 mt-3">💡 Ready to start? Click on any course to learn more!</p>
      </div>
    `
  }

  // Default response
  return `
    <div class="space-y-3">
      <p class="font-semibold text-gray-900">Based on your goal: "${careerGoal}"</p>
      <p class="text-gray-700">We recommend starting with these popular courses:</p>
      <ol class="list-decimal list-inside space-y-2 text-gray-700">
        <li><strong>Step 1:</strong> Explore <a href="/courses/python-intro" class="text-primary-green font-semibold hover:underline">Python for Beginners</a> - A great foundation for any tech career</li>
        <li><strong>Step 2:</strong> Check out <a href="/courses/marketing" class="text-primary-green font-semibold hover:underline">Digital Marketing 101</a> - Essential for promoting your skills</li>
        <li><strong>Step 3:</strong> Browse <a href="/" class="text-primary-green font-semibold hover:underline">all our courses</a> to find the perfect match!</li>
      </ol>
      <p class="text-sm text-gray-600 mt-3">💡 Ready to start? Click on any course to learn more!</p>
    </div>
  `
}
