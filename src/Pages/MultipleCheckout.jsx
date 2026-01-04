import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageContainer from '../Components/layout/PageContainer.jsx';
import MinimalInput from '../Components/ui/MinimalInput.jsx';
import MinimalButton from '../Components/ui/MinimalButton.jsx';
import StatusChip from '../Components/ui/StatusChip.jsx';
import { Plus, Trash2, CreditCard, Lock } from 'lucide-react';

export default function MultipleCheckout() {
    const navigate = useNavigate();
    const urlParams = new URLSearchParams(window.location.search);

    // Get merchant details from URL params
  const merchantName = urlParams.get('merchant') || '';
  const orderAmount = urlParams.get('amount') || '';
  const orderId = urlParams.get('order_id') || '';

  const [step, setStep] = useState('form'); // form, confirm, processing, result
  const [totalAmount, setTotalAmount] = useState(orderAmount);
  const [splitMode, setSplitMode] = useState('auto'); // auto or manual
  const [cards, setCards] = useState([
    { id: 1, cardNumber: '', expiry: '', cvv: '', name: '', amount: '' },
    { id: 2, cardNumber: '', expiry: '', cvv: '', name: '', amount: '' }
  ]);
  const [errors, setErrors] = useState({});
  const [results, setResults] = useState([]);
  const [processingIndex, setProcessingIndex] = useState(-1);

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    return parts.length ? parts.join(' ') : v;
  };

  const formatExpiry = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const addCard = () => {
    if (cards.length < 5) {
      setCards([...cards, { id: Date.now(), cardNumber: '', expiry: '', cvv: '', name: '', amount: '' }]);
    }
  };

  const removeCard = (id) => {
    if (cards.length > 2) {
      setCards(cards.filter(c => c.id !== id));
    }
  };

  const updateCard = (id, field, value) => {
    setCards(cards.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  const calculateAutoSplit = () => {
    if (!totalAmount || cards.length === 0) return;
    const total = parseFloat(totalAmount);
    const perCard = Math.floor((total / cards.length) * 100) / 100;
    const remainder = Math.round((total - perCard * cards.length) * 100) / 100;

    setCards(cards.map((c, idx) => ({
      ...c,
      amount: idx === cards.length - 1 ? (perCard + remainder).toFixed(2) : perCard.toFixed(2)
    })));
  };

  useEffect(() => {
    if (splitMode === 'auto' && totalAmount) {
      calculateAutoSplit();
    }
  }, [totalAmount, cards.length, splitMode]);

  const validate = () => {
    const newErrors = {};
    if (!totalAmount || parseFloat(totalAmount) <= 0) {
      newErrors.totalAmount = 'Enter a valid total amount';
    }

    if (cards.length < 2) {
      newErrors.minCards = 'Minimum 2 cards required';
    }

    cards.forEach((card, idx) => {
      if (!card.cardNumber || card.cardNumber.replace(/\s/g, '').length < 16) {
        newErrors[`card_${idx}_number`] = 'Invalid card';
      }
      if (!card.expiry || card.expiry.length < 5) {
        newErrors[`card_${idx}_expiry`] = 'Invalid';
      }
      if (!card.cvv || card.cvv.length < 3) {
        newErrors[`card_${idx}_cvv`] = 'Invalid';
      }
      if (!card.name) {
        newErrors[`card_${idx}_name`] = 'Required';
      }
      if (splitMode === 'manual' && (!card.amount || parseFloat(card.amount) <= 0)) {
        newErrors[`card_${idx}_amount`] = 'Invalid';
      }
    });

    // Validate split amounts equal total
    if (splitMode === 'manual') {
      const splitTotal = cards.reduce((sum, c) => sum + (parseFloat(c.amount) || 0), 0);
      const merchantTotal = parseFloat(totalAmount);
      if (Math.abs(splitTotal - merchantTotal) > 0.01) {
        newErrors.splitTotal = `Split amounts (${splitTotal.toFixed(2)} QAR) must equal merchant amount (${merchantTotal.toFixed(2)} QAR)`;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      setStep('confirm');
    }
  };

  const handleConfirm = async () => {
    setStep('processing');
    const newResults = [];

    let shouldSucceed = true;
    // try {
    //   const settings = await base44.entities.SandboxSettings.list();
    //   if (settings.length > 0) {
    //     shouldSucceed = settings[0].simulate_payment_success !== false;
    //   }
    // } catch (e) {}

    for (let i = 0; i < cards.length; i++) {
      setProcessingIndex(i);
      await new Promise(resolve => setTimeout(resolve, 5000));

      const card = cards[i];
      const success = shouldSucceed && Math.random() > 0.1; // 90% success rate if enabled
      const txId = 'tx_' + Math.random().toString(36).substr(2, 9);

    //   await base44.entities.Transaction.create({
    //     amount: parseFloat(card.amount),
    //     currency: 'QAR',
    //     status: success ? 'captured' : 'failed',
    //     method: 'card',
    //     card_last4: card.cardNumber.replace(/\s/g, '').slice(-4),
    //     card_brand: 'Visa',
    //     payer_name: card.name,
    //     flow_type: 'multiple'
    //   });

      newResults.push({
        cardLast4: card.cardNumber.replace(/\s/g, '').slice(-4),
        amount: card.amount,
        name: card.name,
        success,
        txId
      });
    }

    setResults(newResults);
    setProcessingIndex(-1);
    setStep('result');
  };

  const [countdown, setCountdown] = useState(10);
  
    useEffect(() => {
    if (step === 'result') {
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            navigate('/');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [step]);

  if (step === 'processing') {
    return (
      <PageContainer maxWidth="narrow">
        <div className="py-12">
          <div className="text-center mb-8">
            <h2 className="text-lg font-medium text-[#0F172A]">Processing Payments</h2>
            <p className="mt-2 text-sm text-[#6B7280]">Card {processingIndex + 1} of {cards.length}</p>
          </div>

          <div className="space-y-3">
            {cards.map((card, idx) => (
              <div key={card.id} className={`p-4 rounded-xl border ${
                idx === processingIndex ? 'border-[#FF631F] bg-orange-50/30' :
                idx < processingIndex ? 'border-green-200 bg-green-50/30' :
                'border-gray-100 bg-[#F7F8FA]'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-4 h-4 text-[#6B7280]" />
                    <span className="text-sm text-[#0F172A]">•••• {card.cardNumber.slice(-4)}</span>
                  </div>
                  <span className="text-sm font-medium">{card.amount} QAR</span>
                </div>
                {idx === processingIndex && (
                  <div className="mt-3 h-1 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-[#FF631F] rounded-full animate-pulse" style={{ width: '60%' }} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </PageContainer>
    );
  }

  if (step === 'result') {
    const successCount = results.filter(r => r.success).length;
    const totalPaid = results.filter(r => r.success).reduce((sum, r) => sum + parseFloat(r.amount), 0);

    return (
      <PageContainer title="Payment Results" maxWidth="narrow">
        <div className="text-center mb-8">
          <div className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${
            successCount === results.length ? 'bg-green-50' : 'bg-amber-50'
          }`}>
            {successCount === results.length ? (
              <svg className="w-8 h-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <span className="text-2xl font-semibold text-amber-500">{successCount}/{results.length}</span>
            )}
          </div>
          <p className="text-sm text-[#6B7280]">
            {successCount === results.length
              ? 'All payments processed successfully'
              : `${successCount} of ${results.length} payments succeeded`}
          </p>
          <p className="mt-1 text-lg font-semibold text-[#0F172A]">{totalPaid.toFixed(2)} QAR paid</p>
        </div>

        <div className="space-y-3 mb-8">
          {results.map((result, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-[#F7F8FA] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  result.success ? 'bg-green-100' : 'bg-red-100'
                }`}>
                  {result.success ? (
                    <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-[#0F172A]">•••• {result.cardLast4}</p>
                  <p className="text-xs text-[#6B7280]">{result.name}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-[#0F172A]">{result.amount} QAR</p>
                <StatusChip status={result.success ? 'paid' : 'failed'} size="sm" />
              </div>
            </div>
          ))}
        </div>

        <MinimalButton onClick={() => navigate(createPageUrl('Home'))} className="w-full">
          Back to Home ({countdown})
        </MinimalButton>
      </PageContainer>
    );
  }

  if (step === 'confirm') {
    return (
      <PageContainer title="Confirm Payments" backTo="MultipleCheckout" maxWidth="narrow">
        <div className="bg-[#F7F8FA] rounded-2xl p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <span className="text-[#6B7280]">Total Amount</span>
            <span className="text-xl font-semibold text-[#0F172A]">{totalAmount} QAR</span>
          </div>
          <div className="border-t border-gray-200 pt-4 space-y-3">
            {cards.map((card, idx) => (
              <div key={card.id} className="flex justify-between items-center text-sm">
                <span className="text-[#6B7280]">Card {idx + 1} (•••• {card.cardNumber.slice(-4)})</span>
                <span className="text-[#0F172A]">{card.amount} QAR</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <MinimalButton variant="ghost" onClick={() => setStep('form')} className="flex-1">
            Edit
          </MinimalButton>
          <MinimalButton onClick={handleConfirm} className="flex-1">
            Process All
          </MinimalButton>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title="Multiple Card Payment"
      subtitle={merchantName ? `Order from ${merchantName}` : "Split your payment across multiple cards"}
      backTo="/"
      maxWidth="narrow"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Order Info Card */}
        <div className="p-5 bg-gradient-to-br from-[#FF631F]/5 to-[#FF631F]/10 border border-[#FF631F]/20 rounded-2xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center">
              <span className="text-lg">🏪</span>
            </div>
            <div>
              <p className="text-xs text-[#6B7280] font-light">Order from</p>
              <p className="text-sm font-semibold text-[#0F172A]">{merchantName || 'Demo Store'}</p>
              {orderId && <p className="text-xs text-[#6B7280] font-light">Order: {orderId}</p>}
            </div>
          </div>
          <div className="pt-3 border-t border-[#FF631F]/20">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-[#6B7280] font-light">Total Amount</span>
              <div>
                <span className="text-2xl font-bold text-[#0F172A] font-weight-600">{totalAmount}</span>
                <span className="text-sm text-[#6B7280] ml-1 font-light">QAR</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-2 p-1 bg-[#F7F8FA] rounded-xl">
          <button
            type="button"
            className={`flex-1 py-2 px-4 text-sm rounded-lg transition-all ${
              splitMode === 'auto' ? 'bg-white shadow-sm text-[#0F172A]' : 'text-[#6B7280]'
            }`}
            onClick={() => setSplitMode('auto')}
          >
            Auto Split
          </button>
          <button
            type="button"
            className={`flex-1 py-2 px-4 text-sm rounded-lg transition-all ${
              splitMode === 'manual' ? 'bg-white shadow-sm text-[#0F172A]' : 'text-[#6B7280]'
            }`}
            onClick={() => setSplitMode('manual')}
          >
            Custom Amounts
          </button>
        </div>

        <div className="space-y-4">
          {cards.map((card, idx) => (
            <div key={card.id} className="p-4 bg-[#F7F8FA] rounded-xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[#0F172A]">Card {idx + 1}</span>
                {cards.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeCard(card.id)}
                    className="p-1 text-[#6B7280] hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <MinimalInput
                placeholder="1234 5678 9012 3456"
                value={card.cardNumber}
                onChange={(e) => updateCard(card.id, 'cardNumber', formatCardNumber(e.target.value))}
                maxLength={19}
                error={errors[`card_${idx}_number`]}
                inputClassName="bg-white"
              />

              <div className="grid grid-cols-2 gap-3">
                <MinimalInput
                  placeholder="MM/YY"
                  value={card.expiry}
                  onChange={(e) => updateCard(card.id, 'expiry', formatExpiry(e.target.value))}
                  maxLength={5}
                  error={errors[`card_${idx}_expiry`]}
                  inputClassName="bg-white"
                />
                <MinimalInput
                  placeholder="CVV"
                  type="password"
                  value={card.cvv}
                  onChange={(e) => updateCard(card.id, 'cvv', e.target.value.replace(/\D/g, ''))}
                  maxLength={4}
                  error={errors[`card_${idx}_cvv`]}
                  inputClassName="bg-white"
                />
              </div>

              <MinimalInput
                placeholder="Cardholder Name"
                value={card.name}
                onChange={(e) => updateCard(card.id, 'name', e.target.value)}
                error={errors[`card_${idx}_name`]}
                inputClassName="bg-white"
              />

              {splitMode === 'manual' && (
                <MinimalInput
                  placeholder="Amount for this card"
                  type="number"
                  value={card.amount}
                  onChange={(e) => updateCard(card.id, 'amount', e.target.value)}
                  error={errors[`card_${idx}_amount`]}
                  inputClassName="bg-white"
                />
              )}

              {splitMode === 'auto' && card.amount && (
                <div className="text-right text-sm text-[#6B7280]">
                  Amount: <span className="font-medium text-[#0F172A]">{card.amount} QAR</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {cards.length < 5 && (
          <button
            type="button"
            onClick={addCard}
            className="w-full py-3 border-2 border-dashed border-gray-200 rounded-xl text-sm text-[#6B7280] hover:border-[#FF631F] hover:text-[#FF631F] transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Another Card
          </button>
        )}

        {errors.minCards && (
          <p className="text-xs text-red-500 -mt-2">{errors.minCards}</p>
        )}

        {/* Summary */}
        {splitMode === 'manual' && cards.length > 0 && (
          <div className="p-4 bg-[#F7F8FA] rounded-xl">
            <div className="flex justify-between items-center text-sm">
              <span className="text-[#6B7280]">Merchant Amount</span>
              <span className="font-semibold text-[#0F172A]">{totalAmount} QAR</span>
            </div>
            <div className="flex justify-between items-center text-sm mt-2 pt-2 border-t border-gray-200">
              <span className="text-[#6B7280]">Split Total</span>
              <span className={`font-semibold ${
                Math.abs(cards.reduce((sum, c) => sum + (parseFloat(c.amount) || 0), 0) - parseFloat(totalAmount)) < 0.01
                  ? 'text-green-600'
                  : 'text-red-600'
              }`}>
                {cards.reduce((sum, c) => sum + (parseFloat(c.amount) || 0), 0).toFixed(2)} QAR
              </span>
            </div>
            {errors.splitTotal && (
              <p className="text-xs text-red-500 mt-2">{errors.splitTotal}</p>
            )}
          </div>
        )}

        <div className="pt-4">
          <MinimalButton type="submit" className="w-full">
            <Lock className="w-4 h-4" />
            Continue to Payment
          </MinimalButton>
        </div>

        <p className="text-center text-xs text-[#6B7280] font-light">
                  <Lock className="w-3 h-3 inline mr-1" />
                  Powered by SplitWiseCheckout
                </p>
      </form>
    </PageContainer>
  );
}