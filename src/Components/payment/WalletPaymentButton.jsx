import React from 'react';
import { Apple, Smartphone } from 'lucide-react';
import MinimalButton from "../ui/MinimalButton";

export default function WalletPaymentButton({ type, amount, merchantName, onComplete, loading }) {
  const handleWalletPayment = async () => {
    // Simulate wallet payment
    await new Promise(resolve => setTimeout(resolve, 1500));
    onComplete({
      method: type,
      success: true
    });
  };

  const config = {
    apple_pay: {
      label: 'Pay with Apple Pay',
      icon: Apple,
      className: 'bg-black hover:bg-gray-900 text-white w-100p'
    },
    google_pay: {
      label: 'Pay with Google Pay',
      icon: Smartphone,
      className: 'bg-[#4285F4] hover:bg-[#3367D6] text-white w-100p'
    }
  };

  const selected = config[type];

  return (
    <div className="space-y-4 mb-3">
      {/* {merchantName && amount && ( */}
        <div className="p-4 bg-[#F7F8FA] rounded-xl">
          <p className="text-xs text-[#6B7280] font-light">Order from</p>
          <p className="text-sm font-semibold text-[#0F172A] font-weight-500">ABC Store</p>
          <p className="text-lg font-bold text-[#0F172A] mt-1 font-weight-600">1,000 QAR</p>
        </div>
      {/* )} */}

      <MinimalButton
        onClick={handleWalletPayment}
        className={selected.className}
        loading={loading}
      >
        <selected.icon className="w-5 h-5" />
        {selected.label}
      </MinimalButton>
      
      {/* <p className="text-center text-xs text-[#6B7280]">
        You'll be redirected to complete payment
      </p> */}
    </div>
  );
}