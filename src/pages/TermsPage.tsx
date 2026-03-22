import { useState } from "react";
import { useStore } from "@/store/useStore";
import { Badge } from "@/components/ui/badge";

const TermsPage = () => {
  const { currentUser } = useStore();
  const [activeSection, setActiveSection] = useState("general");

  const sections = [
    { id: "general", label: "General Terms", icon: "📄" },
    { id: "property", label: "Property Terms", icon: "🏠" },
    { id: "wanted", label: "Wanted Listings", icon: "🔍" },
    { id: "stays", label: "Stays Terms", icon: "🏨" },
    { id: "vehicles", label: "Vehicle Rental", icon: "🚗" },
    { id: "events", label: "Events & Tickets", icon: "🎭" },
    { id: "social", label: "Social & SME", icon: "🌐" },
    { id: "payments", label: "Payments & LankaPay", icon: "💳" },
    { id: "privacy", label: "Privacy Policy", icon: "🔒" },
  ];

  return (
    <div className="min-h-screen bg-obsidian text-pearl font-sans selection:bg-primary/30">
      <div className="bg-gradient-to-br from-obsidian via-zinc-900 to-primary/10 py-24 border-b border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -mr-48 -mt-48" />
        <div className="container px-6 mx-auto relative z-10 text-center">
          <Badge className="bg-primary/20 text-primary border-primary/30 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-6">
            Legal Framework
          </Badge>
          <h1 className="text-6xl font-black tracking-tight leading-none bg-gradient-to-r from-pearl via-pearl to-mist bg-clip-text text-transparent mb-4">
            Platform <span className="text-primary italic">Governance</span>
          </h1>
          <p className="text-mist text-lg font-medium max-w-2xl mx-auto opacity-70">
            Comprehensive legal terms, compliance protocols, and privacy standards for the Pearl Hub ecosystem.
          </p>
        </div>
      </div>

      <div className="container px-6 mx-auto py-24 pb-48">
        <div className="flex flex-col lg:flex-row gap-16">
          <div className="lg:w-80 shrink-0">
            <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-4 sticky top-24 shadow-2xl overflow-hidden">
              <nav className="space-y-2">
                {sections.map(s => (
                  <button
                    key={s.id}
                    onClick={() => setActiveSection(s.id)}
                    className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all ${
                      activeSection === s.id 
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-[1.02]" 
                        : "text-mist hover:text-pearl hover:bg-white/5"
                    }`}
                  >
                    <span className={`text-xl transition-transform ${activeSection === s.id ? "scale-110" : "grayscale opacity-50"}`}>
                      {s.icon}
                    </span>
                    {s.label}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          <div className="flex-1">
            <div className="bg-white/5 border border-white/10 rounded-[3rem] p-12 lg:p-16 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-5 text-9xl pointer-events-none">
                {sections.find(s => s.id === activeSection)?.icon}
              </div>
              
              <div className="prose prose-invert max-w-none prose-headings:font-black prose-headings:uppercase prose-headings:tracking-widest prose-p:text-mist prose-p:leading-relaxed prose-li:text-mist">
                {activeSection === "general" && (
                  <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h2 className="text-3xl mb-10 border-b border-white/5 pb-6">General Terms of Service</h2>
                    <p className="text-xs font-black uppercase tracking-widest text-primary mb-8">Revision: March 2026.4</p>
                    <div className="space-y-10">
                      <section>
                        <h4 className="text-pearl">1. Ecosystem Acceptance</h4>
                        <p>Accessing Pearl Hub constitutes formal acceptance of this governance framework. Users must adhere to the high-integrity trading standards defined within.</p>
                      </section>
                      <section>
                        <h4 className="text-pearl">2. Jurisdictional Eligibility</h4>
                        <p>Services are restricted to entities legally capable of contract entry under the Democratic Socialist Republic of Sri Lanka statutes.</p>
                      </section>
                      <section>
                        <h4 className="text-pearl">3. Verification Duty</h4>
                        <p>Sellers are mandated to complete multi-factor verification, including National Identity Card (NIC) biometric submission where applicable.</p>
                      </section>
                    </div>
                  </div>
                )}

                {activeSection === "property" && (
                  <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h2 className="text-3xl mb-10 border-b border-white/5 pb-6">Property Marketplace Protocols</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mt-12">
                      <div className="bg-white/[0.03] p-8 rounded-3xl border border-white/5">
                        <h4 className="text-primary mb-6">Owner-Direct Listing</h4>
                        <ul className="space-y-4 list-none p-0">
                          <li className="flex gap-3"><span>💎</span> Rs. 1,000 flat listing fee</li>
                          <li className="flex gap-3"><span>💎</span> 2.0% settlement commission</li>
                          <li className="flex gap-3"><span>💎</span> Deed & NIC authentication required</li>
                          <li className="flex gap-3"><span>💎</span> Promo code generation mandatory</li>
                        </ul>
                      </div>
                      <div className="bg-white/[0.03] p-8 rounded-3xl border border-white/5">
                        <h4 className="text-gold-dark mb-6">Broker Membership</h4>
                        <ul className="space-y-4 list-none p-0">
                          <li className="flex gap-3"><span>🏢</span> Rs. 23,000 monthly subscription</li>
                          <li className="flex gap-3"><span>🏢</span> 65 active listing capacity</li>
                          <li className="flex gap-3"><span>🏢</span> Zero settlement commission</li>
                          <li className="flex gap-3"><span>🏢</span> Owner consent verification required</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {activeSection === "wanted" && (
                  <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h2 className="text-3xl mb-10 border-b border-white/5 pb-6">Wanted Asset Listings</h2>
                    <div className="space-y-8">
                       <p>High-intent buyers may broadcast acquisition requirements via the Wanted Ads system.</p>
                       <div className="bg-primary/5 p-8 rounded-3xl border border-primary/20">
                          <h4 className="text-pearl mb-4">Ad Parameters</h4>
                          <p>Rs. 8,500 flat fee per broadcast. Visibility is guaranteed for 30 cycles (days). Content is monitored for market fairness and anti-spam compliance.</p>
                       </div>
                    </div>
                  </div>
                )}

                {activeSection === "vehicles" && (
                  <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h2 className="text-3xl mb-10 border-b border-white/5 pb-6">Vehicle Fleet & Rental</h2>
                    <div className="space-y-8">
                       <h4 className="text-pearl italic">Renter Obligations</h4>
                       <p>Authorized license holders only. standard 100km/cycle metric applies. Security deposits are escrowed during active rental periods.</p>
                       <h4 className="text-pearl italic">Provider Registry</h4>
                       <p>Rs. 6,500 monthly registry fee per asset. Mandatory 8.5% platform throughput commission. Assets must meet Grade-A safety certification.</p>
                    </div>
                  </div>
                )}

                {activeSection === "stays" && (
                  <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h2 className="text-3xl mb-10 border-b border-white/5 pb-6">Accommodation Governance</h2>
                    <p>8.5% flat commission architecture. Providers must maintain Sri Lanka Tourism Board (SLTB) equivalent standards. Real-time availability synchronization is mandatory.</p>
                  </div>
                )}

                {activeSection === "events" && (
                  <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h2 className="text-3xl mb-10 border-b border-white/5 pb-6">Event Ticketing Sovereignty</h2>
                    <p>8.5% transactional fee per unit. Tickets utilize tamper-proof QR-chain technology. Intellectual property rights remain with the event organizer.</p>
                  </div>
                )}

                {activeSection === "social" && (
                  <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h2 className="text-3xl mb-10 border-b border-white/5 pb-6">Social Hub & SME Directory</h2>
                    <p>Promoting local enterprise via a verified directory. Tiers range from Rs. 1,500 (Basic) to Rs. 5,000 (Premium Elite). Zero-tolerance policy for misleading business descriptors.</p>
                  </div>
                )}

                {activeSection === "payments" && (
                  <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h2 className="text-3xl mb-10 border-b border-white/5 pb-6">Financial Settlement (LankaPay)</h2>
                    <p>All fiscal movement is routed via LankaPay infrastructure. Transactional overhead and processing fees are assigned to the initiator/payer. Security is guaranteed via AES-256 end-to-end encryption.</p>
                  </div>
                )}

                {activeSection === "privacy" && (
                  <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h2 className="text-3xl mb-10 border-b border-white/5 pb-6">Data Privacy Architecture</h2>
                    <p>PII (Personally Identifiable Information) encryption. Data residency compliance with Sri Lankan digital statutes. Zero-sale policy regarding user behavioral metrics.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermsPage;
