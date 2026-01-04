import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageContainer from '../Components/layout/PageContainer';
import PaymentMethodSelector from '../Components/payment/PaymentMethodSelector';
import CardPaymentForm from '../Components/payment/CardPaymentForm';
import WalletPaymentButton from '../Components/payment/WalletPaymentButton';
import { Check, Lock } from 'lucide-react';
import { toast } from 'sonner';

export default function PayCard() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get('token');
  
  const [entry, setEntry] = useState(null);
  const [session, setSession] = useState(null);
  const [allEntries, setAllEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');

//   ===============
useEffect(() => {
  // Dummy data simulation (NO backend)
  if (!token) {
    setError('Invalid payment link');
    setLoading(false);
    return;
  }

  const dummyEntries = [
    {
      id: 1,
      name: "Alice",
      phone: "+1234567890",
      amount: 50,
      payment_status: "pending",
      link_token: "abc123",
      otp_verified_at: null,
      otp_resend_count: 0,
    },
    {
      id: 2,
      name: "Bob",
      phone: "+1987654321",
      amount: 50,
      payment_status: "pending",
      link_token: "def456",
      otp_verified_at: null,
      otp_resend_count: 0,
    },
  ];

  // Pick entry based on token
  const foundEntry =
    dummyEntries.find(e => e.link_token === token) || dummyEntries[0];

  setEntry(foundEntry);
  setLoading(false);
}, [token]);

// ===============

  useEffect(() => {
    const fetchData = async () => {
      if (!token) return;
      
      const entries = await base44.entities.SplitEntry.filter({ link_token: token });
      if (entries.length > 0) {
        const foundEntry = entries[0];
        
        // Verify OTP was completed
        if (!foundEntry.otp_verified_at) {
          navigate(createPageUrl('PayOTP') + `?token=${token}`);
          return;
        }
        
        // Check if already paid
        if (foundEntry.payment_status === 'paid') {
          navigate(createPageUrl('PaySuccess') + `?token=${token}`);
          return;
        }
        
        setEntry(foundEntry);
        
        const sessions = await base44.entities.SplitSession.filter({ id: foundEntry.split_session_id });
        if (sessions.length > 0) {
          setSession(sessions[0]);
          
          // Get all entries for this session to show split details
          const sessionEntries = await base44.entities.SplitEntry.filter({ 
            split_session_id: sessions[0].id 
          });
          setAllEntries(sessionEntries);
        }
      }
      setLoading(false);
    };
    
    fetchData();
  }, [token, navigate]);

  const handlePayment = async (paymentData) => {
    setProcessing(true);
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    let shouldSucceed = true;
    try {
      const settings = await base44.entities.SandboxSettings.list();
      if (settings.length > 0) {
        shouldSucceed = settings[0].simulate_payment_success !== false;
      }
    } catch (e) {}
    
    const txId = 'tx_' + Math.random().toString(36).substr(2, 9);
    let cardLast4 = null;
    let payerName = entry.name;
    
    if (paymentMethod === 'card') {
      cardLast4 = paymentData.cardNumber.replace(/\s/g, '').slice(-4);
      payerName = paymentData.name;
    }
    
    await base44.entities.Transaction.create({
      split_entry_id: entry.id,
      amount: entry.amount,
      currency: session?.currency || 'QAR',
      status: shouldSucceed ? 'captured' : 'failed',
      method: paymentMethod,
      card_last4: cardLast4,
      card_brand: paymentMethod === 'card' ? 'Visa' : null,
      payer_name: payerName,
      payer_phone: entry.phone,
      flow_type: 'split'
    });
    
    await base44.entities.SplitEntry.update(entry.id, {
      payment_status: shouldSucceed ? 'paid' : 'failed',
      transaction_id: txId,
      card_last4: cardLast4
    });
    
    if (shouldSucceed) {
      navigate(createPageUrl('PaySuccess') + `?token=${token}&tx=${txId}`);
    } else {
      navigate(createPageUrl('PayFailed') + `?token=${token}`);
    }
  };

  if (loading) {
    return (
      <PageContainer maxWidth="narrow">
        <div className="flex items-center justify-center py-20 Jeezan">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF631F]"></div>
        </div>
      </PageContainer>
    );
  }

  if (processing) {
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

  return (
    <PageContainer maxWidth="narrow">
      <div className="py-4 space-y-6">
        {/* Split Details */}
        {session && allEntries.length > 0 && (
          <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center">
                <span className="text-sm">👥</span>
              </div>
              <div>
                <p className="text-xs text-blue-600 font-medium">Split Payment</p>
                <p className="text-xs text-blue-500">{allEntries.length} friends • {session.total_amount} QAR total</p>
              </div>
            </div>
            <div className="space-y-1.5">
              {allEntries.map((e, idx) => (
                <div key={e.id} className="flex items-center justify-between text-xs">
                  <span className={e.id === entry.id ? 'font-semibold text-blue-700' : 'text-blue-600'}>
                    {e.id === entry.id ? `${e.name} (You)` : e.name}
                  </span>
                  <span className={e.id === entry.id ? 'font-semibold text-blue-700' : 'text-blue-600'}>
                    {e.amount} QAR
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* OTP Verified Badge */}
        <div className="flex items-center justify-center gap-2 p-3 bg-green-50 rounded-xl">
          <Check className="w-4 h-4 text-green-600" />
          <span className="text-sm text-green-700">Identity verified</span>
        </div>

        {/* Payment Method Selection */}
        <PaymentMethodSelector
          selectedMethod={paymentMethod}
          onSelect={setPaymentMethod}
          merchantName={session?.merchant_name}
          orderAmount={entry?.amount}
        />

        {/* Payment Form */}
        {paymentMethod === 'card' && (
          <CardPaymentForm
            onSubmit={handlePayment}
            loading={processing}
            merchantName={session?.merchant_name}
            amount={entry?.amount}
          />
        )}

        {(paymentMethod === 'apple_pay' || paymentMethod === 'google_pay') && (
          <WalletPaymentButton
            type={paymentMethod}
            amount={entry?.amount}
            merchantName={session?.merchant_name}
            onComplete={handlePayment}
            loading={processing}
          />
        )}

        <p className="text-center text-xs text-[#6B7280] font-light">
          <Lock className="w-3 h-3 inline mr-1" />
          Powered by SplitWiseCheckout
        </p>
      </div>
    </PageContainer>
  );
}