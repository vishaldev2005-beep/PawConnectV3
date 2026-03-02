'use client';

import { useState, useEffect, FormEvent, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { Input, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

const RAZORPAY_KEY = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;

const PRESET_AMOUNTS = [100, 500, 1000, 5000];

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function DonatePage() {
  const router = useRouter();
  const { user } = useAuth();

  const [amount, setAmount] = useState<number>(500);
  const [customAmount, setCustomAmount] = useState('');
  const [isCustom, setIsCustom] = useState(false);
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [scriptLoaded, setScriptLoaded] = useState(false);

  // Pre-fill donor info from auth if logged in
  useEffect(() => {
    if (user) {
      setDonorName(user.name || '');
      setDonorEmail(user.email || '');
      if (user.phone) {
        setDonorPhone(user.phone);
      }
    }
  }, [user]);

  // Load Razorpay script
  useEffect(() => {
    if (!RAZORPAY_KEY) return;

    if (document.getElementById('razorpay-script')) {
      setScriptLoaded(true);
      return;
    }

    const script = document.createElement('script');
    script.id = 'razorpay-script';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => setScriptLoaded(true);
    script.onerror = () => {
      toast.error('Failed to load payment gateway. Please refresh the page.');
    };
    document.body.appendChild(script);
  }, []);

  const handlePresetClick = (preset: number) => {
    setAmount(preset);
    setIsCustom(false);
    setCustomAmount('');
  };

  const handleCustomAmountChange = (value: string) => {
    setCustomAmount(value);
    setIsCustom(true);
    const num = parseInt(value, 10);
    if (!isNaN(num) && num > 0) {
      setAmount(num);
    }
  };

  const effectiveAmount = isCustom ? parseInt(customAmount, 10) || 0 : amount;

  const openRazorpayCheckout = useCallback(
    (orderId: string, amountInPaise: number) => {
      const options = {
        key: RAZORPAY_KEY,
        amount: amountInPaise,
        currency: 'INR',
        name: 'PawConnect',
        description: 'Donation to PawConnect',
        order_id: orderId,
        prefill: {
          name: donorName,
          email: donorEmail,
          contact: donorPhone,
        },
        theme: {
          color: '#f59e0b',
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            await api.post('/donations/verify', {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              donorName: donorName.trim(),
              donorEmail: donorEmail.trim(),
              donorPhone: donorPhone.trim() || undefined,
              message: message.trim() || undefined,
            });
            toast.success('Thank you for your generous donation!');
            router.push('/donate/success');
          } catch {
            toast.error('Payment verification failed. Please contact support.');
          }
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
            toast.error('Payment was cancelled.');
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (response: any) => {
        setSubmitting(false);
        toast.error(
          response.error?.description || 'Payment failed. Please try again.'
        );
      });
      rzp.open();
    },
    [donorName, donorEmail, donorPhone, router]
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (effectiveAmount < 1) {
      setError('Please enter a valid donation amount.');
      return;
    }

    if (!donorName.trim() || !donorEmail.trim()) {
      setError('Name and email are required.');
      return;
    }

    setSubmitting(true);

    try {
      const { data } = await api.post('/donations/create-order', {
        amount: effectiveAmount,
        donorName: donorName.trim(),
        donorEmail: donorEmail.trim(),
        donorPhone: donorPhone.trim() || undefined,
        message: message.trim() || undefined,
      });

      const orderId = data.orderId || data.order?.id;
      if (!orderId) {
        throw new Error('Failed to create payment order.');
      }

      openRazorpayCheckout(orderId, effectiveAmount * 100);
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        'Something went wrong. Please try again.';
      setError(msg);
      toast.error(msg);
      setSubmitting(false);
    }
  };

  // Placeholder if Razorpay is not configured
  if (!RAZORPAY_KEY) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-4 bg-gray-50">
          <Card className="max-w-md w-full text-center">
            <div className="mb-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
                <svg
                  className="h-8 w-8 text-amber-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
            <h2 className="text-xl font-bold text-gray-900">
              Donation System Being Configured
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Our online donation system is currently being set up. Please check back
              soon. In the meantime, you can reach out to us at{' '}
              <a
                href="mailto:info@pawconnect.org"
                className="text-amber-600 hover:text-amber-500"
              >
                info@pawconnect.org
              </a>{' '}
              for donation inquiries.
            </p>
            <Button
              variant="outline"
              onClick={() => router.push('/')}
              className="mt-6 w-full"
            >
              Back to Home
            </Button>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1 bg-gray-50 py-12 px-4">
        <div className="mx-auto max-w-2xl">
          {/* Header */}
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-gray-900">Make a Donation</h1>
            <p className="mt-2 text-gray-500">
              Your contribution helps us rescue, care for, and rehome stray dogs
            </p>
          </div>

          <Card>
            {/* Error Banner */}
            {error && (
              <div className="mb-4 rounded-md bg-red-50 border border-red-200 p-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Amount Selection */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Donation Amount (INR)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                  {PRESET_AMOUNTS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handlePresetClick(preset)}
                      className={`
                        rounded-lg border-2 px-4 py-3 text-center font-semibold transition-colors
                        ${
                          !isCustom && amount === preset
                            ? 'border-amber-500 bg-amber-50 text-amber-700'
                            : 'border-gray-200 bg-white text-gray-700 hover:border-amber-300 hover:bg-amber-50/50'
                        }
                      `.trim()}
                    >
                      Rs. {preset.toLocaleString('en-IN')}
                    </button>
                  ))}
                </div>
                <Input
                  label="Custom Amount"
                  type="number"
                  min="1"
                  placeholder="Enter custom amount"
                  value={customAmount}
                  onChange={(e) => handleCustomAmountChange(e.target.value)}
                  helperText={
                    isCustom && effectiveAmount > 0
                      ? `You are donating Rs. ${effectiveAmount.toLocaleString('en-IN')}`
                      : undefined
                  }
                />
              </div>

              {/* Donor Information */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Your Information
                </h2>
                <div className="space-y-4">
                  <Input
                    label="Full Name"
                    type="text"
                    placeholder="John Doe"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    required
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Email"
                      type="email"
                      placeholder="you@example.com"
                      value={donorEmail}
                      onChange={(e) => setDonorEmail(e.target.value)}
                      required
                    />
                    <Input
                      label="Phone (optional)"
                      type="tel"
                      placeholder="9876543210"
                      value={donorPhone}
                      onChange={(e) => setDonorPhone(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Message */}
              <Textarea
                label="Message (optional)"
                placeholder="Leave a kind message for our team..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />

              {/* Summary & Submit */}
              <div className="rounded-md bg-amber-50 border border-amber-200 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-amber-800">
                    Donation Amount
                  </span>
                  <span className="text-lg font-bold text-amber-900">
                    Rs. {effectiveAmount > 0 ? effectiveAmount.toLocaleString('en-IN') : '0'}
                  </span>
                </div>
              </div>

              <Button
                type="submit"
                loading={submitting}
                disabled={submitting || !scriptLoaded || effectiveAmount < 1}
                className="w-full"
                size="lg"
              >
                {submitting ? 'Processing...' : `Donate Rs. ${effectiveAmount > 0 ? effectiveAmount.toLocaleString('en-IN') : '0'}`}
              </Button>

              <p className="text-center text-xs text-gray-400">
                Payments are securely processed through Razorpay
              </p>
            </form>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
