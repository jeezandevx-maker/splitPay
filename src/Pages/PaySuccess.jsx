import React, { useState, useEffect } from 'react';
import PageContainer from '../Components/layout/PageContainer';
import { Check, CreditCard } from 'lucide-react';

export default function PaySuccess() {
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get('token');
  const txId = urlParams.get('tx');
  
  const [entry, setEntry] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      
      const entries = await base44.entities.SplitEntry.filter({ link_token: token });
      if (entries.length > 0) {
        setEntry(entries[0]);
        
        const sessions = await base44.entities.SplitSession.filter({ id: entries[0].split_session_id });
        if (sessions.length > 0) {
          setSession(sessions[0]);
        }
      }
      setLoading(false);
    };
    
    fetchData();
  }, [token]);

  if (loading) {
    return (
      <PageContainer maxWidth="narrow">
        <div className="py-20 text-center">
          <div className="w-8 h-8 border-2 border-[#FF631F] border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer maxWidth="narrow">
      <div className="py-12 text-center">
        {/* Success Icon */}
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-50 flex items-center justify-center">
          <Check className="w-10 h-10 text-green-500" strokeWidth={2.5} />
        </div>

        <h1 className="text-xl font-semibold text-[#0F172A]">Payment Successful!</h1>
        <p className="mt-2 text-sm text-[#6B7280]">
          Your payment has been processed successfully.
        </p>

        {/* Receipt */}
        <div className="mt-8 p-6 bg-[#F7F8FA] rounded-2xl text-left">
          <div className="space-y-4 text-sm">
            <div className="flex justify-between">
              <span className="text-[#6B7280]">Amount Paid</span>
              <span className="font-semibold text-[#0F172A]">
                {entry?.amount} {session?.currency || 'QAR'}
              </span>
            </div>
            {entry?.card_last4 && (
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Card</span>
                <span className="flex items-center gap-2 text-[#0F172A]">
                  <CreditCard className="w-4 h-4" />
                  •••• {entry.card_last4}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#6B7280]">Paid By</span>
              <span className="text-[#0F172A]">{entry?.name}</span>
            </div>
            {session && (
              <>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Merchant</span>
                  <span className="text-[#0F172A]">{session.merchant_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Requested By</span>
                  <span className="text-[#0F172A]">{session.initiator_name}</span>
                </div>
              </>
            )}
            <div className="border-t border-gray-200 pt-4">
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Transaction ID</span>
                <span className="font-mono text-xs text-[#6B7280]">{entry?.transaction_id || txId}</span>
              </div>
              <div className="flex justify-between mt-2">
                <span className="text-[#6B7280]">Date</span>
                <span className="text-[#0F172A]">{new Date().toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-8 text-xs text-[#6B7280]">
          Powered by SplitWiseCheckout • You can close this page now
        </p>
      </div>
    </PageContainer>
  );
}