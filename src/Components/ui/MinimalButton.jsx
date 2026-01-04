import React from 'react';
import { Loader2 } from 'lucide-react';

export default function MinimalButton({ 
  children, 
  variant = 'primary', 
  size = 'default',
  loading = false,
  className = '', 
  ...props 
}) {
  const variants = {
    primary: "bg-[#FF631F] text-white hover:bg-[#E5571B] active:bg-[#CC4D18]",
    ghost: "bg-transparent text-[#0F172A] hover:bg-[#F7F8FA] active:bg-gray-100",
    outline: "bg-white border border-gray-200 text-[#0F172A] hover:bg-[#F7F8FA] active:bg-gray-100"
  };
  
  const sizes = {
    sm: "px-4 py-2 text-sm",
    default: "px-6 py-3 text-sm",
    lg: "px-8 py-4 text-base"
  };

  return (
    <button
      className={`
        inline-flex items-center justify-center gap-2 rounded-xl font-medium
        transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#FF631F]/20
        disabled:opacity-50 disabled:cursor-not-allowed font-weight-400
        ${variants[variant]}
        ${sizes[size]}
        ${className}
      `}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}