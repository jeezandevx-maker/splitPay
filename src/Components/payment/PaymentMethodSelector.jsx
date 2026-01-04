import React, { useState, useEffect } from 'react';
import { CreditCard, Smartphone, Apple } from 'lucide-react';

export default function PaymentMethodSelector({ selectedMethod, onSelect, merchantName, orderAmount }) {
  const [availableMethods, setAvailableMethods] = useState([]);

  useEffect(() => {
    // Detect available payment methods based on device
    const methods = [
      { id: 'card', name: 'Credit/Debit Card', icon: CreditCard, available: true }
    ];

    // Check for Apple Pay support
    // if (window.ApplePaySession && ApplePaySession.canMakePayments()) {
    //   methods.push({ id: 'apple_pay', name: 'Apple Pay', icon: Apple, available: true });
    // }

     if (window.PaymentRequest) {
      methods.push({ id: 'apple_pay', name: 'Apple Pay', icon: Apple, available: true });
    }

    // Check for Google Pay support (simplified check)
    if (window.PaymentRequest) {
      methods.push({ id: 'google_pay', name: 'Google Pay', icon: Smartphone, available: true });
    }

    setAvailableMethods(methods);
  }, []);

  return (
    <div className="space-y-4">
      {/* Order Info */}
      {merchantName && (
        <div className="p-4 bg-[#F7F8FA] rounded-xl">
          <p className="text-xs text-[#6B7280] mb-1">Order from</p>
          <p className="text-sm font-semibold text-[#0F172A]">{merchantName}</p>
          {orderAmount && (
            <p className="text-lg font-bold text-[#0F172A] mt-2">{orderAmount} QAR</p>
          )}
        </div>
      )}

      {/* Payment Methods */}
      <div>
        <label className="block text-sm font-medium text-[#0F172A] mb-3">Select Payment Method</label>
        <div className="space-y-2">
          {availableMethods.map((method) => (
            <button
              key={method.id}
              type="button"
              onClick={() => onSelect(method.id)}
              className={
                selectedMethod === method.id
                  ? "w-full p-4 rounded-xl border-2 transition-all flex items-center gap-3 border-[#FF631F] bg-[#FF631F]/5"
                  : "w-full p-4 rounded-xl border-2 transition-all flex items-center gap-3 border-gray-200 hover:border-gray-300 bg-white"
              }
            >
              <div
                className={
                  selectedMethod === method.id
                    ? "w-10 h-10 rounded-lg flex items-center justify-center bg-[#FF631F]/10"
                    : "w-10 h-10 rounded-lg flex items-center justify-center bg-[#F7F8FA]"
                }
              >
                <method.icon
                  className={
                    selectedMethod === method.id
                      ? "w-5 h-5 text-[#FF631F]"
                      : "w-5 h-5 text-[#6B7280]"
                  }
                />
              </div>
              <span className="font-medium text-[#0F172A]">{method.name}</span>
              {selectedMethod === method.id && (
                <div className="ml-auto w-5 h-5 rounded-full bg-[#FF631F] flex items-center justify-center">
                  <svg
                    className="w-3 h-3 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={3}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}