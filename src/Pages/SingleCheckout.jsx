import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageContainer from '../Components/layout/PageContainer';
import MinimalInput from '../Components/ui/MinimalInput';
import MinimalButton from '../Components/ui/MinimalButton';
import { CreditCard, Lock } from 'lucide-react';

export default function SingleCheckout() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);

  // Get merchant details from URL params
  const merchantName = urlParams.get('merchant') || '';
  const orderAmount = urlParams.get('amount') || '';
  const orderId = urlParams.get('order_id') || '';

  const [step, setStep] = useState('form'); // form, confirm, processing, result
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    amount: orderAmount,
    cardNumber: '',
    expiry: '',
    cvv: '',
    name: ''
  });

  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    return parts.length ? parts.join(' ') : v;
  };

  const formatExpiry = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Enter a valid amount';
    }
    if (!formData.cardNumber || formData.cardNumber.replace(/\s/g, '').length < 16) {
      newErrors.cardNumber = 'Enter a valid card number';
    }
    if (!formData.expiry || formData.expiry.length < 5) {
      newErrors.expiry = 'Enter valid expiry';
    }
    if (!formData.cvv || formData.cvv.length < 3) {
      newErrors.cvv = 'Enter valid CVV';
    }
    if (!formData.name) {
      newErrors.name = 'Enter cardholder name';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      setStep('confirm');
    }
  };

  const handleConfirm = async () => {
    setStep('processing');
    setLoading(true);
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    let shouldSucceed = true;
    
    // Get sandbox settings
    // let shouldSucceed = true;
    // try {
    //   const settings = await base44.entities.SandboxSettings.list();
    //   if (settings.length > 0) {
    //     shouldSucceed = settings[0].simulate_payment_success !== false;
    //   }
    // } catch (e) {
    //   // Default to success
    // }
    
    const cardLast4 = formData.cardNumber.replace(/\s/g, '').slice(-4);
    const txId = 'tx_' + Math.random().toString(36).substr(2, 9);
    
    // Create transaction record
    // await base44.entities.Transaction.create({
    //   amount: parseFloat(formData.amount),
    //   currency: 'QAR',
    //   status: shouldSucceed ? 'captured' : 'failed',
    //   method: 'card',
    //   card_last4: cardLast4,
    //   card_brand: 'Visa',
    //   payer_name: formData.name,
    //   flow_type: 'single'
    // });
    
    setResult({
      success: shouldSucceed,
      txId,
      amount: formData.amount,
      cardLast4
    });
    setLoading(false);
    setStep('result');
  };

  const [countdown, setCountdown] = useState(10);

  useEffect(() => {
  if (step === 'result') {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          navigate('/');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }
}, [step]);

  if (step === 'processing') {
    return (
      <PageContainer maxWidth="narrow">
                <div className="py-20 text-center">
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF631F]"></div>
          </div>
          <h2 className="text-lg font-medium text-[#0F172A]">Processing Payment</h2>
          <p className="mt-2 text-sm text-[#6B7280]">Please wait...</p>
        </div>
      </PageContainer>
    );
  }

  if (step === 'result' && result) {
    return (
      <PageContainer maxWidth="narrow">
        <div className="py-12 text-center">
          <div className={`w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center ${
            result.success ? 'bg-green-50' : 'bg-red-50'
          }`}>
            {result.success ? (
              <svg className="w-10 h-10 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-10 h-10 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            )}
          </div>
          
          <h2 className={`text-xl font-semibold ${result.success ? 'text-[#0F172A]' : 'text-red-600'}`}>
            {result.success ? 'Payment Successful' : 'Payment Failed'}
          </h2>
          
          <p className="mt-2 text-sm text-[#6B7280]">
            {result.success 
              ? 'Your payment has been processed successfully.'
              : 'We couldn\'t process your payment. Please try again.'}
          </p>
          
          <div className="mt-8 p-6 bg-[#F7F8FA] rounded-2xl text-left">
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Amount</span>
                <span className="font-medium text-[#0F172A]">{result.amount} QAR</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Card</span>
                <span className="font-medium text-[#0F172A]">•••• {result.cardLast4}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Transaction ID</span>
                <span className="font-mono text-xs text-[#6B7280]">{result.txId}</span>
              </div>
            </div>
          </div>
          
          <div className="mt-8">
            <MinimalButton onClick={() => navigate('/')}>
              Back to Home {countdown > 0 && `(${countdown})`}
            </MinimalButton>
          </div>
        </div>
      </PageContainer>
    );
  }

  if (step === 'confirm') {
    return (
      <PageContainer 
        title="Confirm Payment" 
        backTo="SingleCheckout"
        maxWidth="narrow"
      >
        <div className="bg-[#F7F8FA] rounded-2xl p-6 mb-8">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-[#6B7280] font-light">Amount</span>
              <span className="text-xl font-semibold text-[#0F172A] font-weight-600">{formData.amount} QAR</span>
            </div>
            <div className="border-t border-gray-200" />
            <div className="flex justify-between items-center">
              <span className="text-[#6B7280] font-light">Card</span> 
              <span className="text-[#0F172A] font-light">•••• {formData.cardNumber.slice(-4)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[#6B7280] font-light">Cardholder</span>
              <span className="text-[#0F172A] font-light">{formData.name}</span>
            </div>
          </div>
        </div>
        
        <div className="flex gap-3">
          <MinimalButton variant="ghost" onClick={() => setStep('form')} className="flex-1">
            Edit
          </MinimalButton>
          <MinimalButton onClick={handleConfirm} className="flex-1" loading={loading}>
            Confirm Payment
          </MinimalButton>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer 
      title="Single Card Payment" 
      subtitle={merchantName ? `Order from ${merchantName}` : "Enter your card details to complete the payment"}
      backTo="/"
      maxWidth="narrow"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Order Info Card */}
        <div className="p-5 bg-gradient-to-br from-[#FF631F]/5 to-[#FF631F]/10 border border-[#FF631F]/20 rounded-2xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center">
              <span className="text-lg">🏪</span>
            </div>
            <div>
              <p className="text-xs text-[#6B7280] font-light">Order from</p>
              <p className="text-sm font-semibold text-[#0F172A]">{merchantName || 'Demo Store'}</p>
              {orderId && <p className="text-xs text-[#6B7280] font-light">Order: {orderId}</p>}
            </div>
          </div>
          <div className="pt-3 border-t border-[#FF631F]/20">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-[#6B7280] font-light">Total Amount</span>
              <div>
                <span className="text-2xl font-bold text-[#0F172A] font-weight-600">{formData.amount}</span>
                <span className="text-sm text-[#6B7280] ml-1 font-light">QAR</span>
              </div>
            </div>
          </div>
        </div>
        
        <MinimalInput
          label="Card Number"
          placeholder="1234 5678 9012 3456"
          value={formData.cardNumber}
          onChange={(e) => setFormData({ ...formData, cardNumber: formatCardNumber(e.target.value) })}
          maxLength={19}
          error={errors.cardNumber}
        />
        
        <div className="grid grid-cols-2 gap-4">
          <MinimalInput
            label="Expiry"
            placeholder="MM/YY"
            value={formData.expiry}
            onChange={(e) => setFormData({ ...formData, expiry: formatExpiry(e.target.value) })}
            maxLength={5}
            error={errors.expiry}
          />
          <MinimalInput
            label="CVV"
            placeholder="123"
            type="password"
            value={formData.cvv}
            onChange={(e) => setFormData({ ...formData, cvv: e.target.value.replace(/\D/g, '') })}
            maxLength={4}
            error={errors.cvv}
          />
        </div>
        
        <MinimalInput
          label="Cardholder Name"
          placeholder="John Doe"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          error={errors.name}
        />
        
        <div className="pt-4">
          <MinimalButton type="submit" className="w-full">
            <Lock className="w-4 h-4" />
            Continue to Payment
          </MinimalButton>
        </div>
        
        <p className="text-center text-xs text-[#6B7280] font-light">
          <Lock className="w-3 h-3 inline mr-1" />
          Powered by SplitWiseCheckout
        </p>
      </form>
    </PageContainer>
  );

}