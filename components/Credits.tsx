import React, { useState } from 'react';
import { useGlobalState } from '../context/GlobalStateContext';
import { CURRENCY_SYMBOL } from '../config';
import { Check, Zap, CreditCard, X } from 'lucide-react';

export const Credits = () => {
  const { requestPayment, appSettings } = useGlobalState();
  const [selectedPkg, setSelectedPkg] = useState<any>(null);
  const [trxId, setTrxId] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleBuyClick = (pkg: any) => {
    setSelectedPkg(pkg);
    setShowModal(true);
    setSubmitted(false);
    setTrxId('');
  };

  const handleSubmitPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedPkg && trxId) {
      requestPayment(selectedPkg, trxId);
      setSubmitted(true);
      setTimeout(() => {
        setShowModal(false);
        setSubmitted(false);
      }, 2000);
    }
  };

  const { creditPackages, paymentDetails } = appSettings;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-white mb-4">Upgrade Your Creativity</h2>
        <p className="text-gray-400">Choose a credit package that suits your needs. Simple pricing, no hidden fees.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {creditPackages.map((pkg, idx) => (
          <div 
            key={pkg.id}
            className={`relative bg-dark-card border rounded-2xl p-8 flex flex-col transition-all duration-300 hover:-translate-y-2 ${
              idx === 1 
                ? 'border-brand-500 shadow-2xl shadow-brand-500/10 scale-105 z-10' 
                : 'border-dark-border hover:border-gray-600'
            }`}
          >
            {idx === 1 && (
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-brand-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest">
                Most Popular
              </div>
            )}

            <div className="mb-6">
              <h3 className="text-xl font-semibold text-white">{pkg.name}</h3>
              <div className="flex items-baseline mt-4">
                <span className="text-4xl font-bold text-white">{CURRENCY_SYMBOL}{pkg.price}</span>
              </div>
              <p className="text-brand-400 font-medium mt-2 flex items-center gap-1">
                <Zap className="w-4 h-4 fill-brand-400" />
                {pkg.credits} Credits
              </p>
            </div>

            <ul className="space-y-3 mb-8 flex-1">
              <li className="flex items-center gap-3 text-sm text-gray-300">
                <div className="w-5 h-5 rounded-full bg-brand-500/20 flex items-center justify-center">
                  <Check className="w-3 h-3 text-brand-400" />
                </div>
                No expiration date
              </li>
              <li className="flex items-center gap-3 text-sm text-gray-300">
                <div className="w-5 h-5 rounded-full bg-brand-500/20 flex items-center justify-center">
                  <Check className="w-3 h-3 text-brand-400" />
                </div>
                High-speed generation
              </li>
              <li className="flex items-center gap-3 text-sm text-gray-300">
                <div className="w-5 h-5 rounded-full bg-brand-500/20 flex items-center justify-center">
                  <Check className="w-3 h-3 text-brand-400" />
                </div>
                Commercial usage
              </li>
            </ul>

            <button
              onClick={() => handleBuyClick(pkg)}
              className={`w-full py-3 rounded-xl font-semibold transition-all ${
                idx === 1
                  ? 'bg-brand-600 hover:bg-brand-700 text-white shadow-lg shadow-brand-600/25'
                  : 'bg-dark-bg border border-dark-border hover:bg-dark-border text-white'
              }`}
            >
              Buy Now
            </button>
          </div>
        ))}
      </div>

      {/* Payment Modal */}
      {showModal && selectedPkg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-dark-card border border-dark-border w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
             <div className="p-6 border-b border-dark-border flex justify-between items-center">
               <h3 className="text-xl font-bold text-white">Complete Payment</h3>
               <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white">
                 <X className="w-5 h-5" />
               </button>
             </div>
             
             <div className="p-6 space-y-6">
               {submitted ? (
                 <div className="text-center py-8">
                   <div className="w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                     <Check className="w-8 h-8" />
                   </div>
                   <h4 className="text-xl font-bold text-white mb-2">Request Submitted!</h4>
                   <p className="text-gray-400">Your credits will be added once the admin approves the transaction.</p>
                 </div>
               ) : (
                 <>
                   <div className="bg-brand-900/20 border border-brand-500/20 rounded-lg p-4">
                     <p className="text-sm text-gray-400 mb-1">Amount to Pay</p>
                     <p className="text-2xl font-bold text-brand-400">{CURRENCY_SYMBOL}{selectedPkg.price}</p>
                     <p className="text-xs text-gray-500 mt-1">Package: {selectedPkg.name}</p>
                   </div>

                   <div className="space-y-4">
                     <div className="flex items-center gap-3 text-gray-300 bg-dark-bg p-3 rounded-lg border border-dark-border">
                       <CreditCard className="w-5 h-5 text-brand-400" />
                       <div>
                         <p className="text-sm font-medium">{paymentDetails.methodName}</p>
                         <p className="text-xs text-gray-500">Send money to: <span className="text-white font-mono select-all">{paymentDetails.accountNumber}</span></p>
                       </div>
                     </div>
                     
                     <form onSubmit={handleSubmitPayment} className="space-y-4">
                       <div>
                         <label className="block text-sm font-medium text-gray-300 mb-1">Transaction ID</label>
                         <input
                           type="text"
                           required
                           placeholder="e.g., 8JHS72..."
                           value={trxId}
                           onChange={(e) => setTrxId(e.target.value)}
                           className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none text-white"
                         />
                       </div>
                       <button 
                         type="submit"
                         disabled={!trxId}
                         className="w-full py-3 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all"
                       >
                         Confirm Payment
                       </button>
                     </form>
                   </div>
                 </>
               )}
             </div>
          </div>
        </div>
      )}
    </div>
  );
};