import React, { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { CreditCard, X, AlertCircle, Shield, AlertTriangle } from 'lucide-react';

// Only initialize Stripe if publishable key is available and enabled
const isStripeEnabled = process.env.REACT_APP_STRIPE_ENABLED === 'true';
const isDemoMode = process.env.REACT_APP_DEMO_MODE === 'true';

const stripePromise = (process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY && isStripeEnabled)
  ? loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY)
  : null;

const cardElementOptions = {
  style: {
    base: {
      fontSize: '16px',
      color: '#334155',
      fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
      '::placeholder': {
        color: '#94a3b8',
      },
    },
    invalid: {
      color: '#dc2626',
    },
  },
};

function InnerPayment({ task, authAxios, onClose, onPaid }) {
  const stripe = useStripe();
  const elements = useElements();
  const [amount, setAmount] = useState(task.paymentAmount || 100);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    
    setLoading(true);
    setError('');
    
    try {
      // Create PaymentIntent on server (stores reference on task)
      const { data } = await authAxios.post('/api/payments/create-payment-intent', { amount, taskId: task._id });
      const clientSecret = data.clientSecret;

      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: { card: elements.getElement(CardElement) }
      });

      if (result.error) {
        setError(result.error.message);
        setLoading(false);
        return;
      }

      if (result.paymentIntent && result.paymentIntent.status === 'succeeded') {
        // Notify parent to update UI
        onPaid(amount);
      } else {
        setError('Thanh toán chưa hoàn thành');
      }
    } catch (err) {
      console.error(err);
      setError('Thanh toán thất bại. Vui lòng thử lại.');
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fade-in">
      <Card className="max-w-md w-full animate-slide-up">
        {/* Header */}
        <CardHeader className="bg-muted/50 border-b">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center">
              <CreditCard className="icon-md mr-2" />
              Thanh toán
            </CardTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-8 w-8"
            >
              <X className="icon-sm" />
            </Button>
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            Thanh toán cho: <Badge variant="outline">{task.title}</Badge>
          </p>
        </CardHeader>

        {/* Form */}
        <CardContent className="p-6">
          <form onSubmit={submit}>
            <div className="mb-6">
              <label htmlFor="amount" className="block text-sm font-medium text-foreground mb-3">
                Số tiền (USD)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground font-medium">$</span>
                <input
                  id="amount"
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="input-field pl-10"
                  min="1"
                  step="0.01"
                  required
                />
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-foreground mb-3">
                Thông tin thẻ
              </label>
              <div className="border border-input rounded-xl p-4 focus-within:ring-2 focus-within:ring-ring focus-within:border-transparent transition-all duration-200 bg-background">
                <CardElement options={cardElementOptions} />
              </div>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-xl">
                <div className="flex items-center">
                  <AlertCircle className="icon-md text-destructive mr-2" />
                  <p className="text-sm text-destructive">{error}</p>
                </div>
              </div>
            )}

            <div className="flex space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={loading}
                className="flex-1"
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={!stripe || loading}
                className="flex-1"
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-2 icon-sm text-primary-foreground" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Đang xử lý...
                  </div>
                ) : (
                  `Thanh toán $${amount}`
                )}
              </Button>
            </div>
          </form>

          {/* Footer */}
          <div className="mt-6 pt-4 border-t border-border">
            <div className="flex items-center justify-center">
              <Shield className="icon-sm text-muted-foreground mr-2" />
              <p className="text-xs text-muted-foreground text-center">
                Thông tin thẻ được bảo mật bởi Stripe. Chúng tôi không lưu trữ thông tin thẻ của bạn.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function PaymentModal(props) {
  // Check Stripe configuration status
  const hasStripeKey = !!process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY;
  const isEnabled = isStripeEnabled;
  const inDemoMode = isDemoMode;

  // If Stripe is not configured or disabled, show configuration message
  if (!hasStripeKey || !isEnabled || inDemoMode) {
    const getStatusMessage = () => {
      if (!hasStripeKey) {
        return {
          title: "Stripe chưa được cấu hình",
          message: "Stripe API key chưa được cấu hình. Đây là tính năng demo.",
          icon: AlertTriangle,
          color: "yellow"
        };
      }
      if (!isEnabled) {
        return {
          title: "Stripe đã tắt",
          message: "Stripe đã được cấu hình nhưng đang tắt. Bật REACT_APP_STRIPE_ENABLED=true để sử dụng.",
          icon: AlertTriangle,
          color: "orange"
        };
      }
      if (inDemoMode) {
        return {
          title: "Chế độ Demo",
          message: "Đang chạy ở chế độ demo. Tắt REACT_APP_DEMO_MODE để sử dụng Stripe thực tế.",
          icon: AlertCircle,
          color: "blue"
        };
      }
    };

    const status = getStatusMessage();
    const IconComponent = status.icon;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fade-in">
        <Card className="max-w-md w-full animate-slide-up">
          <CardHeader className="bg-muted/50 border-b">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center">
                <IconComponent className={`icon-md mr-2 text-${status.color}-500`} />
                {status.title}
              </CardTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={props.onClose}
                className="h-8 w-8"
              >
                <X className="icon-sm" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="text-center">
              <IconComponent className={`w-16 h-16 text-${status.color}-500 mx-auto mb-4`} />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Thanh toán chưa khả dụng
              </h3>
              <p className="text-muted-foreground mb-6">
                {status.message}
              </p>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Để sử dụng thanh toán thực tế:
                </p>
                <ul className="text-xs text-muted-foreground text-left space-y-1 bg-muted/50 p-4 rounded-lg">
                  <li>• Tạo tài khoản tại <a href="https://stripe.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">stripe.com</a></li>
                  <li>• Lấy Publishable Key và Secret Key</li>
                  <li>• Cập nhật file .env với keys</li>
                  <li>• Đặt REACT_APP_STRIPE_ENABLED=true</li>
                  <li>• Đặt REACT_APP_DEMO_MODE=false</li>
                </ul>
              </div>
              <div className="flex space-x-3 mt-6">
                <Button
                  variant="outline"
                  onClick={props.onClose}
                  className="flex-1"
                >
                  Đóng
                </Button>
                <Button
                  onClick={() => {
                    window.open('https://stripe.com/docs/keys', '_blank');
                  }}
                  className="flex-1"
                >
                  Hướng dẫn setup
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <Elements stripe={stripePromise}>
      <InnerPayment {...props} />
    </Elements>
  );
}