import React, { useState } from 'react';
import { Check, Shield, Lock, CreditCard, ArrowLeft, Zap, Smartphone, Banknote, Wallet } from 'lucide-react';

interface PaywallProps {
  onCancel: () => void;
  onSuccess: () => void;
}

const Paywall: React.FC<PaywallProps> = ({ onCancel, onSuccess }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<'gcash' | 'maya' | 'palawan' | 'card'>('gcash');

  const handlePayment = () => {
    setIsProcessing(true);
    // Simulate payment processing delay based on method
    setTimeout(() => {
      setIsProcessing(false);
      onSuccess();
    }, 2500);
  };

  const handleLogout = () => {
      localStorage.removeItem('user_has_paid');
      localStorage.removeItem('cv_draft');
      window.location.reload();
  };

  const FeatureItem = ({ text }: { text: string }) => (
    <div className="flex items-center gap-3 text-sm text-slate-300">
        <div className="w-5 h-5 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center shrink-0 border border-green-500/30 shadow-[0_0_10px_rgba(34,197,94,0.2)]">
            <Check size={10} strokeWidth={3} />
        </div>
        {text}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 font-sans relative overflow-hidden text-slate-200">
      {/* Abstract Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-[10%] left-[-10%] w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[120px]" style={{ animationDuration: '4s' }}></div>
      </div>

      <div className="w-full max-w-md bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-2xl shadow-2xl relative z-10 overflow-hidden flex flex-col animate-in fade-in zoom-in duration-300">
        
        {/* Top Header */}
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/30">
           <button onClick={onCancel} className="text-slate-400 hover:text-white transition flex items-center gap-2 text-sm font-medium">
             <ArrowLeft size={16} /> Cancel
           </button>
           <div className="text-xs font-bold text-green-400 uppercase tracking-wider flex items-center gap-1 bg-green-900/20 px-2 py-1 rounded-full border border-green-900/50">
             <Lock size={10} /> Secure Checkout
           </div>
        </div>

        {/* Main Content */}
        <div className="p-8 text-center flex-1">
            <h2 className="text-2xl font-display font-bold text-white mb-1">Unlock Premium</h2>
            <p className="text-slate-400 text-sm mb-6">One-time payment for lifetime access.</p>

            {/* Price Tag */}
            <div className="mb-6 relative py-2">
                <div className="relative">
                    <span className="text-4xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-300">₱299</span>
                    <span className="block text-blue-400 text-[10px] font-bold uppercase tracking-[0.2em] mt-1">Introductory Price</span>
                </div>
            </div>

            {/* Payment Methods */}
            <div className="mb-6">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 text-left">Select Payment Method</p>
                <div className="grid grid-cols-2 gap-2">
                    <button 
                        onClick={() => setSelectedMethod('gcash')}
                        className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${selectedMethod === 'gcash' ? 'bg-blue-600/20 border-blue-500 text-white shadow-[0_0_15px_rgba(37,99,235,0.2)]' : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800'}`}
                    >
                        <Smartphone size={24} className="text-blue-400" />
                        <span className="text-xs font-bold">GCash</span>
                    </button>
                    <button 
                        onClick={() => setSelectedMethod('maya')}
                        className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${selectedMethod === 'maya' ? 'bg-green-600/20 border-green-500 text-white shadow-[0_0_15px_rgba(34,197,94,0.2)]' : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800'}`}
                    >
                        <Wallet size={24} className="text-green-400" />
                        <span className="text-xs font-bold">Maya</span>
                    </button>
                    <button 
                        onClick={() => setSelectedMethod('palawan')}
                        className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${selectedMethod === 'palawan' ? 'bg-yellow-600/20 border-yellow-500 text-white shadow-[0_0_15px_rgba(234,179,8,0.2)]' : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800'}`}
                    >
                        <Banknote size={24} className="text-yellow-400" />
                        <span className="text-xs font-bold">Palawan Pay</span>
                    </button>
                    <button 
                        onClick={() => setSelectedMethod('card')}
                        className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${selectedMethod === 'card' ? 'bg-purple-600/20 border-purple-500 text-white shadow-[0_0_15px_rgba(168,85,247,0.2)]' : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800'}`}
                    >
                        <CreditCard size={24} className="text-purple-400" />
                        <span className="text-xs font-bold">Card</span>
                    </button>
                </div>
            </div>

            {/* Action Button */}
            <button 
                onClick={handlePayment}
                disabled={isProcessing}
                className={`w-full py-4 font-bold rounded-xl shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed group relative overflow-hidden mb-6
                    ${selectedMethod === 'gcash' ? 'bg-blue-600 hover:bg-blue-500 shadow-blue-900/50 text-white' : 
                      selectedMethod === 'maya' ? 'bg-green-600 hover:bg-green-500 shadow-green-900/50 text-white' : 
                      selectedMethod === 'palawan' ? 'bg-yellow-600 hover:bg-yellow-500 shadow-yellow-900/50 text-black' : 
                      'bg-purple-600 hover:bg-purple-500 shadow-purple-900/50 text-white'}`}
            >
                {isProcessing ? (
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span>Processing {selectedMethod === 'card' ? '' : selectedMethod}...</span>
                    </div>
                ) : (
                    <>
                        <Zap size={18} className={selectedMethod === 'palawan' ? 'text-black' : 'text-yellow-300'} />
                        <span className="capitalize">Pay with {selectedMethod}</span>
                    </>
                )}
            </button>
            
             {/* Features List (Compact) */}
             <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-700/50 text-left">
                <div className="grid grid-cols-1 gap-2">
                    <FeatureItem text="Unlimited AI & PDF Downloads" />
                    <FeatureItem text="Lifetime Access & Updates" />
                </div>
            </div>

            {/* Trust Footer */}
            <div className="mt-6">
                <p className="text-[10px] text-slate-500 flex items-center justify-center gap-1.5 opacity-80">
                    <Shield size={10} /> 
                    Secure payment gateway powered by 
                    <span className="text-slate-300 font-bold tracking-wide">Xendit</span>
                </p>
            </div>
        </div>
        
        {/* Logout Option */}
        <div className="p-4 bg-slate-950/50 border-t border-slate-800 text-center">
             <button onClick={handleLogout} className="text-xs font-medium text-slate-500 hover:text-red-400 transition flex items-center justify-center gap-2 w-full">
                Logout
             </button>
        </div>
      </div>
    </div>
  );
};

export default Paywall;