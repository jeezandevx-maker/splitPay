import React from 'react';

export default function MinimalInput({ 
  label, 
  error, 
  className = '', 
  inputClassName = '',
  ...props 
}) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-[#0F172A] font-weight-400">
          {label}
        </label>
      )}
      <input
        className={`
          w-full px-4 py-3 bg-[#F7F8FA] border-0 rounded-xl font-light
          text-[#0F172A] text-sm placeholder:text-[#6B7280]/60
          focus:outline-none focus:ring-2 focus:ring-[#FF631F]/20 focus:bg-white
          transition-all duration-200
          ${error ? 'ring-2 ring-red-500/20 bg-red-50/50' : ''}
          ${inputClassName}
        `}
        {...props}
      />
      {error && (
        <p className="text-xs text-red-500 mt-1">{error}</p>
      )}
    </div>
  );
}
