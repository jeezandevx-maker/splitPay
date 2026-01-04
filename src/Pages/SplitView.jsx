import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import PageContainer from "../Components/layout/PageContainer";
import MinimalButton from "../Components/ui/MinimalButton";
import StatusChip from "../Components/ui/StatusChip";
import {
  RefreshCw,
  Printer,
  Copy,
  ExternalLink,
  Check,
  X,
  Send,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

export default function SplitView() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const sessionId = urlParams.get("id");

  const [session, setSession] = useState(null);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  //   Fetch Data
  const fetchData = async () => {
    if (!sessionId) return;

    await new Promise((res, rej) => setTimeout(res, 2000))
    // const sessions = await base44.entities.SplitSession.filter({
    //   id: sessionId,
    // });
    // if (sessions.length > 0) {
    //   setSession(sessions[0]);
    // }

    // const allEntries = await base44.entities.SplitEntry.filter({
    //   split_session_id: sessionId,
    // });
    // setEntries(allEntries);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
    toast.success("Status updated");
  };

  const handleResend = async (entryId) => {
    //Resend logic
    toast.success("Link resent");
    fetchData();
  };

  const copyLink = (token) => {
    const baseUrl = window.location.origin;
    const pagePath = window.location.pathname.replace(/\/[^\/]*$/, "");
    const link = `${baseUrl}${pagePath}${createPageUrl(
      "PayLanding"
    )}?token=${token}`;
    navigator.clipboard.writeText(link);
    toast.success("Link copied to clipboard");
  };

  const getStatusSummary = () => {
    const paid = entries.filter((e) => e.payment_status === "paid").length;
    const pending = entries.filter(
      (e) => e.payment_status === "pending"
    ).length;
    const failed = entries.filter((e) => e.payment_status === "failed").length;
    return { paid, pending, failed };
  };

  const getPaymentBreakdown = () => {
    const totalPaid = entries
      .filter((e) => e.payment_status === "paid")
      .reduce((sum, e) => sum + e.amount, 0);
    const totalOutstanding = entries
      .filter((e) => e.payment_status !== "paid")
      .reduce((sum, e) => sum + e.amount, 0);
    return { totalPaid, totalOutstanding };
  };

  const handleCancelSession = async () => {
    if (
      !confirm(
        "Are you sure you want to cancel this split session? All pending payments will be cancelled."
      )
    ) {
      return;
    }
    setCancelling(true);
    // Update session status
    // await base44.entities.SplitSession.update(sessionId, {
    //   status: "cancelled",
    // });
    // // Update all pending entries to expired
    // for (const entry of entries) {
    //   if (entry.payment_status === "pending") {
    //     await base44.entities.SplitEntry.update(entry.id, {
    //       payment_status: "expired",
    //     });
    //   }
    // }
    toast.success("Split session cancelled");
    setCancelling(false);
    fetchData();
  };

  // ==================================================
  useEffect(() => {
  // Dummy session
  setSession({
    merchant_name: "ABC Store",
    initiator_name: "John Doe",
    order_id: "ORD12345",
    total_amount: 150, // add total
    currency: "USD",   // add currency
    status: "active",  // add status
  });

  // Dummy entries
  setEntries([
    {
      id: 1,
      name: "Alice",
      phone: "123-456-7890",
      amount: 50,
      payment_status: "paid",
      link_sent_at: "2025-12-01T12:00:00Z",
      link_opened_at: "2025-12-01T12:05:00Z",
      otp_verified_at: "2025-12-01T12:06:00Z",
      link_token: "abc123",
      transaction_id: "TXN001",
    },
    {
      id: 2,
      name: "Bob",
      phone: "234-567-8901",
      amount: 50,
      payment_status: "pending",
      link_sent_at: null,
      link_opened_at: null,
      otp_verified_at: null,
      link_token: "def456",
      transaction_id: null,
    },
    {
      id: 3,
      name: "Charlie",
      phone: "345-678-9012",
      amount: 50,
      payment_status: "failed",
      link_sent_at: "2025-12-01T12:10:00Z",
      link_opened_at: null,
      otp_verified_at: null,
      link_token: "ghi789",
      transaction_id: "TXN003",
    },
  ]);

  setLoading(false); // stop showing loading spinner
}, []);

// ==================================================================

  if (loading) {
    return (
      <PageContainer>
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF631F]"></div>
        </div>
      </PageContainer>
    );
  }

  if (!session) {
    return (
      <PageContainer title="Session Not Found" backTo="Home">
        <p className="text-[#6B7280]">
          This split session doesn't exist or has been removed.
        </p>
      </PageContainer>
    );
  }

  const { paid, pending, failed } = getStatusSummary();
  const { totalPaid, totalOutstanding } = getPaymentBreakdown();

  return (
    <PageContainer 
      title="Split Payment Status" 
      subtitle={`${session.merchant_name} • Initiated by ${session.initiator_name}`}
      backTo="Home"
    >
      <div id="print-content">
        {/* Merchant Info */}
        <div className="mb-6 p-4 bg-[#F7F8FA] rounded-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center">
              <span className="text-lg">🏪</span>
            </div>
            <div>
              <p className="text-xs text-[#6B7280] font-light">Merchant</p>
              <p className="text-sm font-semibold text-[#0F172A] font-weight-400">{session.merchant_name}</p>
              {session.order_id && (
                <p className="text-xs text-[#6B7280] font-light">Order: {session.order_id}</p>
              )}
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="p-4 bg-[#F7F8FA] rounded-xl">
            <p className="text-xs text-[#6B7280] mb-1 font-light">Total</p>
            <p className="text-lg font-semibold text-[#0F172A] font-weight-500">{session.total_amount} {session.currency}</p>
          </div>
          <div className="p-4 bg-green-50 rounded-xl">
            <p className="text-xs text-green-600 mb-1 font-light">Collected</p>
            <p className="text-lg font-semibold text-green-700 font-weight-500">{totalPaid.toFixed(2)} {session.currency}</p>
          </div>
          <div className="p-4 bg-[#F7F8FA] rounded-xl">
            <p className="text-xs text-[#6B7280] mb-1 font-light">Paid</p>
            <p className="text-lg font-semibold text-[#0F172A] font-weight-500">{paid}/{entries.length}</p>
          </div>
          <div className="p-4 bg-[#F7F8FA] rounded-xl">
            <p className="text-xs text-[#6B7280] mb-1 font-light">Pending</p>
            <p className="text-lg font-semibold text-[#0F172A] font-weight-500">{pending}</p>
          </div>
        </div>

        {/* Payment Breakdown */}
        <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border border-green-100 rounded-2xl mb-3">
          <h3 className="text-sm font-semibold text-green-900 mb-4">Payment Breakdown</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-green-700 font-light">Total Collected</span>
              <span className="text-lg font-bold text-green-900 font-weight-600">{totalPaid.toFixed(2)} {session.currency}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-orange-700 font-light">Outstanding</span>
              <span className="text-lg font-bold text-orange-900 font-weight-600">{totalOutstanding.toFixed(2)} {session.currency}</span>
            </div>
            <div className="pt-3 border-t border-green-200">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-green-900 font-weight-500">Progress</span>
                <span className="text-sm font-semibold text-green-900 font-weight-600">
                  {paid}/{entries.length} paid ({Math.round((paid / entries.length) * 100)}%)
                </span>
              </div>
              <div className="mt-2 h-2 bg-green-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-green-500 transition-all duration-500"
                  style={{ width: `${(paid / entries.length) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3 mb-3">
          <MinimalButton variant="ghost" onClick={handleRefresh} loading={refreshing}>
            <RefreshCw className="w-4 h-4" />
            Refresh
          </MinimalButton>
          {session.status === 'active' && (
            <MinimalButton 
              variant="ghost" 
              onClick={handleCancelSession} 
              loading={cancelling}
              className="text-red-500 hover:bg-red-50"
            >
              <X className="w-4 h-4" />
              Cancel Session
            </MinimalButton>
          )}
        </div>

        {/* Entries - Mobile Cards */}
        <div className="block sm:hidden space-y-3">
          {entries.map((entry) => (
            <div key={entry.id} className="bg-white border border-gray-100 rounded-xl p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-[#0F172A]">{entry.name}</p>
                  <p className="text-xs text-[#6B7280]">{entry.phone}</p>
                </div>
                <StatusChip status={entry.payment_status} size="sm" />
              </div>
              
              <div className="flex items-center justify-between py-2 border-t border-gray-100">
                <span className="text-xs text-[#6B7280]">Amount</span>
                <span className="text-sm font-semibold text-[#0F172A]">{entry.amount} {session.currency}</span>
              </div>
              
              <div className="flex items-center justify-between py-2 border-t border-gray-100">
                <span className="text-xs text-[#6B7280]">Link Status</span>
                <div className="flex items-center gap-2 font-weight-400">
                  {entry.link_sent_at && <StatusChip status="link_sent" size="sm" />}
                  {entry.link_opened_at && <StatusChip status="link_opened" size="sm" />}
                  {!entry.link_sent_at && !entry.link_opened_at && (
                    <span className="text-xs text-[#6B7280]">—</span>
                  )}
                </div>
              </div>
              
              <div className="flex items-center justify-between py-2 border-t border-gray-100">
                <span className="text-xs text-[#6B7280] font-weight-400">OTP Status</span>
                {entry.otp_verified_at ? (
                  <StatusChip status="otp_verified" size="sm" />
                ) : (
                  <span className="text-xs text-[#6B7280]">—</span>
                )}
              </div>
              
              <div className="flex gap-2 pt-2 border-t border-gray-100">
                <button
                  onClick={() => copyLink(entry.link_token)}
                  className="font-light flex-1 py-2 px-3 text-sm text-[#6B7280] hover:text-[#0F172A] bg-[#F7F8FA] hover:bg-gray-200 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Copy className="w-4 h-4" />
                  Copy Link
                </button>
                {entry.payment_status === 'pending' && (
                  <button
                    onClick={() => handleResend(entry.id)}
                    className="font-light flex-1 py-2 px-3 text-sm text-[#FF631F] hover:text-[#E5571B] bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    Resend
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Entries - Desktop Table */}
        <div className="hidden sm:block bg-white border border-gray-100 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#F7F8FA]">
                  <th className="px-4 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider font-weight-500">Friend</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider font-weight-500">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider font-weight-500">Link</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider font-weight-500">OTP</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider font-weight-500">Payment</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-[#6B7280] uppercase tracking-wider font-weight-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-gray-50/50">
                    <td className="px-4 py-4">
                      <div>
                        <p className="text-sm font-medium text-[#0F172A] font-weight-500">{entry.name}</p>
                        <p className="text-xs text-[#6B7280] font-light">{entry.phone}</p>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-sm font-medium text-[#0F172A] font-weight-400">{entry.amount} {session.currency}</span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2 font-weight-400">
                        {entry.link_sent_at && <StatusChip status="link_sent" size="sm" />}
                        {entry.link_opened_at && <StatusChip status="link_opened" size="sm" />}
                        {!entry.link_sent_at && !entry.link_opened_at && (
                          <span className="text-xs text-[#6B7280] font-weight-500">—</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      {entry.otp_verified_at ? (
                        <StatusChip status="otp_verified" size="sm" />
                      ) : (
                        <span className="text-xs text-[#6B7280]">—</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <StatusChip status={entry.payment_status} size="sm" />
                    </td>
                    <td className="px-4 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => copyLink(entry.link_token)}
                          className="p-2 text-[#6B7280] hover:text-[#0F172A] hover:bg-[#F7F8FA] rounded-lg transition-colors"
                          title="Copy link"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        {entry.payment_status === 'pending' && (
                          <button
                            onClick={() => handleResend(entry.id)}
                            className="p-2 text-[#6B7280] hover:text-[#FF631F] hover:bg-orange-50 rounded-lg transition-colors"
                            title="Resend link"
                          >
                            <Send className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Transaction IDs */}
      {entries.some(e => e.transaction_id) && (
        <div className="mt-8">
          <h3 className="text-sm font-medium text-[#0F172A] mb-3 font-weight-500">Transaction IDs</h3>
          <div className="space-y-2">
            {entries.filter(e => e.transaction_id).map(entry => (
              <div key={entry.id} className="flex items-center justify-between p-3 bg-[#F7F8FA] rounded-lg text-sm">
                <span className="text-[#6B7280] font-light">{entry.name}</span>
                <span className="font-mono text-xs text-[#6B7280]">{entry.transaction_id}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </PageContainer>
  );
}
