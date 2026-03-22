import { useMemo, useState, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useStore } from "@/store/useStore";
import { formatPrice, calculateDistance } from "@/lib/utils";

const SearchResultsPage = () => {
  const { properties, stays, vehicles, events } = useStore();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const query = (params.get("q") || "").toLowerCase();
  const category = params.get("category") || "all";

  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [sortBy, setSortBy] = useState<"price" | "proximity">("price");

  const requestLocation = useCallback(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(pos => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setSortBy("proximity");
      });
    }
  }, []);

  const results = useMemo(() => {
    const items: { id: string; type: string; title: string; subtitle: string; price: number; currency: string; priceLabel: string; image: string; location: string; link: string; lat: number; lng: number; distance?: number }[] = [];
    
    // Properties
    if (category === "all" || category === "property") {
      properties.forEach(p => {
        if (!query || p.title.toLowerCase().includes(query) || p.location.toLowerCase().includes(query) || p.property_type.toLowerCase().includes(query))
          items.push({ 
            id: p.id, type: "property", title: p.title, 
            subtitle: `${p.bedrooms} bed • ${p.bathrooms} bath • ${p.area_sqft.toLocaleString()} sq.ft`, 
            price: p.price, currency: p.currency, priceLabel: p.listing_type === "rent" ? "/mo" : "", 
            image: p.images[0] || "", location: p.location, link: "/property",
            lat: p.lat, lng: p.lng
          });
      });
    }

    // Stays
    if (category === "all" || category === "stays") {
      stays.forEach(s => {
        if (!query || s.name.toLowerCase().includes(query) || s.location.toLowerCase().includes(query))
          items.push({ 
            id: s.id, type: "stay", title: s.name, 
            subtitle: `★ ${s.stars} • ${s.bedrooms} rooms • ${s.max_guests} Guests`, 
            price: s.price_per_night, currency: s.currency, priceLabel: "/night", 
            image: s.images[0] || "", location: s.location, link: `/stays`,
            lat: s.lat, lng: s.lng
          });
      });
    }

    // Vehicles
    if (category === "all" || category === "vehicles") {
      vehicles.forEach(v => {
        if (!query || `${v.make} ${v.model}`.toLowerCase().includes(query) || v.location.toLowerCase().includes(query) || v.vehicle_type.toLowerCase().includes(query))
          items.push({ 
            id: v.id, type: "vehicle", title: `${v.make} ${v.model}`, 
            subtitle: `${v.year} • ${v.seats} seats • ${v.fuel}`, 
            price: v.price_per_day, currency: v.currency, priceLabel: "/day", 
            image: v.images[0] || "", location: v.location, link: `/vehicles`,
            lat: v.lat, lng: v.lng
          });
      });
    }

    // Events
    if (category === "all" || category === "events") {
      events.forEach(e => {
        if (!query || e.title.toLowerCase().includes(query) || e.venue.toLowerCase().includes(query) || e.category.toLowerCase().includes(query))
          items.push({ 
            id: e.id, type: "event", title: e.title, 
            subtitle: `📅 ${e.date} • ⏰ ${e.time} • 🏛 ${e.venue}`, 
            price: (Object.values(e.prices)[0] as number) || 0, currency: "LKR", priceLabel: "", 
            image: e.image || (e.images && e.images[0]) || "", location: e.venue, link: `/events`,
            lat: e.lat, lng: e.lng
          });
      });
    }

    // Add distances if location available
    if (userLocation) {
      items.forEach(item => {
        item.distance = calculateDistance(userLocation.lat, userLocation.lng, item.lat, item.lng);
      });
    }

    // Sorting
    if (sortBy === "proximity" && userLocation) {
      return items.sort((a, b) => (a.distance || 0) - (b.distance || 0));
    }

    return items;
  }, [properties, stays, vehicles, events, query, category, userLocation, sortBy]);

  const typeColors: Record<string, string> = { 
    property: "bg-emerald/10 text-emerald border-emerald/20", 
    stay: "bg-sapphire/10 text-sapphire border-sapphire/20", 
    vehicle: "bg-ruby/10 text-ruby border-ruby/20", 
    event: "bg-primary/10 text-primary border-primary/20" 
  };

  const categories = [
    { id: "all", label: "All" },
    { id: "property", label: "Properties" },
    { id: "stays", label: "Stays" },
    { id: "vehicles", label: "Vehicles" },
    { id: "events", label: "Events" },
  ];

  return (
    <div className="min-h-screen bg-obsidian">
      {/* Search Header */}
      <div className="bg-gradient-to-br from-obsidian via-zinc-900 to-sapphire/20 py-16 border-b border-white/5">
        <div className="container px-6 mx-auto">
          <h1 className="text-4xl font-black text-pearl mb-6 tracking-tight">Search Results</h1>
          <div className="max-w-2xl bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-2 flex items-center gap-3 shadow-2xl">
            <span className="text-2xl ml-4">🔍</span>
            <input 
              defaultValue={params.get("q") || ""} 
              placeholder="Search properties, stays, vehicles, events…"
              onKeyDown={e => { 
                if (e.key === "Enter") 
                  navigate(`/search?q=${(e.target as HTMLInputElement).value}&category=${category}`); 
              }}
              className="flex-1 border-none outline-none text-base bg-transparent text-pearl placeholder:text-mist/50 h-12" 
            />
            <button 
              onClick={() => {
                const q = (document.querySelector('input') as HTMLInputElement).value;
                navigate(`/search?q=${q}&category=${category}`);
              }}
              className="bg-primary hover:bg-gold-light text-primary-foreground px-6 h-12 rounded-xl font-bold transition-all shadow-lg shadow-primary/20"
            >
              Search
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white/[0.02] backdrop-blur-md border-b border-white/5 py-4 sticky top-16 z-30">
        <div className="container px-6 mx-auto flex items-center justify-between gap-4 flex-wrap">
          <div className="flex gap-2 items-center">
            {categories.map(c => (
              <button 
                key={c.id} 
                onClick={() => navigate(`/search?q=${query}&category=${c.id}`)}
                className={`px-5 py-2 rounded-full text-[11px] font-black uppercase tracking-widest border transition-all ${
                  category === c.id 
                    ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20" 
                    : "bg-white/5 text-mist border-white/10 hover:bg-white/10"
                }`}
              >
                {c.label}
              </button>
            ))}
            
            <div className="w-px h-6 bg-white/10 mx-2" />
            
            <button 
              onClick={requestLocation}
              className={`px-5 py-2 rounded-full text-[11px] font-black uppercase tracking-widest border transition-all flex items-center gap-2 ${
                userLocation 
                  ? "bg-emerald text-white border-emerald shadow-lg shadow-emerald/20" 
                  : "bg-white/5 text-mist border-white/10 hover:bg-white/10"
              }`}
            >
              📍 {userLocation ? "Location On" : "Near Me"}
            </button>
            
            {userLocation && (
              <select 
                value={sortBy} 
                onChange={e => setSortBy(e.target.value as any)}
                className="bg-white/5 border border-white/10 text-mist text-[11px] font-black uppercase tracking-widest rounded-full py-2 px-4 outline-none hover:bg-white/10 transition-all cursor-pointer"
              >
                <option value="price">Sort by Price</option>
                <option value="proximity">Sort by Distance</option>
              </select>
            )}
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest text-mist bg-white/5 px-4 py-2 rounded-full border border-white/5">
            {results.length} result{results.length !== 1 ? "s" : ""} found
          </span>
        </div>
      </div>

      {/* Results Grid */}
      <div className="container px-6 mx-auto py-12">
        {results.length === 0 ? (
          <div className="text-center py-32 rounded-[3rem] bg-white/[0.02] border border-white/5 border-dashed">
            <div className="text-6xl mb-6">🔍</div>
            <h3 className="text-xl font-black text-pearl">No results match your search</h3>
            <p className="mt-2 text-mist text-sm font-medium">Try different keywords or browse our top categories</p>
            <button 
              onClick={() => navigate('/search')}
              className="mt-8 text-primary font-black uppercase tracking-widest text-[11px] hover:text-white transition-colors"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {results.map((item, i) => (
              <motion.div 
                key={item.id} 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ delay: i * 0.05 }}
                onClick={() => navigate(item.link)}
                className="group bg-white/5 rounded-[2.5rem] overflow-hidden border border-white/10 hover:border-primary/50 transition-all cursor-pointer shadow-xl hover:shadow-primary/5 hover:-translate-y-1"
              >
                <div className="aspect-[16/10] bg-zinc-900 relative overflow-hidden">
                  {item.image ? (
                    <img 
                      src={item.image} 
                      alt={item.title} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-80 group-hover:opacity-100" 
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl opacity-30">
                      {item.type === 'stay' ? '🏨' : item.type === 'vehicle' ? '🚗' : item.type === 'event' ? '🎟️' : '🏘️'}
                    </div>
                  )}
                  <span className={`absolute top-4 left-4 inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border backdrop-blur-md ${typeColors[item.type]}`}>
                    {item.type}
                  </span>
                </div>
                <div className="p-8">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">📍</span>
                      <span className="text-[11px] font-black uppercase tracking-widest text-mist group-hover:text-pearl transition-colors">{item.location}</span>
                    </div>
                    {item.distance !== undefined && (
                      <span className="text-[10px] font-black text-primary bg-primary/10 px-2 py-1 rounded-md">{item.distance.toFixed(1)} km away</span>
                    )}
                  </div>
                  <h3 className="text-xl font-black text-pearl group-hover:text-primary transition-colors leading-tight mb-2">{item.title}</h3>
                  <p className="text-sm font-medium text-mist mb-6 line-clamp-2">{item.subtitle}</p>
                  
                  <div className="flex items-center justify-between pt-6 border-t border-white/5">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-black uppercase tracking-widest text-mist mb-1">Starting from</span>
                      <div className="text-2xl font-black text-primary flex items-baseline gap-1">
                        {formatPrice(item.price, item.currency)}
                        <span className="text-xs font-bold text-mist">{item.priceLabel}</span>
                      </div>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-xl group-hover:bg-primary group-hover:text-white transition-all">
                      →
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchResultsPage;
