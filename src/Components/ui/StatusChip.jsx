import React from 'react';
import { Check, X, Clock, Send, Eye, Shield } from 'lucide-react';

const statusConfig = {
  pending: { label: 'Pending', color: 'bg-gray-100 text-[#6B7280]', icon: Clock },
  paid: { label: 'Paid', color: 'bg-green-50 text-green-600', icon: Check },
  failed: { label: 'Failed', color: 'bg-red-50 text-red-500', icon: X },
  expired: { label: 'Expired', color: 'bg-orange-50 text-orange-500', icon: Clock },
  link_sent: { label: 'Link Sent', color: 'bg-blue-50 text-blue-500', icon: Send },
  link_opened: { label: 'Opened', color: 'bg-purple-50 text-purple-500', icon: Eye },
  otp_verified: { label: 'Verified', color: 'bg-emerald-50 text-emerald-500', icon: Shield },
};

export default function StatusChip({ status, size = 'default' }) {
  const config = statusConfig[status] || statusConfig.pending;
  const Icon = config.icon;

  const sizes = {
    sm: "px-2 py-1 text-xs gap-1",
    default: "px-3 py-1.5 text-xs gap-1.5"
  };

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${config.color} ${sizes[size]}`}
    >
      <Icon
        className={size === 'sm' ? "w-3 h-3" : "w-3.5 h-3.5"}
        strokeWidth={2}
      />
      {config.label}
    </span>
  );
}
