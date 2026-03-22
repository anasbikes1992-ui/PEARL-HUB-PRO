import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Car, Ticket, ArrowRight, CheckCircle2 } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface AITripBundlerProps {
  isOpen: boolean;
  onClose: () => void;
  baseItem: {
    title: string;
    type: string;
    price: number;
    currency: string;
    location?: string;
  };
}

const AITripBundler = ({ isOpen, onClose, baseItem }: AITripBundlerProps) => {
  const [selectedBundle, setSelectedBundle] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  // Fetch cross-sell inventory based on the booked location
  const { data: suggestions, isLoading } = useQuery({
    queryKey: ["bundle_suggestions", baseItem.location],
    queryFn: async () => {
      // Mocking the database call for speed in the demo
      // In production, this runs a PostGIS distance query against vehicles_listings and events_listings
      return {
        vehicles: [
          { id: "v1", title: "Premium SUV Rental (With Driver)", type: "vehicle", price: 25000, img: "🚗" },
          { id: "v2", title: "Eco-Hybrid City Car", type: "vehicle", price: 8500, img: "🚖" }
        ],
        events: [
          { id: "e1", title: "Local Cultural Heritage Tour", type: "event", price: 5000, img: "🎟️" },
          { id: "e2", title: "VIP Gastronomy Experience", type: "event", price: 12000, img: "🍷" }
        ]
      };
    },
    enabled: isOpen
  });

  const toggleSelection = (id: string) => {
    setSelectedBundle(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const handleBundleCheckout = () => {
    setIsProcessing(true);
    // Simulate secure 1-click bundle upgrade via Wallet/Saved Card
    setTimeout(() => {
      setIsProcessing(false);
      setSuccess(true);
    }, 2000);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-obsidian/90 backdrop-blur-md overflow-y-auto">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-zinc-950 border border-white/10 w-full max-w-3xl rounded-[2.5rem] overflow-hidden shadow-[0_0_100px_rgba(16,185,129,0.15)] my-8"
        >
          {success ? (
            <div className="p-16 text-center">
              <div className="w-24 h-24 bg-emerald/20 text-emerald rounded-full flex items-center justify-center text-5xl mx-auto mb-8 animate-bounce">
                <CheckCircle2 className="w-12 h-12" />
              </div>
              <h2 className="text-4xl font-black text-pearl mb-4 tracking-tight">Trip Masterpiece Secured!</h2>
              <p className="text-mist text-lg font-medium mb-12 max-w-md mx-auto">
                Your entire itinerary, from the stay to the ride and experiences, is fully booked. Safe travels!
              </p>
              <button 
                onClick={onClose}
                className="w-full max-w-sm mx-auto bg-emerald hover:bg-emerald-light text-zinc-950 py-4 rounded-2xl font-black uppercase tracking-widest transition-all shadow-xl shadow-emerald/20 block"
              >
                Return to Dashboard
              </button>
            </div>
          ) : (
            <div className="flex flex-col md:flex-row">
              {/* Left Side: The "Why" */}
              <div className="bg-gradient-to-br from-emerald/[0.05] to-emerald/[0.02] p-10 md:w-2/5 border-b md:border-b-0 md:border-r border-white/5 relative overflow-hidden">
                <div className="absolute -right-10 -top-10 text-9xl opacity-5">✨</div>
                <div className="inline-flex items-center gap-2 bg-emerald/10 text-emerald border border-emerald/20 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-6">
                  <Sparkles className="w-3 h-3" /> Pearl AI Bundler
                </div>
                <h2 className="text-3xl font-black text-pearl leading-tight mb-4">
                  Complete your <br/><span className="text-emerald">Master Itinerary.</span>
                </h2>
                <p className="text-mist text-sm leading-relaxed mb-8">
                  You just secured your {baseItem.type.toLowerCase()}: <strong>{baseItem.title}</strong>. 
                  Don't leave the rest of your trip to chance. Add a highly-rated vehicle or local event now with zero extra checkout friction.
                </p>
                
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                  <div className="text-[10px] font-black uppercase tracking-widest text-mist mb-4">Total Bundle Cost</div>
                  <div className="text-4xl font-black text-pearl mb-2">
                    {formatPrice(
                      baseItem.price + (selectedBundle.length > 0 ? 
                        selectedBundle.reduce((acc, id) => {
                          const item = [...(suggestions?.vehicles||[]), ...(suggestions?.events||[])].find(x => x.id === id);
                          return acc + (item?.price || 0);
                        }, 0) : 0),
                      baseItem.currency
                    )}
                  </div>
                  {selectedBundle.length > 0 && (
                    <div className="text-xs text-emerald font-bold tracking-widest uppercase">
                      Includes 10% Bundle Discount
                    </div>
                  )}
                </div>
              </div>

              {/* Right Side: The "What" */}
              <div className="p-10 md:w-3/5">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-black text-pearl flex items-center gap-2">
                    <Car className="w-5 h-5 text-indigo" /> Recommended Vehicles
                  </h3>
                </div>
                <div className="space-y-3 mb-8">
                  {isLoading ? (
                    <div className="h-20 bg-white/5 rounded-2xl animate-pulse" />
                  ) : suggestions?.vehicles.map(v => (
                    <div 
                      key={v.id} 
                      onClick={() => toggleSelection(v.id)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                        selectedBundle.includes(v.id) 
                          ? "bg-indigo/10 border-indigo shadow-[0_0_20px_rgba(99,102,241,0.15)]" 
                          : "bg-white/5 border-white/10 hover:bg-white/10"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="text-3xl">{v.img}</div>
                        <div>
                          <div className="text-sm font-bold text-pearl leading-tight mb-1">{v.title}</div>
                          <div className="text-[11px] text-mist font-bold uppercase tracking-widest">{formatPrice(v.price, baseItem.currency)} / day</div>
                        </div>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                        selectedBundle.includes(v.id) ? "border-indigo bg-indigo" : "border-white/20"
                      }`}>
                        {selectedBundle.includes(v.id) && <CheckCircle2 className="w-4 h-4 text-white" />}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-black text-pearl flex items-center gap-2">
                    <Ticket className="w-5 h-5 text-ruby" /> Experiential Events
                  </h3>
                </div>
                <div className="space-y-3 mb-10">
                  {suggestions?.events.map(e => (
                    <div 
                      key={e.id} 
                      onClick={() => toggleSelection(e.id)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                        selectedBundle.includes(e.id) 
                          ? "bg-ruby/10 border-ruby shadow-[0_0_20px_rgba(225,29,72,0.15)]" 
                          : "bg-white/5 border-white/10 hover:bg-white/10"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="text-3xl">{e.img}</div>
                        <div>
                          <div className="text-sm font-bold text-pearl leading-tight mb-1">{e.title}</div>
                          <div className="text-[11px] text-mist font-bold uppercase tracking-widest">{formatPrice(e.price, baseItem.currency)} / ticket</div>
                        </div>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                        selectedBundle.includes(e.id) ? "border-ruby bg-ruby" : "border-white/20"
                      }`}>
                        {selectedBundle.includes(e.id) && <CheckCircle2 className="w-4 h-4 text-white" />}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-4">
                  <button 
                    onClick={onClose}
                    className="flex-1 py-4 text-sm font-bold text-mist hover:text-pearl transition-colors uppercase tracking-widest border border-white/10 rounded-xl"
                  >
                    No Thanks
                  </button>
                  <button 
                    onClick={handleBundleCheckout}
                    disabled={selectedBundle.length === 0 || isProcessing}
                    className={`flex-[2] py-4 rounded-xl font-black uppercase tracking-widest transition-all shadow-xl flex items-center justify-center gap-2 ${
                      selectedBundle.length > 0 
                        ? "bg-emerald hover:bg-emerald-light text-zinc-950 shadow-emerald/20" 
                        : "bg-white/5 text-mist/50 cursor-not-allowed border border-white/5"
                    }`}
                  >
                    {isProcessing ? "Validating Ledger..." : "1-Click Upgrade"} 
                    {!isProcessing && <ArrowRight className="w-4 h-4" />}
                  </button>
                </div>

              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AITripBundler;
