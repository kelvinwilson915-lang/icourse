// const supabase = require('./supabase');
const { sendWelcomeEmail } = require('./email');
const { appendOrderToSheet } = require('./sheets');

// Mock queue implementation - In production, use BullMQ with Redis
const mockQueue = {
  webhookProcess: [],
  sheetsSync: [],
};

/**
 * Process webhook job - Send email to user
 */
async function processWebhookJob(job) {
  try {
    console.log('Processing webhook job:', job);
    const { orderId } = job;

    // Fetch order with course details
    // const { data: order, error: orderError } = await supabase
    //   .from('orders')
    //   .select('*')
    //   .eq('id', orderId)
    //   .single();

    // if (orderError || !order) {
    //   console.error('Order not found:', orderError);
    //   return;
    // }

    // // Fetch user details
    // const { data: { user }, error: userError } = await supabase.auth.admin.getUserById(order.user_id);

    // if (userError) {
    //   console.error('User not found:', userError);
    //   return;
    // }

    // // Fetch course details
    // const { data: courses, error: coursesError } = await supabase
    //   .from('courses')
    //   .select('*')
    //   .in('id', order.course_ids);

    // if (coursesError || !courses) {
    //   console.error('Courses not found:', coursesError);
    //   return;
    // }

    // Mock data for demonstration
    const order = {
      id: orderId,
      user_id: 'mock-user-id',
      course_ids: ['course-1', 'course-2'],
      total_amount: 100,
      provider_txn_id: 'txn-123',
      status: 'completed',
    };
    const user = {
      email: 'test@example.com',
      user_metadata: { name: 'Test User' },
    };
    const courses = [
      { id: 'course-1', title: 'Mock Course 1' },
      { id: 'course-2', title: 'Mock Course 2' },
    ];


    // Send welcome email
    const emailResult = await sendWelcomeEmail({
      to: user.email,
      userName: user.user_metadata?.name || user.email.split('@')[0],
      courses: courses,
      orderReference: order.provider_txn_id,
    });

    if (emailResult.success) {
      console.log(`✅ Welcome email sent to ${user.email}`);
    } else {
      console.error('Failed to send email:', emailResult.error);
    }
  } catch (error) {
    console.error('Error processing webhook job:', error);
  }
}

/**
 * Process sheets sync job - Append order to Google Sheet
 */
async function processSheetsSyncJob(job) {
  try {
    console.log('Processing sheets sync job:', job);
    const { orderId } = job;

    // Fetch order with course details
    // const { data: order, error: orderError } = await supabase
    //   .from('orders')
    //   .select('*')
    //   .eq('id', orderId)
    //   .single();

    // if (orderError || !order) {
    //   console.error('Order not found:', orderError);
    //   return;
    // }

    // // Fetch user details
    // const { data: { user }, error: userError } = await supabase.auth.admin.getUserById(order.user_id);

    // if (userError) {
    //   console.error('User not found:', userError);
    //   return;
    // }

    // // Fetch course details
    // const { data: courses, error: coursesError } = await supabase
    //   .from('courses')
    //   .select('*')
    //   .in('id', order.course_ids);

    // if (coursesError || !courses) {
    //   console.error('Courses not found:', coursesError);
    //   return;
    // }

    // Mock data for demonstration
    const order = {
      id: orderId,
      user_id: 'mock-user-id',
      course_ids: ['course-1', 'course-2'],
      total_amount: 100,
      provider_txn_id: 'txn-123',
      status: 'completed',
    };
    const user = {
      email: 'test@example.com',
      user_metadata: { name: 'Test User' },
    };
    const courses = [
      { id: 'course-1', title: 'Mock Course 1' },
      { id: 'course-2', title: 'Mock Course 2' },
    ];

    // Append to Google Sheet
    const sheetResult = await appendOrderToSheet({
      orderId: order.id,
      userEmail: user.email,
      userName: user.user_metadata?.name || 'N/A',
      courseNames: courses.map(c => c.title),
      totalAmount: order.total_amount,
      transactionId: order.provider_txn_id,
      status: order.status,
    });

    if (sheetResult.success) {
      console.log('✅ Order synced to Google Sheet');
    } else {
      console.error('Failed to sync to sheet:', sheetResult.error);
    }
  } catch (error) {
    console.error('Error processing sheets sync job:', error);
  }
}

// Process queues in the background
setInterval(() => {
  if (mockQueue.webhookProcess.length > 0) {
    const job = mockQueue.webhookProcess.shift();
    processWebhookJob(job);
  }
  if (mockQueue.sheetsSync.length > 0) {
    const job = mockQueue.sheetsSync.shift();
    processSheetsSyncJob(job);
  }
}, 1000); // Process every second

function addWebhookProcessJob(data) {
  console.log('Adding webhook process job:', data);
  mockQueue.webhookProcess.push(data);
}

function addSheetsSyncJob(data) {
  console.log('Adding sheets sync job:', data);
  mockQueue.sheetsSync.push(data);
}

module.exports = {
  addWebhookProcessJob,
  addSheetsSyncJob,
};
