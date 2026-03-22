import { useState } from 'react';
import { useStore } from '@/store/useStore';
import { Shield, ShieldAlert, ShieldCheck, UploadCloud, Smartphone, KeyRound, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function ProviderSecurity() {
  const { currentUser, updateUserKYC, toggleUserMFA, addNotification } = useStore();
  const [mfaSetupOpen, setMfaSetupOpen] = useState(false);
  const [pin, setPin] = useState('');
  
  if (!currentUser) return null;

  const kycStatus = currentUser.kyc_status || 'unverified';
  const mfaEnabled = currentUser.mfa_enabled || false;

  const handleKYCSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserKYC(currentUser.id, 'pending');
    addNotification('KYC Documents Submitted', 'Your documents are under review. Expected timeframe: 24-48 hours.');
  };

  const verifyMfa = () => {
    if (pin.length === 6) {
      toggleUserMFA(currentUser.id, true);
      setMfaSetupOpen(false);
      setPin('');
      addNotification('MFA Enabled', 'Your account is now protected by Multi-Factor Authentication.');
    } else {
      addNotification('Error', 'Invalid PIN code.');
    }
  };

  const disableMfa = () => {
    toggleUserMFA(currentUser.id, false);
    addNotification('MFA Disabled', 'Multi-Factor Authentication has been removed. Your account is less secure.');
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-zinc-900 to-zinc-950 border border-white/10 rounded-[3rem] p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <div className={`w-20 h-20 rounded-[2rem] flex items-center justify-center border shadow-xl ${
            kycStatus === 'verified' 
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500 shadow-emerald-500/10' 
              : kycStatus === 'pending'
              ? 'bg-amber-500/10 border-amber-500/20 text-amber-500 shadow-amber-500/10'
              : 'bg-ruby/10 border-ruby/20 text-ruby shadow-ruby/10'
          }`}>
            {kycStatus === 'verified' ? <ShieldCheck size={36} /> : <ShieldAlert size={36} />}
          </div>
          <div>
            <h3 className="text-2xl font-black text-white uppercase tracking-tight">Security & KYC Vault</h3>
            <p className="text-sm text-mist/60 font-medium max-w-md mt-1">
              Enterprise compliance mandates rigorous identity verification to prevent fraud and maintain the luxury standard of Pearl Hub.
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2 min-w-[200px]">
           <div className="p-4 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text-mist">KYC Status</span>
              <Badge className={`bg-transparent border uppercase text-[9px] font-black tracking-widest ${
                kycStatus === 'verified' ? 'text-emerald-500 border-emerald-500' :
                kycStatus === 'pending' ? 'text-amber-500 border-amber-500 animate-pulse' :
                'text-ruby border-ruby'
              }`}>
                {kycStatus}
              </Badge>
           </div>
           <div className="p-4 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text-mist">2FA / MFA</span>
              <Badge className={`bg-transparent border uppercase text-[9px] font-black tracking-widest ${
                mfaEnabled ? 'text-emerald-500 border-emerald-500' : 'text-ruby border-ruby'
              }`}>
                {mfaEnabled ? 'Active' : 'Disabled'}
              </Badge>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* KYC Pipeline */}
        <div className="bg-zinc-950 border border-white/10 rounded-[2.5rem] p-8 shadow-2xl">
          <h4 className="text-[11px] font-black text-primary uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
            <Shield size={14} /> Identity Verification
          </h4>
          
          {kycStatus === 'unverified' && (
            <form onSubmit={handleKYCSubmit} className="space-y-6">
              <div className="p-5 bg-white/5 rounded-2xl border border-white/5 hover:border-primary/30 transition-all cursor-pointer group">
                <div className="flex items-center gap-4 mb-2">
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                    <UploadCloud size={18} />
                  </div>
                  <div>
                    <h5 className="font-bold text-white text-sm">Upload Government ID</h5>
                    <p className="text-[10px] text-mist">Passport or National Identity Card (PDF, JPG)</p>
                  </div>
                </div>
              </div>

              <div className="p-5 bg-white/5 rounded-2xl border border-white/5 hover:border-primary/30 transition-all cursor-pointer group">
                <div className="flex items-center gap-4 mb-2">
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                    <UploadCloud size={18} />
                  </div>
                  <div>
                    <h5 className="font-bold text-white text-sm">Business Registration (If applicable)</h5>
                    <p className="text-[10px] text-mist">BR Copy for registered enterprises</p>
                  </div>
                </div>
              </div>

              <div className="bg-ruby/10 border border-ruby/20 p-4 rounded-xl flex items-start gap-3">
                <ShieldAlert className="text-ruby shrink-0 mt-0.5" size={16} />
                <p className="text-[10px] text-ruby font-medium">Until KYC is verified, your listings will remain completely hidden from the public marketplace and you cannot accept payments.</p>
              </div>

              <Button type="submit" className="w-full h-14 bg-primary hover:bg-gold-light text-primary-foreground rounded-2xl font-black uppercase tracking-widest text-[11px] shadow-xl shadow-primary/20">
                Submit Documents for Review
              </Button>
            </form>
          )}

          {kycStatus === 'pending' && (
            <div className="py-12 flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center mb-4 animate-pulse">
                <ShieldAlert size={32} />
              </div>
              <h5 className="text-xl font-black text-white mb-2">Verification in Progress</h5>
              <p className="text-sm text-mist/60 max-w-[250px]">
                Our compliance team is reviewing your documents. This process usually takes 24-48 hours.
              </p>
            </div>
          )}

          {kycStatus === 'verified' && (
            <div className="py-12 flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-4">
                <CheckCircle2 size={32} />
              </div>
              <h5 className="text-xl font-black text-white mb-2">Identity verified</h5>
              <p className="text-sm text-mist/60 max-w-[250px]">
                You have full access to the Pearl Hub marketplace. Your listings are live and payment gateways are unlocked.
              </p>
            </div>
          )}
        </div>

        {/* Multi-Factor Authentication */}
        <div className="bg-zinc-950 border border-white/10 rounded-[2.5rem] p-8 shadow-2xl flex flex-col">
          <h4 className="text-[11px] font-black text-sapphire uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
            <KeyRound size={14} /> Multi-Factor Authentication
          </h4>
          
          <div className="flex-1 flex flex-col justify-center">
            {mfaEnabled ? (
              <div className="text-center space-y-6">
                <div className="w-20 h-20 mx-auto rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center border border-emerald-500/20">
                  <Smartphone size={32} />
                </div>
                <div>
                  <h5 className="text-lg font-black text-white mb-2">MFA is Active</h5>
                  <p className="text-xs text-mist/60">Your account is heavily protected against unauthorized access.</p>
                </div>
                <Button onClick={disableMfa} variant="outline" className="h-12 border-ruby/20 text-ruby hover:bg-ruby/10 hover:text-ruby rounded-xl font-black uppercase text-[10px] tracking-widest w-full max-w-[200px] mx-auto">
                  Disable MFA
                </Button>
              </div>
            ) : mfaSetupOpen ? (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="bg-white p-4 w-40 h-40 mx-auto rounded-xl flex items-center justify-center">
                  {/* Mock QR Code Pattern */}
                  <div className="w-full h-full bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIiBmaWxsPSIjMDAwIj48cGF0aCBkPSJNMCAwaDQwdjQwSDB6TTIwIDIwaDIwdjIwaC0yMHonIGZpbGwtcnVsZT0iZXZlbm9kZCIvPjwvc3ZnPg==')] bg-contain opacity-80" />
                </div>
                <div className="text-center">
                  <p className="text-xs text-mist font-bold mb-4">Scan this QR code with Google Authenticator or Authy, then enter the 6-digit PIN below.</p>
                  <input 
                    type="text" 
                    maxLength={6}
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="• • • • • •" 
                    className="w-full max-w-[200px] mx-auto bg-obsidian border border-white/10 rounded-xl px-4 py-3 text-center text-2xl tracking-[0.5em] text-white font-black focus:ring-2 focus:ring-primary/40 focus:outline-none placeholder:text-mist/20"
                  />
                </div>
                <div className="flex gap-2 justify-center">
                  <Button onClick={() => setMfaSetupOpen(false)} variant="ghost" className="h-12 w-28 rounded-xl font-black uppercase text-[10px] tracking-widest text-mist">Cancel</Button>
                  <Button onClick={verifyMfa} className="h-12 w-28 bg-sapphire hover:bg-sapphire-light text-white rounded-xl font-black uppercase text-[10px] tracking-widest">Verify</Button>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-6">
                <div className="w-20 h-20 mx-auto rounded-full bg-white/5 text-mist flex items-center justify-center border border-white/10">
                  <Smartphone size={32} />
                </div>
                <div>
                  <h5 className="text-lg font-black text-white mb-2">Secure Your Account</h5>
                  <p className="text-xs text-mist/60 max-w-[280px] mx-auto">Add an extra layer of security. We'll ask for a code from your authenticator app when you sign in.</p>
                </div>
                <Button onClick={() => setMfaSetupOpen(true)} className="h-12 bg-white text-black hover:bg-mist rounded-xl font-black uppercase text-[10px] tracking-widest w-full max-w-[200px] mx-auto shadow-xl shadow-white/10">
                  Setup Authenticator
                </Button>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
