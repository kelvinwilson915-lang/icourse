const puppeteer = require('puppeteer')
const { createClient } = require('@supabase/supabase-js')
const { uploadAttachment, BUCKETS } = require('./storage')
const crypto = require('crypto')

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY
)

// ============================================
// GENERATE CERTIFICATE
// ============================================
async function generateCertificate(certificateData) {
    try {
        const {
            user_id,
            course_id,
            user_name,
            course_title,
            instructor_name,
            completion_date,
        } = certificateData

        // Check if certificate already exists
        const { data: existingCert } = await supabase
            .from('certificates')
            .select('*')
            .eq('user_id', user_id)
            .eq('course_id', course_id)
            .single()

        if (existingCert) {
            return {
                success: true,
                certificate: existingCert,
                message: 'Certificate already exists',
            }
        }

        // Get instructor details
        const { data: course } = await supabase
            .from('courses')
            .select(
                `
        *,
        instructor:instructors(id, display_name)
      `
            )
            .eq('id', course_id)
            .single()

        if (!course) {
            throw new Error('Course not found')
        }

        // Generate unique certificate number and verification code
        const certificate_number = `ICOURSE-${Date.now()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`
        const verification_code = crypto.randomBytes(8).toString('hex').toUpperCase()

        // Generate PDF
        const pdfBuffer = await generateCertificatePDF({
            user_name,
            course_title: course_title || course.title,
            instructor_name: instructor_name || course.instructor.display_name,
            completion_date: completion_date || new Date().toISOString(),
            certificate_number,
            verification_code,
        })

        // Upload to Supabase Storage
        const fileName = `${user_id}_${course_id}_${Date.now()}.pdf`
        const { data: uploadData, error: uploadError } = await supabase.storage
            .from(BUCKETS.CERTIFICATES)
            .upload(fileName, pdfBuffer, {
                contentType: 'application/pdf',
                upsert: false,
            })

        if (uploadError) throw uploadError

        const { data: urlData } = supabase.storage
            .from(BUCKETS.CERTIFICATES)
            .getPublicUrl(uploadData.path)

        // Save certificate record
        const { data: certificate, error } = await supabase
            .from('certificates')
            .insert({
                certificate_number,
                user_id,
                course_id,
                instructor_id: course.instructor.id,
                pdf_url: urlData.publicUrl,
                verification_code,
                issued_at: new Date().toISOString(),
                is_valid: true,
            })
            .select()
            .single()

        if (error) throw error

        return {
            success: true,
            certificate,
            message: 'Certificate generated successfully',
        }
    } catch (error) {
        console.error('Error generating certificate:', error)
        throw error
    }
}

// ============================================
// GENERATE CERTIFICATE PDF
// ============================================
async function generateCertificatePDF(data) {
    let browser

    try {
        browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        })

        const page = await browser.newPage()

        // Create HTML template
        const html = getCertificateHTML(data)

        await page.setContent(html, { waitUntil: 'networkidle0' })

        // Generate PDF
        const pdf = await page.pdf({
            format: 'A4',
            landscape: true,
            printBackground: true,
            margin: { top: 0, right: 0, bottom: 0, left: 0 },
        })

        await browser.close()

        return pdf
    } catch (error) {
        if (browser) await browser.close()
        console.error('Error generating PDF:', error)
        throw error
    }
}

// ============================================
// CERTIFICATE HTML TEMPLATE
// ============================================
function getCertificateHTML(data) {
    const {
        user_name,
        course_title,
        instructor_name,
        completion_date,
        certificate_number,
        verification_code,
    } = data

    const formattedDate = new Date(completion_date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    })

    return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Arial', sans-serif;
          background: linear-gradient(135deg, #10B981 0%, #FBBF24 100%);
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          padding: 40px;
        }
        
        .certificate {
          background: white;
          width: 100%;
          max-width: 1000px;
          padding: 60px;
          border-radius: 20px;
          box-shadow: 0 10px 50px rgba(0,0,0,0.3);
          text-align: center;
          position: relative;
        }
        
        .certificate::before {
          content: '';
          position: absolute;
          top: 30px;
          left: 30px;
          right: 30px;
          bottom: 30px;
          border: 3px solid #10B981;
          border-radius: 15px;
          pointer-events: none;
        }
        
        .logo {
          font-size: 48px;
          font-weight: bold;
          color: #10B981;
          margin-bottom: 20px;
        }
        
        .title {
          font-size: 52px;
          font-weight: bold;
          color: #1F2937;
          margin-bottom: 30px;
          text-transform: uppercase;
          letter-spacing: 4px;
        }
        
        .subtitle {
          font-size: 20px;
          color: #6B7280;
          margin-bottom: 40px;
        }
        
        .recipient {
          font-size: 22px;
          color: #4B5563;
          margin-bottom: 10px;
        }
        
        .recipient-name {
          font-size: 48px;
          font-weight: bold;
          color: #10B981;
          margin:20px 0;
          text-decoration: underline;
          text-decoration-color: #FBBF24;
          text-decoration-thickness: 3px;
        }
        
        .course-info {
          font-size: 20px;
          color: #4B5563;
          margin: 30px 0;
          line-height: 1.8;
        }
        
        .course-title {
          font-size: 28px;
          font-weight: bold;
          color: #1F2937;
          margin: 10px 0;
        }
        
        .footer {
          display: flex;
          justify-content: space-between;
          margin-top: 60px;
          padding-top: 30px;
          border-top: 2px solid #E5E7EB;
        }
        
        .signature {
          text-align: center;
        }
        
        .signature-line {
          width: 200px;
          border-top: 2px solid #1F2937;
          margin: 20px auto 10px;
        }
        
        .signature-name {
          font-size: 18px;
          font-weight: bold;
          color: #1F2937;
        }
        
        .signature-title {
          font-size: 14px;
          color: #6B7280;
          margin-top: 5px;
        }
        
        .meta {
          font-size: 12px;
          color: #9CA3AF;
          margin-top: 40px;
          text-align: center;
        }
        
        .verification {
          background: #F3F4F6;
          padding: 15px;
          border-radius: 10px;
          margin-top: 20px;
        }
        
        .verification-code {
          font-family: 'Courier New', monospace;
          font-size: 14px;
          font-weight: bold;
          color: #10B981;
        }
      </style>
    </head>
    <body>
      <div class="certificate">
        <div class="logo">iCourse</div>
        
        <div class="title">Certificate of Completion</div>
        
        <div class="subtitle">This certifies that</div>
        
        <div class="recipient-name">${user_name}</div>
        
        <div class="course-info">
          has successfully completed the course
        </div>
        
        <div class="course-title">${course_title}</div>
        
        <div class="course-info">
          on ${formattedDate}
        </div>
        
        <div class="footer">
          <div class="signature">
            <div class="signature-line"></div>
            <div class="signature-name">${instructor_name}</div>
            <div class="signature-title">Course Instructor</div>
          </div>
          
          <div class="signature">
            <div class="signature-line"></div>
            <div class="signature-name">iCourse Platform</div>
            <div class="signature-title">Learning Platform</div>
          </div>
        </div>
        
        <div class="verification">
          <div>Certificate No: <span class="verification-code">${certificate_number}</span></div>
          <div style="margin-top: 5px;">Verification Code: <span class="verification-code">${verification_code}</span></div>
        </div>
        
        <div class="meta">
          Verify this certificate at icourse.com/verify/${verification_code}
        </div>
      </div>
    </body>
    </html>
  `
}

// ============================================
// VERIFY CERTIFICATE
// ============================================
async function verifyCertificate(verificationCode) {
    try {
        const { data: certificate, error } = await supabase
            .from('certificates')
            .select(
                `
        *,
        user:users(first_name, last_name, email),
        course:courses(title),
        instructor:instructors(display_name)
      `
            )
            .eq('verification_code', verificationCode)
            .eq('is_valid', true)
            .single()

        if (error || !certificate) {
            return {
                valid: false,
                message: 'Certificate not found or invalid',
            }
        }

        return {
            valid: true,
            certificate: {
                certificate_number: certificate.certificate_number,
                user_name: `${certificate.user.first_name} ${certificate.user.last_name}`,
                course_title: certificate.course.title,
                instructor_name: certificate.instructor.display_name,
                issued_date: certificate.issued_at,
            },
        }
    } catch (error) {
        console.error('Error verifying certificate:', error)
        throw error
    }
}

// ============================================
// GET USER CERTIFICATES
// ============================================
async function getUserCertificates(userId) {
    try {
        const { data: certificates, error } = await supabase
            .from('certificates')
            .select(
                `
        *,
        course:courses(title, thumbnail_url),
        instructor:instructors(display_name)
      `
            )
            .eq('user_id', userId)
            .eq('is_valid', true)
            .order('issued_at', { ascending: false })

        if (error) throw error

        return certificates || []
    } catch (error) {
        console.error('Error fetching certificates:', error)
        throw error
    }
}

module.exports = {
    generateCertificate,
    verifyCertificate,
    getUserCertificates,
}
