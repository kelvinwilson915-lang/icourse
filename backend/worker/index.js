const { Worker } = require('bullmq');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const connection = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: process.env.REDIS_PORT || 6379,
};

const sheetsSyncWorker = new Worker('sheets-sync', async (job) => {
  const { orderId } = job.data;
  console.log(`Processing Google Sheets sync for order ${orderId}`);
  // Mock implementation of Google Sheets sync
  try {
    await prisma.order.update({
      where: { id: orderId },
      data: { synced_to_sheets: true },
    });
    await prisma.sheetsSync.create({
      data: {
        order_id: orderId,
        status: 'success',
      },
    });
    console.log(`Google Sheets sync successful for order ${orderId}`);
  } catch (error) {
    console.error(`Google Sheets sync failed for order ${orderId}:`, error);
    await prisma.sheetsSync.create({
      data: {
        order_id: orderId,
        status: 'failed',
        error_message: error.message,
      },
    });
  }
}, { connection });

const webhookProcessWorker = new Worker('webhook-process', async (job) => {
  const { orderId } = job.data;
  console.log(`Processing webhook for order ${orderId}`);
  // Mock implementation of background processing
  try {
    // 1. Create Supabase auth (mock)
    console.log(`Creating Supabase auth for user related to order ${orderId}`);
    // 2. Send email (mock)
    console.log(`Sending email for order ${orderId}`);
    console.log(`Webhook processing successful for order ${orderId}`);
  } catch (error) {
    console.error(`Webhook processing failed for order ${orderId}:`, error);
  }
}, { connection });

console.log('Worker started...');
