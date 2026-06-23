const { google } = require('googleapis');

// Initialize Google Sheets API
let sheets;
let auth;

async function initializeSheets() {
    if (sheets) return sheets;

    try {
        // Parse the service account credentials from environment variable
        const credentials = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY);

        auth = new google.auth.GoogleAuth({
            credentials,
            scopes: ['https://www.googleapis.com/auth/spreadsheets'],
        });

        sheets = google.sheets({ version: 'v4', auth });
        console.log('Google Sheets API initialized');
        return sheets;
    } catch (error) {
        console.error('Error initializing Google Sheets:', error);
        throw error;
    }
}

/**
 * Append order data to Google Sheet
 * @param {Object} orderData - Order information
 * @param {string} orderData.orderId - Order ID
 * @param {string} orderData.userEmail - User email
 * @param {string} orderData.userName - User name
 * @param {Array} orderData.courseNames - Array of course names
 * @param {number} orderData.totalAmount - Total order amount
 * @param {string} orderData.transactionId - Payment transaction ID
 * @param {string} orderData.status - Order status
 */
async function appendOrderToSheet(orderData) {
    try {
        const sheetsClient = await initializeSheets();
        const spreadsheetId = process.env.GOOGLE_SHEET_ID;

        if (!spreadsheetId) {
            console.warn('GOOGLE_SHEET_ID not configured, skipping sheet sync');
            return { success: false, error: 'Sheet ID not configured' };
        }

        const timestamp = new Date().toISOString();
        const courseList = orderData.courseNames.join(', ');

        // Append row to sheet
        const response = await sheetsClient.spreadsheets.values.append({
            spreadsheetId,
            range: 'Orders!A:H', // Assuming sheet named "Orders" with columns A-H
            valueInputOption: 'RAW',
            resource: {
                values: [
                    [
                        timestamp,
                        orderData.orderId,
                        orderData.userEmail,
                        orderData.userName || 'N/A',
                        courseList,
                        orderData.totalAmount,
                        orderData.transactionId,
                        orderData.status,
                    ],
                ],
            },
        });

        console.log('Order appended to Google Sheet:', response.data);
        return { success: true, data: response.data };
    } catch (error) {
        console.error('Error appending to Google Sheet:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Create the Orders sheet with headers if it doesn't exist
 */
async function ensureOrdersSheetExists() {
    try {
        const sheetsClient = await initializeSheets();
        const spreadsheetId = process.env.GOOGLE_SHEET_ID;

        if (!spreadsheetId) {
            console.warn('GOOGLE_SHEET_ID not configured');
            return;
        }

        // Check if Orders sheet exists
        const spreadsheet = await sheetsClient.spreadsheets.get({
            spreadsheetId,
        });

        const orderSheet = spreadsheet.data.sheets.find(
            sheet => sheet.properties.title === 'Orders'
        );

        if (!orderSheet) {
            // Create Orders sheet with headers
            await sheetsClient.spreadsheets.batchUpdate({
                spreadsheetId,
                resource: {
                    requests: [
                        {
                            addSheet: {
                                properties: {
                                    title: 'Orders',
                                },
                            },
                        },
                    ],
                },
            });

            // Add headers
            await sheetsClient.spreadsheets.values.update({
                spreadsheetId,
                range: 'Orders!A1:H1',
                valueInputOption: 'RAW',
                resource: {
                    values: [
                        [
                            'Timestamp',
                            'Order ID',
                            'User Email',
                            'User Name',
                            'Courses',
                            'Amount (₦)',
                            'Transaction ID',
                            'Status',
                        ],
                    ],
                },
            });

            console.log('Orders sheet created with headers');
        }
    } catch (error) {
        console.error('Error ensuring Orders sheet exists:', error);
    }
}

module.exports = {
    appendOrderToSheet,
    ensureOrdersSheetExists,
};
