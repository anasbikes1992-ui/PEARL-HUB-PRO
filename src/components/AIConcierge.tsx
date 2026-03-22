import { useState } from "react";
import { useStore } from "@/store/useStore";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sparkles, Bot, Plane, Car, Hotel, 
  MapPin, Calendar, ArrowRight, Loader2,
  CheckCircle2, Compass, Waves, Palmtree
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function AIConcierge() {
  const { stays, vehicles, events, properties } = useStore();
  const [query, setQuery] = useState("");
  const [isPlanning, setIsPlanning] = useState(false);
  const [itinerary, setItinerary] = useState<any>(null);

  const generatePlan = () => {
    if (!query) return;
    setIsPlanning(true);
    
    // Simulate AI Processing
    setTimeout(() => {
      const topStay = stays[0];
      const topVehicle = vehicles[0];
      const topEvent = events[0];

      setItinerary({
        title: "Exclusive Colombo & South Coast Escape",
        destination: "Colombo / Galle",
        duration: "3 Days / 2 Nights",
        highlights: [
          { day: 1, title: "Grand Arrival & City Lights", item: topStay?.name || "Luxury Stay", icon: <Hotel size={16} /> },
          { day: 2, title: "Coastal Discovery", item: topVehicle?.model || "Premium Vehicle", icon: <Car size={16} /> },
          { day: 3, title: "Cultural Immersion", item: topEvent?.title || "Signature Event", icon: <Compass size={16} /> }
        ],
        estimatedCost: "Rs. 185,000",
        aiNote: "Based on current weather and local festival surges, this itinerary maximizes your time in the South while avoiding peak traffic and monsoon patterns."
      });
      setIsPlanning(false);
    }, 3000);
  };

  return (
    <div className="bg-zinc-950 border border-white/10 rounded-[3rem] overflow-hidden shadow-2xl relative group">
      {/* AI Glow Effect */}
      <div className="absolute -top-24 -left-24 w-64 h-64 bg-primary/20 rounded-full blur-[100px] pointer-events-none group-hover:bg-primary/30 transition-all duration-1000" />
      
      <div className="p-10 relative z-10">
        <div className="flex items-center justify-between mb-8">
           <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-gold-dark flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20">
                 <Sparkles size={24} className="animate-pulse" />
              </div>
              <div>
                 <h2 className="text-xl font-black text-white uppercase tracking-tight">AI Concierge</h2>
                 <p className="text-[10px] text-primary font-black uppercase tracking-[0.2em]">SLTDA Intelligence Suite</p>
              </div>
           </div>
           <Badge className="bg-white/5 text-mist border-white/10 px-3 py-1 font-black text-[9px] uppercase tracking-widest">v4.2 Robust</Badge>
        </div>

        {!itinerary ? (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-pearl leading-tight">Where should your next <span className="text-primary italic">Signature Experience</span> begin?</h3>
            <div className="relative">
              <input 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. 'Plan a 3-day luxury trip to Galle for a family of 4...'"
                className="w-full bg-white/5 border border-white/10 rounded-[1.5rem] px-6 py-5 text-sm text-pearl placeholder:text-mist/30 outline-none focus:border-primary/50 transition-all"
              />
              <div className="absolute right-3 top-3">
                 <Button 
                   onClick={generatePlan} 
                   disabled={isPlanning || !query}
                   className="h-10 rounded-xl bg-primary hover:bg-gold-light text-primary-foreground font-black uppercase text-[10px] tracking-widest px-6"
                 >
                   {isPlanning ? <Loader2 size={16} className="animate-spin" /> : "Plan My Trip"}
                 </Button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
               {["Beach Getaway", "Cultural Tour", "Honeymoon", "Adventure"].map(tag => (
                 <button key={tag} onClick={() => setQuery(`Plan a ${tag.toLowerCase()}...`)} className="px-4 py-2 rounded-full bg-white/5 border border-white/5 text-[10px] font-black uppercase tracking-widest text-mist/60 hover:text-primary hover:border-primary/30 transition-all">
                    {tag}
                 </button>
               ))}
            </div>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            <div>
               <h3 className="text-2xl font-black text-primary leading-none mb-2">{itinerary.title}</h3>
               <div className="flex items-center gap-4 text-xs font-black uppercase tracking-widest text-mist">
                  <span className="flex items-center gap-1.5"><MapPin size={14} className="text-primary" /> {itinerary.destination}</span>
                  <span className="flex items-center gap-1.5"><Calendar size={14} className="text-primary" /> {itinerary.duration}</span>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
               {itinerary.highlights.map((h: any) => (
                 <div key={h.day} className="p-6 bg-white/5 border border-white/5 rounded-3xl group/card hover:border-primary/30 transition-all">
                    <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-3">Day {h.day}</p>
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-4 group-hover/card:scale-110 transition-transform">
                       {h.icon}
                    </div>
                    <h4 className="text-sm font-bold text-pearl mb-1">{h.title}</h4>
                    <p className="text-[11px] text-mist/60 font-medium">{h.item}</p>
                 </div>
               ))}
            </div>

            <div className="p-6 bg-primary/5 border border-primary/20 rounded-3xl relative overflow-hidden">
               <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Sparkles size={60} className="text-primary" />
               </div>
               <p className="text-xs italic text-pearl leading-relaxed relative z-10">"{itinerary.aiNote}"</p>
            </div>

            <div className="flex items-center justify-between pt-6 border-t border-white/5">
               <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-mist/40 mb-1 text-left">Estimated Package</p>
                  <p className="text-2xl font-black text-white">{itinerary.estimatedCost}</p>
               </div>
               <div className="flex gap-4">
                  <Button variant="ghost" className="rounded-2xl border border-white/10 text-mist font-black uppercase text-[10px] tracking-widest" onClick={() => setItinerary(null)}>Reset</Button>
                  <Button className="h-12 px-8 rounded-2xl bg-primary hover:bg-gold-light text-primary-foreground font-black uppercase text-[10px] tracking-widest shadow-xl shadow-primary/20">Book Fully Managed Trip</Button>
               </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
