import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function PageContainer({ 
  children, 
  title, 
  subtitle,
  backTo,
  backLabel = 'Back',
  className = '',
  maxWidth = 'default'
}) {
  const widths = {
    narrow: 'max-w-lg',
    default: 'max-w-[920px]',
    wide: 'max-w-5xl'
  };

  return (
    <div className="min-h-screen bg-white">
      <div
        className={`
          mx-auto px-4 sm:px-6 py-8 sm:py-12
          ${widths[maxWidth]}
          ${className}
        `}
      >
        {backTo && (
          <Link to={backTo} className="inline-flex items-center gap-2 text-sm text-[#6B7280] hover:text-[#0F172A] mb-6 transition-colors font-light">
            <ArrowLeft className="w-4 h-4" />
            {backLabel}
          </Link>
        )}

        {(title || subtitle) && (
          <div className="mb-8 sm:mb-10">
            {title && <h1 className="text-xl sm:text-2xl font-semibold text-[#0F172A] font-weight-500">{title}</h1>}
            {subtitle && <p className="mt-2 text-sm text-[#6B7280] font-light">{subtitle}</p>}
          </div>
        )}

        {children}
      </div>
    </div>
  );
}