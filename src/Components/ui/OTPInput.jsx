import React, { useState, useRef, useEffect } from 'react';

export default function OTPInput({ length = 6, value = '', onChange, disabled = false }) {
  const [otp, setOtp] = useState(value.split('').concat(Array(length - value.length).fill('')));
  const inputRefs = useRef([]);

  useEffect(() => {
    if (value) {
      setOtp(value.split('').concat(Array(length - value.length).fill('')));
    }
  }, [value, length]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleChange = (index, val) => {
    if (!/^\d*$/.test(val)) return;
    
    const newOtp = [...otp];
    newOtp[index] = val.slice(-1);
    setOtp(newOtp);
    onChange(newOtp.join(''));
    
    if (val && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    if (pasteData) {
      const newOtp = pasteData.split('').concat(Array(length - pasteData.length).fill(''));
      setOtp(newOtp);
      onChange(newOtp.join(''));
      inputRefs.current[Math.min(pasteData.length, length - 1)]?.focus();
    }
  };

  return (
    <div className="flex gap-3 justify-center">
      {otp.map((digit, index) => (
        <input
          key={index}
          ref={el => inputRefs.current[index] = el}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digit}
          onChange={(e) => handleChange(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={handlePaste}
          disabled={disabled}
          className={
            "w-12 h-14 text-center text-xl font-semibold rounded-xl " +
            "bg-[#F7F8FA] border-0 text-[#0F172A] " +
            "focus:outline-none focus:ring-2 focus:ring-[#FF631F]/30 focus:bg-white " +
            "transition-all duration-200 " +
            "disabled:opacity-50 disabled:cursor-not-allowed font-weight-500"
          }
          aria-label={`Digit ${index + 1}`}
        />
      ))}
    </div>
  );
}