import React, { useState } from 'react';
import MinimalInput from '../ui/MinimalInput';
import MinimalButton from '../ui/MinimalButton';
import { Lock } from 'lucide-react';

export default function CardPaymentForm({ onSubmit, loading, merchantName, amount }) {
  const [formData, setFormData] = useState({
    cardNumber: '',
    expiry: '',
    cvv: '',
    name: ''
  });
  const [errors, setErrors] = useState({});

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
      onSubmit(formData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 mb-3">
      {merchantName && amount && (
        <div className="p-4 bg-[#F7F8FA] rounded-xl mb-4">
          <p className="text-xs text-[#6B7280]">Order from</p>
          <p className="text-sm font-semibold text-[#0F172A]">{merchantName}</p>
          <p className="text-lg font-bold text-[#0F172A] mt-2">{amount} QAR</p>
        </div>
      )}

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
      
      <div className="pt-2">
        <MinimalButton type="submit" className="w-full" loading={loading}>
          {/* <Lock className="w-4 h-4" /> */}
          Pay {amount} QAR
        </MinimalButton>
      </div>
    </form>
  );
}