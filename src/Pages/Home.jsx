import React, { useEffect, useState } from 'react';
import ModeCard from '../Components/ui/ModeCard.jsx';
import { CreditCard, Layers, Users, Globe } from 'lucide-react';

export default function Home() {
  const [allowedMethods, setAllowedMethods] = useState(['single_card', 'multiple_cards', 'split_friends', 'external_multiple']);

//   useEffect(() => {
//     const fetchConfig = async () => {
//       const configs = await base44.entities.MerchantConfig.list();
//       if (configs.length > 0 && configs[0].allowed_payment_methods) {
//         setAllowedMethods(configs[0].allowed_payment_methods);
//       }
//     };
//     fetchConfig();
//   }, []);

  const paymentOptions = [
    {
      id: 'single_card',
      title: 'Single Card',
      description: 'One card, one payment. Simple checkout.',
      icon: CreditCard,
      to: '/SingleCheckout?merchant=Demo Store&amount=100.00&order_id=ORD-001&merchant_id=QS-87'
    //   to: createPageUrl('SingleCheckout') + '?merchant=Demo Store&amount=100.00&order_id=ORD-001'
    },
    {
      id: 'multiple_cards',
      title: 'Multiple Cards',
      description: 'Split payment across multiple cards.',
      icon: Layers,
      to: '/MultipleCheckout?merchant=Demo Store&amount=200.00&order_id=ORD-002&merchant_id=QS-87'
    //   to: createPageUrl('MultipleCheckout') + '?merchant=Demo Store&amount=200.00&order_id=ORD-002'
    },
    {
      id: 'split_friends',
      title: 'Split with Friends',
      description: 'Share the bill with up to 5 friends.',
      icon: Users,
      to: '/SplitNew?merchant=Demo Store&amount=200.00&order_id=ORD-002&merchant_id=QS-87'
    //   to: createPageUrl('SplitNew') + '?merchant=Demo Store&amount=150.00&order_id=ORD-003'
    }
    // {
    //   id: 'external_multiple',
    //   title: 'External Multiple Cards',
    //   description: 'Redirect to external payment gateway.',
    //   icon: Globe,
    // //   to: createPageUrl('ExternalMultipleCheckout') + '?merchant=Demo Store&amount=250.00&order_id=ORD-004'
    // }
  ];

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-100">
        <div className="max-w-[920px] mx-auto px-4 sm:px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-semibold text-[#0F172A] font-weight-500">
                SplitWiseCheckout
              </h1>
              {/* <p className="text-xs text-[#6B7280] mt-0.5">Prototype</p> */}
            </div>
            <span className="px-3 py-1 bg-amber-50 text-amber-600 text-xs font-medium rounded-full font-weight-400">
              Sandbox Mode
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-[920px]">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#0F172A] tracking-tight">
              Select Payment Mode
            </h2>
            <p className="mt-3 text-[#6B7280] font-light">
              Choose how you'd like to process this payment
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {paymentOptions
              .filter(option => allowedMethods.includes(option.id))
              .map(option => (
                <ModeCard
                  key={option.id}
                  title={option.title}
                  description={option.description}
                  icon={option.icon}
                  to={option.to}
                />
              ))}
          </div>
          
          {paymentOptions.length === 0 && (
            <div className="text-center py-12">
              <p className="text-sm text-[#6B7280]">No payment methods configured. Please contact merchant.</p>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-6">
        <div className="max-w-[920px] mx-auto px-4 sm:px-6 text-center">
          <p className="text-xs text-[#6B7280]">
            SplitWiseCheckout
          </p>
        </div>
      </footer>
    </div>
  );
}