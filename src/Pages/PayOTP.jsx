import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageContainer from '../Components/layout/PageContainer';
import MinimalButton from '../Components/ui/MinimalButton';
import OTPInput from '../components/ui/OTPInput';
import { Shield, RefreshCw } from 'lucide-react';
import { toast, Toaster } from 'sonner';

export default function PayOTP() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get('token');
  
  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [generatedOtp, setGeneratedOtp] = useState('');

  useEffect(() => {
    const fetchEntry = async () => {
      if (!token) return;
      
      const entries = await base44.entities.SplitEntry.filter({ link_token: token });
      if (entries.length > 0) {
        setEntry(entries[0]);
        
        // Check if OTP already verified
        if (entries[0].otp_verified_at) {
          navigate(createPageUrl('PayCard') + `?token=${token}`);
          return;
        }
      }
      setLoading(false);
    };
    
    fetchEntry();
  }, [token, navigate]);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const sendOtp = async () => {
    if (!entry) return;
    
    // Generate 6-digit OTP
    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(newOtp);
    const otpExpiry = new Date();
    otpExpiry.setMinutes(otpExpiry.getMinutes() + 5);
    
    // await base44.entities.SplitEntry.update(entry.id, {
    //   otp_code: newOtp,
    //   otp_expires_at: otpExpiry.toISOString(),
    //   otp_sent_at: new Date().toISOString(),
    //   otp_resend_count: (entry.otp_resend_count || 0) + 1,
    //   last_otp_resend_at: new Date().toISOString()
    // });
    
    setOtpSent(true);
    setResendTimer(30);

    toast.success(`OTP sent to ${entry.phone}`, {
      description: `For demo: ${newOtp}`
    });
    
    // Refresh entry
    // const entries = await base44.entities.SplitEntry.filter({ link_token: token });
    // if (entries.length > 0) {
    //   setEntry(entries[0]);
    // }
  };

const verifyOtp = async () => {
    // const errorMessage = 'Invalid OTP. Please try again.';
    // setError(errorMessage);
    // toast.error(errorMessage);

    navigate(`/PayCard?token=eqffq`);
};

  const verifyOtps = async () => {
    if (otp.length !== 6) {
      setError('Please enter the complete OTP');
      return;
    }
    
    setVerifying(true);
    setError('');
    
    // Check OTP
    const entries = await base44.entities.SplitEntry.filter({ link_token: token });
    if (entries.length === 0) {
      setError('Session expired');
      setVerifying(false);
      return;
    }
    
    const currentEntry = entries[0];
    
    // Check expiry
    if (currentEntry.otp_expires_at && new Date(currentEntry.otp_expires_at) < new Date()) {
      setError('OTP has expired. Please request a new one.');
      setVerifying(false);
      return;
    }
    
    // Check attempts
    if ((currentEntry.otp_attempts || 0) >= 5) {
      setError('Too many attempts. Please request a new OTP.');
      setVerifying(false);
      return;
    }
    
    // Verify OTP
    if (otp === currentEntry.otp_code) {
      await base44.entities.SplitEntry.update(currentEntry.id, {
        otp_verified_at: new Date().toISOString()
      });

    //   if (otp === currentEntry.otp_code) {
    //   await base44.entities.SplitEntry.update(currentEntry.id, {
    //     otp_verified_at: new Date().toISOString()
    //   });

      toast.success('OTP verified successfully');
      navigate(createPageUrl('PayCard') + `?token=${token}`);
    } else {
      await base44.entities.SplitEntry.update(currentEntry.id, {
        otp_attempts: (currentEntry.otp_attempts || 0) + 1
      });
      
      setError('Invalid OTP. Please try again.');
      setVerifying(false);
    }
  };

const formatPhoneNumber = (phone) => {
  if (!phone) return "";
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, "");
  // Match groups
  const match = cleaned.match(/^(\d{0,3})(\d{0,3})(\d{0,4})$/);
  if (!match) return phone;

  let formatted = "";
  if (match[1]) formatted = match[1];
  if (match[2]) formatted += `-${match[2]}`;
  if (match[3]) formatted += `-${match[3]}`;

  return formatted;
};

//   =================
useEffect(() => {
  // Dummy data simulation
  if (!token) {
    setError('Invalid payment link');
    setLoading(false);
    return;
  }

  const dummyEntries = [
    {
      id: 1,
      name: "Alice",
      phone: "+1234567890",
      amount: 50,
      payment_status: "pending",
      link_token: "abc123",
      otp_verified_at: null,
      otp_resend_count: 0,
    },
    {
      id: 2,
      name: "Bob",
      phone: "+1987654321",
      amount: 50,
      payment_status: "pending",
      link_token: "def456",
      otp_verified_at: null,
      otp_resend_count: 0,
    }
  ];

  // Simulate finding the entry by token
  const foundEntry = dummyEntries.find(e => e.link_token === token) || dummyEntries[0];

  setEntry(foundEntry);
  setLoading(false);
}, [token]);

// ======================
  if (loading) {
    return (
      <PageContainer maxWidth="narrow">
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF631F]"></div>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer maxWidth="narrow">
        <Toaster position='top-right'/>
      <div className="py-8 text-center">
        {/* Header */}
        <div className="mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[#FF631F]/10 flex items-center justify-center">
            <Shield className="w-8 h-8 text-[#FF631F]" />
          </div>
          <h1 className="text-xl font-semibold text-[#0F172A] font-weight-500">Verify Your Identity</h1>
          <p className="mt-2 text-sm text-[#6B7280]  font-light">
            {otpSent 
              ? `Enter the 6-digit code sent to ${entry?.phone}`
              : 'We\'ll send a verification code to your phone'}
          </p>
        </div>

        {!otpSent ? (
          <div>
            <div className="p-4 bg-[#F7F8FA] rounded-xl mb-6">
              <p className="text-sm text-[#6B7280]">Phone Number</p>
              <p className="text-lg font-medium text-[#0F172A] mt-1 font-weight-500">
                {formatPhoneNumber(entry?.phone)}
              </p>
            </div>
            <MinimalButton onClick={sendOtp} className="w-full font-weight-400">
              Send Verification Code
            </MinimalButton>
          </div>
        ) : (
          <div>
            {/* OTP Input */}
            <div className="mb-3">
              <OTPInput
                value={otp}
                onChange={setOtp}
                length={6}
              />
            </div>

            {/* Verify Button */}
            <MinimalButton 
              onClick={verifyOtp} 
              className="w-full"
              loading={verifying}
              disabled={otp.length !== 6}
            >
              Verify & Continue
            </MinimalButton>

            {/* Resend */}
            {/* <div className="text-sm text-[#6B7280]">
              {resendTimer > 0 ? (
                <span className="font-light">Resend code in {resendTimer}s</span>
              ) : (
                <button
                  onClick={sendOtp}
                  className="text-[#FF631F] hover:underline flex items-center justify-center gap-1 mx-auto font-light"
                  disabled={(entry?.otp_resend_count || 0) >= 3}
                >
                  <RefreshCw className="w-4 h-4" />
                  Resend Code
                </button>
              )}
            </div> */}

            {(entry?.otp_resend_count || 0) >= 3 && (
              <p className="mt-4 text-xs text-amber-600 font-light">
                Maximum resend limit reached. Please wait 15 minutes.
              </p>
            )}
          </div>
        )}

        <p className="mt-3 text-xs text-[#6B7280] font-light">
          OTP expires in 5 minutes

          {resendTimer > 0 ? (
                <span className="font-light"> | Resend code in {resendTimer}s</span>
              ) : (
                <button
                  onClick={sendOtp}
                  className="text-[#FF631F] hover:underline flex items-center justify-center gap-1 mx-auto font-light mt-2"
                  disabled={(entry?.otp_resend_count || 0) >= 3}
                >
                  <RefreshCw className="w-4 h-4" />
                  Resend Code
                </button>
              )}
        </p>

        {/* {error && (
              <p className="mt-3 text-xs text-[#6B7280] font-light text-red-500">{error}</p>
            )} */}
      </div>
    </PageContainer>
  );
}