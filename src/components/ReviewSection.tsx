import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useStore } from "@/store/useStore";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { Star, MessageSquare, Loader2, User, Clock, CheckCircle, Shield } from "lucide-react";

interface ReviewSectionProps {
  listingId: string;
  listingType: "stay" | "vehicle" | "event";
}

interface Review {
  id: string;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
  user_id: string;
}

const ReviewSection = ({ listingId, listingType }: ReviewSectionProps) => {
  const { currentUser, showToast } = useStore();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [hoverRating, setHoverRating] = useState(0);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from("reviews")
        .select("*")
        .eq("listing_id", listingId)
        .eq("listing_type", listingType)
        .order("created_at", { ascending: false });
      setReviews((data as Review[]) || []);
      setLoading(false);
    };
    fetch();
  }, [listingId, listingType]);

  const handleSubmit = async () => {
    if (!currentUser) { 
      showToast("Authentication session required.", "error"); 
      return; 
    }
    if (!comment.trim()) {
       showToast("Narrative feedback required.", "warning");
       return;
    }
    setSubmitting(true);
    const { error } = await supabase.from("reviews").insert({
      listing_id: listingId,
      listing_type: listingType,
      user_id: currentUser.id,
      user_name: currentUser.name || "Anonymous member",
      rating,
      comment: comment.trim(),
    });
    
    if (error) { 
      showToast("Synch failure. Service disruption.", "error"); 
      console.error(error);
    } else {
      showToast("Review archived in registry.", "success");
      setComment("");
      setRating(5);
      const { data } = await supabase
        .from("reviews")
        .select("*")
        .eq("listing_id", listingId)
        .eq("listing_type", listingType)
        .order("created_at", { ascending: false });
      setReviews((data as Review[]) || []);
    }
    setSubmitting(false);
  };

  const avg = reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;
  const starCounts = [5, 4, 3, 2, 1].map(s => ({ star: s, count: reviews.filter(r => r.rating === s).length }));

  return (
    <div className="mt-20 border-t border-white/5 pt-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-16">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary/20 rounded-xl border border-primary/20 text-primary">
              <MessageSquare size={20} />
            </div>
            <Badge className="bg-primary/10 text-primary border-primary/20 text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1 font-bold">
              Market Intelligence
            </Badge>
          </div>
          <h4 className="text-4xl font-black text-white tracking-tighter">Experience <span className="opacity-40 italic font-medium">Analytics</span></h4>
        </div>

        <div className="flex items-center gap-12 bg-white/[0.03] border border-white/5 rounded-[2.5rem] px-12 py-8 backdrop-blur-3xl shadow-2xl">
           <div className="text-center">
             <div className="text-5xl font-black text-primary tracking-tighter italic">{avg.toFixed(1)}</div>
             <p className="text-[9px] font-black uppercase tracking-widest text-mist/40 mt-1">Average Yield</p>
           </div>
           <div className="w-px h-12 bg-white/10" />
           <div className="space-y-1">
             <div className="flex gap-1">
                {[1,2,3,4,5].map(s => (
                  <Star key={s} size={14} className={s <= Math.round(avg) ? "fill-primary text-primary" : "text-white/5"} />
                ))}
             </div>
             <p className="text-[9px] font-black uppercase tracking-widest text-mist/60">{reviews.length} Validated Samples</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-20">
        {/* Statistics Breakdown */}
        <div className="lg:col-span-2 space-y-6 bg-white/[0.02] border border-white/5 rounded-[3rem] p-12">
          {starCounts.map(({ star, count }) => (
            <div key={star} className="flex items-center gap-8 group">
              <div className="flex items-center gap-1 w-8">
                <span className="text-[11px] font-black text-pearl">{star}</span>
                <Star size={10} className="fill-primary/40 text-primary/40" />
              </div>
              <div className="flex-1 h-3 bg-white/5 rounded-full overflow-hidden relative border border-white/5 shadow-inner">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: reviews.length ? `${(count / reviews.length) * 100}%` : "0%" }}
                  className="h-full bg-gradient-to-r from-primary to-gold-dark rounded-full shadow-lg shadow-primary/20" 
                />
              </div>
              <div className="w-20 text-right">
                <span className="text-[10px] font-black text-mist uppercase tracking-widest opacity-60 group-hover:opacity-100 transition-opacity">
                  {count} Units
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Narrative Form */}
        <div className="bg-zinc-900 border border-white/10 rounded-[3rem] p-10 flex flex-col justify-between shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity rotate-12"><MessageSquare size={120} /></div>
          <div className="relative z-10">
            <h5 className="text-xl font-black text-pearl uppercase tracking-tight mb-2">
              {currentUser ? "Submit Intelligence" : "Clearence Required"}
            </h5>
            <p className="text-mist text-xs font-medium opacity-60 mb-8">Contributing to the registry data enhances ecosystem integrity.</p>
            
            <div className="flex gap-2 p-2 bg-white/5 rounded-2xl border border-white/10 mb-8 w-fit mx-auto">
              {[1,2,3,4,5].map(s => (
                <button 
                  key={s} 
                  onMouseEnter={() => setHoverRating(s)} 
                  onMouseLeave={() => setHoverRating(0)} 
                  onClick={() => setRating(s)}
                  disabled={!currentUser}
                  className={`w-10 h-10 rounded-xl transition-all flex items-center justify-center ${
                    s <= (hoverRating || rating) ? "bg-primary/20 text-primary scale-110 shadow-lg shadow-primary/10" : "text-white/10 hover:text-white/30"
                  }`}
                >
                  <Star size={18} fill={s <= (hoverRating || rating) ? "currentColor" : "none"} />
                </button>
              ))}
            </div>

            <textarea 
              value={comment} 
              onChange={e => setComment(e.target.value)} 
              rows={4} 
              placeholder="Detailed synthesis of your experience..."
              className="w-full bg-white/5 border border-white/10 rounded-3xl p-6 text-sm font-medium focus:border-primary/50 outline-none transition-all resize-none mb-6 placeholder:text-mist/20" 
              disabled={!currentUser} 
            />
          </div>

          <div className="relative z-10 flex flex-col gap-4">
             <div className="flex items-center gap-3 px-4">
               <div className={`w-2 h-2 rounded-full ${currentUser ? "bg-emerald shadow-lg shadow-emerald/40 animate-pulse" : "bg-ruby"}`} />
               <span className="text-[9px] font-black uppercase tracking-widest text-mist/60 overflow-hidden truncate">
                 {currentUser ? `Agent: ${currentUser.name}` : "Session Offline"}
               </span>
             </div>
             <Button 
               onClick={handleSubmit} 
               disabled={!currentUser || submitting}
               className="w-full h-16 rounded-2xl bg-primary hover:bg-gold-light text-primary-foreground font-black uppercase tracking-widest text-[11px] shadow-2xl shadow-primary/20 transition-all active:scale-95 group"
             >
               {submitting ? (
                 <>
                   <Loader2 className="animate-spin mr-3" size={18} />
                   Transmitting...
                 </>
               ) : (
                 <>Archive Narrative Feed</>
               )}
             </Button>
          </div>
        </div>
      </div>

      {/* Narrative Feed */}
      <div className="space-y-12">
        <div className="flex items-center gap-4 px-4">
           <div className="w-1.5 h-4 bg-primary rounded-full" />
           <h6 className="text-[11px] font-black uppercase tracking-[0.2em] text-mist/60">Live Intelligence Stream</h6>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <Loader2 className="animate-spin text-primary/40" size={32} />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-mist/20 italic">Decrypting Feed</span>
          </div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-32 bg-white/[0.01] border border-dashed border-white/5 rounded-[3.5rem] flex flex-col items-center gap-6">
            <div className="w-20 h-20 rounded-[2rem] bg-white/5 flex items-center justify-center text-mist/10"><Shield size={40} /></div>
            <p className="text-mist text-xs font-black uppercase tracking-widest opacity-30">Zero narrative entries detected in localized registry.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <AnimatePresence>
              {reviews.map((r, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1, duration: 0.6 }}
                  key={r.id} 
                  className="bg-zinc-900 border border-white/5 rounded-[3rem] p-10 hover:border-primary/20 transition-all flex flex-col justify-between group shadow-xl"
                >
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                       <div className="flex gap-1">
                          {[1,2,3,4,5].map(s => (
                            <Star key={s} size={12} className={s <= r.rating ? "fill-primary text-primary" : "text-white/5"} />
                          ))}
                       </div>
                       <div className="p-2.5 bg-white/5 rounded-xl text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                         <CheckCircle size={14} />
                       </div>
                    </div>
                    <p className="text-mist text-sm font-medium leading-relaxed italic opacity-80 decoration-primary/20 decoration-clone">
                       "{r.comment}"
                    </p>
                  </div>

                  <div className="mt-10 pt-8 border-t border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/30 to-zinc-800 flex items-center justify-center text-sm shadow-lg border border-primary/20">
                        <User size={18} className="text-primary" />
                      </div>
                      <div>
                        <div className="text-[11px] font-black text-pearl uppercase tracking-tight">{r.user_name}</div>
                        <div className="text-[8px] font-black text-mist uppercase tracking-widest opacity-40">Verified Agent</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-mist/30">
                      <Clock size={10} />
                      <span className="text-[8px] font-black uppercase tracking-widest">
                        {new Date(r.created_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewSection;
