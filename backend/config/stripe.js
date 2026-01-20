const stripe = require('stripe');

// Initialize Stripe with secret key
const stripeInstance = process.env.STRIPE_SECRET_KEY 
  ? stripe(process.env.STRIPE_SECRET_KEY)
  : null;

// Check if Stripe is properly configured
const isStripeConfigured = () => {
  return !!(process.env.STRIPE_SECRET_KEY && 
           process.env.STRIPE_SECRET_KEY.startsWith('sk_'));
};

// Get Stripe configuration status
const getStripeStatus = () => {
  if (!process.env.STRIPE_SECRET_KEY) {
    return {
      configured: false,
      mode: 'disabled',
      message: 'Stripe secret key not configured'
    };
  }

  const isTest = process.env.STRIPE_SECRET_KEY.includes('test');
  const isLive = process.env.STRIPE_SECRET_KEY.includes('live');

  return {
    configured: true,
    mode: isTest ? 'test' : isLive ? 'live' : 'unknown',
    message: `Stripe configured in ${isTest ? 'test' : isLive ? 'live' : 'unknown'} mode`
  };
};

// Create payment intent with error handling
const createPaymentIntent = async (amount, currency = 'usd', metadata = {}) => {
  if (!stripeInstance) {
    throw new Error('Stripe not configured');
  }

  try {
    const paymentIntent = await stripeInstance.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency,
      metadata,
      automatic_payment_methods: {
        enabled: true,
      },
    });

    return paymentIntent;
  } catch (error) {
    console.error('Stripe payment intent creation failed:', error);
    throw new Error(`Payment intent creation failed: ${error.message}`);
  }
};

// Retrieve payment intent
const retrievePaymentIntent = async (paymentIntentId) => {
  if (!stripeInstance) {
    throw new Error('Stripe not configured');
  }

  try {
    return await stripeInstance.paymentIntents.retrieve(paymentIntentId);
  } catch (error) {
    console.error('Stripe payment intent retrieval failed:', error);
    throw new Error(`Payment intent retrieval failed: ${error.message}`);
  }
};

// Construct webhook event
const constructWebhookEvent = (payload, signature) => {
  if (!stripeInstance || !process.env.STRIPE_WEBHOOK_SECRET) {
    throw new Error('Stripe webhook not configured');
  }

  try {
    return stripeInstance.webhooks.constructEvent(
      payload,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (error) {
    console.error('Stripe webhook verification failed:', error);
    throw new Error(`Webhook verification failed: ${error.message}`);
  }
};

module.exports = {
  stripe: stripeInstance,
  isStripeConfigured,
  getStripeStatus,
  createPaymentIntent,
  retrievePaymentIntent,
  constructWebhookEvent
};