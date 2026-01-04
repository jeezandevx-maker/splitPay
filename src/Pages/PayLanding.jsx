import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageContainer from '../Components/layout/PageContainer';
import MinimalButton from '../Components/ui/MinimalButton';
import { CreditCard, Shield } from 'lucide-react';

export default function PayLanding() {
    const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get('token');

    const [entry, setEntry] = useState(null);
  const [session, setSession] = useState(null);
  const [allEntries, setAllEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!token) {
        setError('Invalid payment link');
        setLoading(false);
        return;
      }

      const entries = await base44.entities.SplitEntry.filter({ link_token: token });
      
      if (entries.length === 0) {
        setError('Payment link not found or expired');
        setLoading(false);
        return;
      }

      const foundEntry = entries[0];
      
      // Check expiration
      if (foundEntry.link_expires_at && new Date(foundEntry.link_expires_at) < new Date()) {
        setError('This payment link has expired');
        setLoading(false);
        return;
      }
      
      // Check if already paid
      if (foundEntry.payment_status === 'paid') {
        setError('This payment has already been completed');
        setLoading(false);
        return;
      }
      
      // Mark link as opened
      if (!foundEntry.link_opened_at) {
        await base44.entities.SplitEntry.update(foundEntry.id, {
          link_opened_at: new Date().toISOString()
        });
      }
      
      setEntry(foundEntry);
      
      const sessions = await base44.entities.SplitSession.filter({ id: foundEntry.split_session_id });
      if (sessions.length > 0) {
        setSession(sessions[0]);
        
        // Get all entries to show split details
        const sessionEntries = await base44.entities.SplitEntry.filter({ 
          split_session_id: sessions[0].id 
        });
        setAllEntries(sessionEntries);
      }
      
      setLoading(false);
    };

    fetchData();
  }, [token]);

  const handleContinue = () => {
    // Check if OTP already verified, skip to details
    if (entry?.otp_verified_at) {
    //   navigate(createPageUrl('PayDetails') + `?token=${token}`);
    navigate(`/PayOTP?token=${token}`);
    } else {
    //   navigate(createPageUrl('PayOTP') + `?token=${token}`);
    navigate(`/PayOTP?token=${token}`);
    }
  };

//Simulation
//===================================================================
useEffect(() => {
    // Dummy data simulation
    if (!token) {
        setError('Invalid payment link');
        setLoading(false);
        return;
    }

    const dummySession = {
        id: 1,
        merchant_name: "ABC Store",
        initiator_name: "John Doe",
        total_amount: 150,
        currency: "USD",
    };

    const dummyEntries = [
        {
            id: 1,
            name: "Alice",
            amount: 50,
            payment_status: "paid",
            link_token: "abc123",
            otp_verified_at: "2025-12-01T12:06:00Z",
        },
        {
            id: 2,
            name: "Bob",
            amount: 50,
            payment_status: "pending",
            link_token: "def456",
            otp_verified_at: null,
        },
        {
            id: 3,
            name: "Charlie",
            amount: 50,
            payment_status: "failed",
            link_token: "ghi789",
            otp_verified_at: null,
        },
    ];

    // Simulate finding the entry by token
    const foundEntry = dummyEntries.find(e => e.link_token === token) || dummyEntries[0];

    setSession(dummySession);
    setEntry(foundEntry);
    setAllEntries(dummyEntries);
    setLoading(false);
}, [token]);
//===============================================================================


  if (loading) {
    return (
      <PageContainer maxWidth="narrow">
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF631F]"></div>
        </div>
      </PageContainer>
    );
  }

  if (error) {
    return (
      <PageContainer maxWidth="narrow">
        <div className="py-12 text-center">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-red-50 flex items-center justify-center">
            <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="text-lg font-medium text-[#0F172A] mb-2">Unable to Process</h2>
          <p className="text-sm text-[#6B7280]">{error}</p>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer maxWidth="narrow">
      <div className="py-8 text-center">
        {/* Header */}
        <div className="mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[#FF631F]/10 flex items-center justify-center">
            <CreditCard className="w-8 h-8 text-[#FF631F]" />
          </div>
          <h1 className="text-xl font-semibold text-[#0F172A] font-weight-500">Payment Request</h1>
          {session && (
            <div className="mt-3 space-y-1">
              <p className="text-sm text-[#6B7280]">
                <span className="text-[#0F172A] font-medium font-weight-400">{session.merchant_name}</span>
              </p>
              <p className="text-xs text-[#6B7280] font-light">
                Requested by {session.initiator_name}
              </p>
            </div>
          )}
        </div>

        {/* Amount Card */}
        <div className="bg-[#F7F8FA] rounded-2xl p-6 mb-4">
          <p className="text-sm text-[#6B7280] mb-2 font-light">Your Share</p>
          <p className="text-4xl font-bold text-[#0F172A]">
            {entry.amount} <span className="text-lg font-normal text-[#6B7280] font-light">{session?.currency || 'QAR'}</span>
          </p>
          <div className="mt-4 pt-4 border-t border-gray-200">
            <p className="text-sm text-[#6B7280] font-light">
              Hello <span className="font-medium text-[#0F172A]">{entry.name}</span>
            </p>
          </div>
        </div>

        {/* Split Details */}
        {session && allEntries.length > 0 && (
          <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl mb-4 text-left">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center">
                <span className="text-sm">👥</span>
              </div>
              <div>
                <p className="text-xs font-medium text-blue-900">Split Payment</p>
                <p className="text-xs text-blue-600 font-light">
                  Total: {session.total_amount} {session.currency} • {allEntries.length} people
                </p>
              </div>
            </div>
            <div className="space-y-1.5 max-h-32 overflow-y-auto">
              {allEntries.map((e) => (
                <div key={e.id} className="flex items-center justify-between text-xs">
                    
                  <span className={e.id === entry.id ? 'font-semibold text-blue-700' : 'text-blue-600 font-light'}>
                    {e.id === entry.id ? `${e.name} (You) ` : e.name}
                    {e.payment_status === 'paid' && (
                      <span className="text-green-600">✓</span>
                    )}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className={e.id === entry.id ? 'font-semibold text-blue-700' : 'text-blue-600'}>
                      {e.amount} {session.currency}
                    </span>
                    
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Security Note */}
        <div className="flex items-center justify-center gap-2 text-sm text-[#6B7280] mb-4 font-light">
          <Shield className="w-4 h-4" />
          <span>Secure payment • OTP verification required</span>
        </div>

        {/* Continue Button */}
        <MinimalButton onClick={handleContinue} className="w-full">
          Continue to Payment
        </MinimalButton>

        <p className="mt-3 text-xs text-[#6B7280] font-light">
          Powered by SplitWiseCheckout
        </p>
      </div>
    </PageContainer>
  );
}