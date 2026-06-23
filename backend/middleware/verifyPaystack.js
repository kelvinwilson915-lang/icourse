const crypto = require('crypto');

const verifyPaystackSignature = (req, res, next) => {
  const secret = process.env.PAYSTACK_WEBHOOK_SECRET;
  if (!secret || secret === 'your-webhook-secret') {
    console.warn('Paystack webhook secret not set. Skipping signature verification.');
    return next();
  }

  const hash = crypto.createHmac('sha512', secret)
    .update(JSON.stringify(req.body))
    .digest('hex');

  if (hash === req.headers['x-paystack-signature']) {
    return next();
  }

  res.status(400).send('Invalid signature');
};

module.exports = verifyPaystackSignature;
