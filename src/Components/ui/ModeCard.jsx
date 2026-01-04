import React from 'react';
import { Link } from 'react-router-dom';

export default function ModeCard({ title, description, icon: Icon, to }) {
  return (
    <Link
      to={to}
      className="
        group block p-8 bg-white border border-gray-100 rounded-2xl
        hover:border-gray-200 hover:shadow-sm transition-all duration-300
        focus:outline-none focus:ring-2 focus:ring-[#FF631F]/20 focus:border-[#FF631F]/30
      "
    >
      <div className="flex flex-col items-center text-center space-y-4">
        <div className="w-14 h-14 rounded-xl bg-[#F7F8FA] flex items-center justify-center group-hover:bg-[#FF631F]/5 transition-colors duration-300">
          <Icon className="w-6 h-6 text-[#6B7280] group-hover:text-[#FF631F] transition-colors duration-300" strokeWidth={1.5} />
        </div>
        <div className="space-y-1.5">
          <h3 className="text-base font-medium text-[#0F172A]">{title}</h3>
          <p className="text-sm text-[#6B7280] leading-relaxed font-light">{description}</p>
        </div>
      </div>
    </Link>
    );
}