import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { formatPrice } from "@/lib/utils";
import AITripBundler from "./AITripBundler";

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: {
    title: string;
    price: number;
    currency: string;
    type: string;
  };
  onSuccess: () => void;
}

const CheckoutModal = ({ isOpen, onClose, item, onSuccess }: CheckoutModalProps) => {
  const [step, setStep] = useState(1); // 1: Summary, 2: Payment, 3: Processing, 4: Success
  const [isProcessing, setIsProcessing] = useState(false);
  const [showBundler, setShowBundler] = useState(false);

  const handlePayment = async () => {
    setIsProcessing(true);
    setStep(3);
    
    // 🔥 Enterprise Security: Offloading payment validation to Supabase Edge Functions.
    // This securely generates a Stripe/PayHere checkout session and inserts a 'pending' booking row.
    /*
    try {
      const { data, error } = await supabase.functions.invoke('checkout', {
        body: { 
          listing_title: item.title, 
          listing_type: item.type, 
          amount: item.price, 
          currency: item.currency 
        }
      });
      if (error) throw error;
      // Redirect the user to the secure Stripe/PayHere hosted checkout page
      window.location.href = data.session_url;
    } catch (err: any) {
      console.error("Payment routing failed:", err.message);
      // Handle error UI
    }
    */

    // Simulated local development fallback
    setTimeout(() => {
      setIsProcessing(false);
      setStep(4);
      onSuccess();
    }, 2500);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="bg-zinc-900 border border-white/10 w-full max-w-md rounded-[2.5rem] overflow-hidden shadow-2xl"
        >
          {step === 1 && (
            <div className="p-8">
              <h2 className="text-2xl font-black text-pearl mb-6">Booking Summary</h2>
              <div className="bg-white/5 rounded-2xl p-6 mb-8 border border-white/5">
                <div className="text-xs font-black uppercase tracking-widest text-mist mb-2">{item.type}</div>
                <div className="text-lg font-bold text-pearl mb-4">{item.title}</div>
                <div className="flex justify-between items-center pt-4 border-t border-white/10">
                  <span className="text-mist font-medium">Total Amount</span>
                  <span className="text-2xl font-black text-primary">{formatPrice(item.price, item.currency)}</span>
                </div>
              </div>
              <button 
                onClick={() => setStep(2)}
                className="w-full bg-primary hover:bg-gold-light text-primary-foreground py-4 rounded-xl font-black uppercase tracking-widest transition-all shadow-lg"
              >
                Proceed to Payment
              </button>
              <button 
                onClick={onClose}
                className="w-full mt-4 text-mist hover:text-pearl transition-colors text-sm font-bold uppercase tracking-widest"
              >
                Cancel
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="p-8">
              <h2 className="text-2xl font-black text-pearl mb-6">Secure Payment</h2>
              <div className="space-y-4 mb-8">
                <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center gap-4 cursor-pointer hover:border-primary/50 transition-all border-primary ring-1 ring-primary/50">
                  <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center text-xl">💳</div>
                  <div className="flex-1">
                    <div className="text-sm font-bold text-pearl">Credit / Debit Card</div>
                    <div className="text-[10px] text-mist uppercase font-black tracking-widest">Visa, Mastercard, Amex</div>
                  </div>
                  <div className="w-4 h-4 rounded-full border-2 border-primary flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                  </div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center gap-4 cursor-pointer hover:border-white/20 transition-all">
                  <div className="w-10 h-10 bg-emerald/20 rounded-full flex items-center justify-center text-xl">📲</div>
                  <div className="flex-1">
                    <div className="text-sm font-bold text-pearl">Mobile Wallet</div>
                    <div className="text-[10px] text-mist uppercase font-black tracking-widest">PayHere, Genie, eZ Cash</div>
                  </div>
                </div>
              </div>
              <button 
                onClick={handlePayment}
                className="w-full bg-emerald hover:bg-emerald-light text-white py-4 rounded-xl font-black uppercase tracking-widest transition-all shadow-lg flex items-center justify-center gap-2"
              >
                🔒 Pay {formatPrice(item.price, item.currency)}
              </button>
              <button 
                onClick={() => setStep(1)}
                className="w-full mt-4 text-mist hover:text-pearl transition-colors text-sm font-bold uppercase tracking-widest"
              >
                Back
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="p-16 text-center">
              <div className="w-20 h-20 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-8" />
              <h2 className="text-2xl font-black text-pearl mb-2">Processing Payment</h2>
              <p className="text-mist text-sm font-medium">Please do not close this window…</p>
            </div>
          )}

          {step === 4 && (
            <div className="p-12 text-center">
              <div className="w-20 h-20 bg-emerald/20 text-emerald rounded-full flex items-center justify-center text-4xl mx-auto mb-8 animate-bounce">✓</div>
              <h2 className="text-3xl font-black text-pearl mb-2">Booking Confirmed!</h2>
              <p className="text-mist text-sm font-medium mb-10">Your reservation has been secured. A confirmation email and QR ticket have been sent.</p>
              <button 
                onClick={() => setShowBundler(true)}
                className="w-full bg-emerald hover:bg-emerald-light text-accent-foreground py-4 rounded-xl font-black uppercase tracking-widest transition-all shadow-xl shadow-emerald/20"
              >
                Complete Your Trip
              </button>
            </div>
          )}
        </motion.div>
      </div>
      
      {/* 🚀 AI Trip Bundler Overlay */}
      <AITripBundler 
        isOpen={showBundler}
        onClose={() => { setShowBundler(false); onClose(); }}
        baseItem={item}
      />
    </AnimatePresence>
  );
};

export default CheckoutModal;
