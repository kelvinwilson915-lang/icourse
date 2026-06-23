const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

/**
 * Send welcome email to new user with course access details
 * @param {Object} params - Email parameters
 * @param {string} params.to - Recipient email
 * @param {string} params.userName - User's name
 * @param {Array} params.courses - Array of course objects
 * @param {string} params.orderReference - Order reference/transaction ID
 */
async function sendWelcomeEmail({ to, userName, courses, orderReference }) {
    try {
        const courseList = courses
            .map(course => `• ${course.title} - ₦${course.price.toLocaleString()}`)
            .join('\n');

        const totalAmount = courses.reduce((sum, course) => sum + course.price, 0);

        const { data, error } = await resend.emails.send({
            from: 'iCourse <noreply@icourse.com>',
            to: [to],
            subject: '🎉 Welcome to iCourse - Your Course is Ready!',
            html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #10B981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9fafb; padding: 30px; }
            .course-box { background: white; border-left: 4px solid #10B981; padding: 15px; margin: 15px 0; border-radius: 5px; }
            .button { display: inline-block; background: #10B981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎓 Welcome to iCourse!</h1>
              <p>Your learning journey starts now</p>
            </div>
            <div class="content">
              <h2>Hi ${userName || 'there'},</h2>
              <p>Thank you for your purchase! Your payment has been confirmed and you now have instant access to your course(s).</p>
              
              <div class="course-box">
                <h3>📚 Your Courses:</h3>
                <pre style="font-family: inherit; margin: 10px 0;">${courseList}</pre>
                <p><strong>Total Paid:</strong> ₦${totalAmount.toLocaleString()}</p>
                <p><strong>Order Reference:</strong> ${orderReference}</p>
              </div>

              <p>Ready to start learning?</p>
              <a href="${process.env.FRONTEND_URL}/my-courses" class="button">Access My Courses</a>

              <p style="margin-top: 30px;">If you have any questions, feel free to reach out to our support team.</p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} iCourse. All rights reserved.</p>
              <p>You received this email because you made a purchase on iCourse.</p>
            </div>
          </div>
        </body>
        </html>
      `,
        });

        if (error) {
            console.error('Resend error:', error);
            return { success: false, error };
        }

        console.log('Email sent successfully:', data);
        return { success: true, data };
    } catch (error) {
        console.error('Error sending email:', error);
        return { success: false, error: error.message };
    }
}

module.exports = {
    sendWelcomeEmail,
};
