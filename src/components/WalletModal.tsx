import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useStore } from "@/store/useStore";

interface WalletModalProps {
  open: boolean;
  onClose: () => void;
  type: "deposit" | "withdrawal";
  onSuccess: (amount: number, description: string) => void;
}

const WalletModal = ({ open, onClose, type, onSuccess }: WalletModalProps) => {
  const { showToast } = useStore();
  const [step, setStep] = useState<"details" | "processing" | "success">("details");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = () => {
    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) {
      showToast("Please enter a valid amount", "error");
      return;
    }

    if (type === "withdrawal" && numAmount > 100000) {
      showToast("Maximum withdrawal amount is Rs. 100,000", "error");
      return;
    }

    if (type === "deposit" && numAmount < 1000) {
      showToast("Minimum deposit amount is Rs. 1,000", "error");
      return;
    }

    setStep("processing");
    setTimeout(() => {
      setStep("success");
    }, 2000);
  };

  const handleDone = () => {
    setStep("details");
    onSuccess(parseFloat(amount), description || `${type === "deposit" ? "Deposit" : "Withdrawal"} via LankaPay`);
    onClose();
  };

  const reset = () => {
    setAmount("");
    setDescription("");
    setStep("details");
  };

  if (!open) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-obsidian/80 z-[1200] flex items-center justify-center p-5" onClick={onClose}>
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
          className="bg-card rounded-2xl max-w-[480px] w-full overflow-hidden" onClick={e => e.stopPropagation()}>

          {/* Header */}
          <div className="bg-gradient-to-r from-emerald to-emerald-light px-6 py-5 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center text-xl">
                {type === "deposit" ? "💰" : "💸"}
              </div>
              <div>
                <h3 className="text-pearl font-bold text-lg">
                  {type === "deposit" ? "Add Funds" : "Withdraw Funds"}
                </h3>
                <p className="text-pearl/70 text-xs">Secure wallet transaction</p>
              </div>
            </div>
            <button onClick={() => { reset(); onClose(); }} className="bg-white/15 border-none text-pearl w-8 h-8 rounded-full cursor-pointer text-sm">✕</button>
          </div>

          <div className="p-6">
            {step === "details" && (
              <>
                <div className="mb-5">
                  <label className="block text-sm font-semibold mb-2">
                    Amount (Rs.) *
                  </label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder={type === "deposit" ? "1000" : "5000"}
                    min={type === "deposit" ? "1000" : "1000"}
                    max={type === "withdrawal" ? "100000" : undefined}
                    className="w-full rounded-md border border-input px-3 py-3 text-lg font-mono"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    {type === "deposit"
                      ? "Minimum: Rs. 1,000 | Instant processing"
                      : "Maximum: Rs. 100,000 | 1-2 business days"
                    }
                  </p>
                </div>

                <div className="mb-5">
                  <label className="block text-sm font-semibold mb-2">
                    Description (Optional)
                  </label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={type === "deposit" ? "Bank transfer deposit" : "Business expenses"}
                    className="w-full rounded-md border border-input px-3 py-2"
                  />
                </div>

                {type === "withdrawal" && (
                  <div className="bg-amber/10 border border-amber/20 rounded-lg p-4 mb-5">
                    <div className="flex items-start gap-3">
                      <span className="text-amber text-lg">⚠️</span>
                      <div>
                        <div className="text-sm font-semibold text-amber mb-1">Withdrawal Notice</div>
                        <div className="text-xs text-muted-foreground">
                          Funds will be transferred to your registered bank account. Processing takes 1-2 business days.
                          A Rs. 250 processing fee applies to withdrawals under Rs. 10,000.
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="text-[11px] text-muted-foreground mb-4 flex items-center gap-1.5">
                  🔒 Secured by LankaPay — SSL encrypted. Bank-level security.
                </div>

                <button
                  onClick={handleSubmit}
                  disabled={!amount || parseFloat(amount) <= 0}
                  className="w-full bg-emerald hover:bg-emerald-light text-accent-foreground py-3 rounded-lg font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {type === "deposit" ? "💰 Add Funds" : "💸 Withdraw Funds"}
                </button>
              </>
            )}

            {step === "processing" && (
              <div className="text-center py-10">
                <div className="text-5xl mb-4 animate-spin-slow">⏳</div>
                <h3 className="text-lg font-bold mb-2">
                  {type === "deposit" ? "Processing Deposit..." : "Processing Withdrawal..."}
                </h3>
                <p className="text-sm text-muted-foreground">
                  Please wait while we process your {type} request.
                </p>
              </div>
            )}

            {step === "success" && (
              <div className="text-center py-8">
                <div className="text-5xl mb-4">✅</div>
                <h3 className="text-lg font-bold mb-2 text-emerald">
                  {type === "deposit" ? "Funds Added!" : "Withdrawal Requested!"}
                </h3>
                <p className="text-sm text-muted-foreground mb-2">
                  Amount: Rs. {parseFloat(amount).toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground mb-6">
                  {type === "deposit"
                    ? "Funds are now available in your wallet."
                    : "Your withdrawal request has been submitted for processing."
                  }
                </p>
                <button onClick={handleDone}
                  className="w-full bg-emerald hover:bg-emerald-light text-accent-foreground py-3 rounded-lg font-bold transition-all">
                  Done
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default WalletModal;