import { create } from 'zustand';
import { 
  Property, Stay, Vehicle, PearlEvent, SocialPost, SMEBusiness, SMEProduct,
  UserProfile, UserRole, Transaction, WalletTransaction,
  RecentlyViewed, CompareItem, Notification, ListingStatus
} from '../types';

interface AppStore {
  // Data
  properties: Property[];
  stays: Stay[];
  vehicles: Vehicle[];
  events: PearlEvent[];
  socialPosts: SocialPost[];
  smeBusinesses: SMEBusiness[];
  users: Record<string, UserProfile>;
  transactions: Transaction[];
  wallet_transactions: WalletTransaction[];

  // Auth / User
  currentUser: UserProfile | null;
  setCurrentUser: (user: UserProfile | null) => void;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  updateUserBadges: (userId: string, badges: string[]) => void;
  updateUserKYC: (userId: string, kyc_status: 'unverified' | 'pending' | 'verified' | 'rejected') => void;
  toggleUserMFA: (userId: string, enabled: boolean) => void;
  logout: () => void;

  showToast: (message: string, type?: "success" | "error" | "warning" | "info") => void;
  toast: { message: string; type: string; id: number } | null;
  clearToast: () => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  notifications: Notification[];
  addNotification: (title: string, message: string) => void;
  markNotificationRead: (id: number) => void;
  recentlyViewed: RecentlyViewed[];
  addRecentlyViewed: (item: Omit<RecentlyViewed, "viewedAt">) => void;
  compareItems: CompareItem[];
  addToCompare: (item: CompareItem) => void;
  removeFromCompare: (id: string) => void;
  clearCompare: () => void;

  // CRUD Operations
  addProperty: (property: Omit<Property, 'id' | 'listed' | 'views'>) => void;
  updateProperty: (id: string, updates: Partial<Property>) => void;
  deleteProperty: (id: string) => void;

  addStay: (stay: Omit<Stay, 'id' | 'created_at' | 'rating' | 'review_count'>) => void;
  updateStay: (id: string, updates: Partial<Stay>) => void;
  deleteStay: (id: string) => void;

  addVehicle: (vehicle: Omit<Vehicle, 'id' | 'created_at' | 'rating' | 'trips'>) => void;
  updateVehicle: (id: string, updates: Partial<Vehicle>) => void;
  deleteVehicle: (id: string) => void;

  addEvent: (event: Omit<PearlEvent, 'id' | 'created_at' | 'tickets_sold'>) => void;
  updateEvent: (id: string, updates: Partial<PearlEvent>) => void;
  deleteEvent: (id: string) => void;

  addSocialPost: (post: Omit<SocialPost, 'id' | 'created_at' | 'likes' | 'comments_count'>) => void;
  likeSocialPost: (id: string) => void;
  updateSocialPost: (id: string, updates: Partial<SocialPost>) => void;
  deleteSocialPost: (id: string) => void;

  addSMEBusiness: (biz: Omit<SMEBusiness, 'id' | 'created_at' | 'verified' | 'products'>) => void;
  updateSMEBusiness: (id: string, updates: Partial<SMEBusiness>) => void;
  addSMEProduct: (bizId: string, product: Omit<SMEProduct, 'id' | 'created_at'>) => void;
  toggleSMEProduct: (bizId: string, productId: string) => void;

  // Global Settings
  globalSettings: {
    stays: { serviceCharge: number; tax: number };
    rentals: { baseKm: number; excessKmRate: number };
    events: { tax: number };
  };
  updateGlobalSettings: (category: 'stays' | 'rentals' | 'events', settings: any) => void;
  language: string;
  setLanguage: (lang: string) => void;
  currency: string;
  setCurrency: (currency: string) => void;
  exchangeRates: Record<string, number>;
  chatMessages: { id: string, sender: string, text: string, time: string, isVoice?: boolean, translatedText?: string }[];
  addChatMessage: (msg: { sender: string, text: string, isVoice?: boolean }) => void;
}

// Initial Data from PearlHub
// Mocks removed - Data is now fetched dynamically via React Query + Supabase.

const INITIAL_USERS: Record<string, UserProfile> = {
  admin: { id: "U-ADM", name: "System Admin", email: "admin@demo.com", role: "admin", balance: 1000000, verified: true, kyc_status: 'verified', mfa_enabled: true },
  customer: { id: "U-CUST", name: "Guest Customer", email: "customer@demo.com", role: "customer", balance: 50000, verified: true, kyc_status: 'unverified' },
  provider: { id: "U-PROV", name: "Demo Provider", email: "provider@demo.com", role: "vehicle_provider", balance: 25000, verified: true, kyc_status: 'unverified', mfa_enabled: false },
  owner: { id: "U-OWN", name: "Property Owner", email: "owner@demo.com", role: "owner", balance: 150000, verified: true, kyc_status: 'verified' },
  broker: { id: "U-BROK", name: "Licensed Broker", email: "broker@demo.com", role: "broker", balance: 85000, verified: true, kyc_status: 'verified' },
  stay_provider: { id: "U-STAY", name: "Stay Manager", email: "stay@demo.com", role: "stay_provider", balance: 45000, verified: true, kyc_status: 'verified' },
  vehicle_provider: { id: "U-VEH", name: "Fleet Manager", email: "vehicle@demo.com", role: "vehicle_provider", balance: 35000, verified: true, kyc_status: 'verified' },
  event_provider: { id: "U-EVT", name: "Event Curator", email: "event@demo.com", role: "event_provider", balance: 22000, verified: true, kyc_status: 'verified' },
  sme: { id: "U-SME", name: "SME Operator", email: "sme@demo.com", role: "sme", balance: 18000, verified: true, kyc_status: 'unverified' },
};

export const useStore = create<AppStore>((set) => ({
  // Data
  properties: [],
  stays: [],
  vehicles: [],
  events: [],
  socialPosts: [],
  smeBusinesses: [],
  globalSettings: {
    stays: { serviceCharge: 0.05, tax: 0.10 },
    rentals: { baseKm: 100, excessKmRate: 325 },
    events: { tax: 0.15 }
  },
  updateGlobalSettings: (category, settings) => set((state) => ({
    globalSettings: {
      ...state.globalSettings,
      [category]: { ...state.globalSettings[category], ...settings }
    }
  })),
  users: INITIAL_USERS,
  transactions: [],
  wallet_transactions: [],

  // Auth
  currentUser: null,
  setCurrentUser: (user) => set({ currentUser: user }),
  userRole: "customer",
  setUserRole: (role) => set({ userRole: role }),
  updateUserBadges: (userId, badges) => set((state) => {
    const updatedUsers = { ...state.users };
    if (updatedUsers[userId]) {
      updatedUsers[userId] = { ...updatedUsers[userId], verification_badges: badges };
    }
    return { users: updatedUsers };
  }),
  updateUserKYC: (userId, kyc_status) => set((state) => {
    const updatedUsers = { ...state.users };
    if (updatedUsers[userId]) {
      updatedUsers[userId] = { ...updatedUsers[userId], kyc_status };
      if (state.currentUser?.id === updatedUsers[userId].id) {
        state.currentUser = { ...state.currentUser, kyc_status };
      }
    }
    return { users: updatedUsers, currentUser: state.currentUser };
  }),
  toggleUserMFA: (userId, enabled) => set((state) => {
    const updatedUsers = { ...state.users };
    if (updatedUsers[userId]) {
      updatedUsers[userId] = { ...updatedUsers[userId], mfa_enabled: enabled };
      if (state.currentUser?.id === updatedUsers[userId].id) {
        state.currentUser = { ...state.currentUser, mfa_enabled: enabled };
      }
    }
    return { users: updatedUsers, currentUser: state.currentUser };
  }),
  logout: () => set({ currentUser: null, userRole: "customer" }),

  // UI Features
  toast: null,
  showToast: (message, type = "success") => set({ toast: { message, type, id: Date.now() } }),
  clearToast: () => set({ toast: null }),
  favorites: [],
  toggleFavorite: (id) => set((state) => ({
    favorites: state.favorites.includes(id) 
      ? state.favorites.filter(f => f !== id) 
      : [...state.favorites, id]
  })),
  notifications: [
    { id: 1, title: "Welcome to Pearl Hub!", message: "Explore properties, stays, vehicles and events across Sri Lanka.", read: false, time: "Just now" }
  ],
  addNotification: (title, message) => set((state) => ({
    notifications: [{ id: Date.now(), title, message, read: false, time: "Just now" }, ...state.notifications]
  })),
  markNotificationRead: (id) => set((state) => ({
    notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n)
  })),
  recentlyViewed: [],
  addRecentlyViewed: (item) => set((state) => {
    const filtered = state.recentlyViewed.filter(r => r.id !== item.id);
    return { recentlyViewed: [{ ...item, viewedAt: Date.now() }, ...filtered].slice(0, 10) };
  }),
  compareItems: [],
  addToCompare: (item) => set((state) => {
    if (state.compareItems.find(c => c.id === item.id) || state.compareItems.length >= 3) return state;
    return { compareItems: [...state.compareItems, item] };
  }),
  removeFromCompare: (id) => set((state) => ({
    compareItems: state.compareItems.filter(c => c.id !== id)
  })),
  clearCompare: () => set({ compareItems: [] }),

  // CRUD
  addProperty: (prop) => set((state) => ({
    properties: [{ ...prop, id: `P${Date.now()}`, listed: new Date().toISOString(), views: 0 } as Property, ...state.properties]
  })),
  updateProperty: (id, updates) => set((state) => ({
    properties: state.properties.map(p => p.id === id ? { ...p, ...updates } : p)
  })),
  deleteProperty: (id) => set((state) => ({
    properties: state.properties.filter(p => p.id !== id)
  })),

  addStay: (stay) => set((state) => ({
    stays: [{ ...stay, id: `S${Date.now()}`, created_at: new Date().toISOString(), rating: 0, review_count: 0 } as Stay, ...state.stays]
  })),
  updateStay: (id, updates) => set((state) => ({
    stays: state.stays.map(s => s.id === id ? { ...s, ...updates } : s)
  })),
  deleteStay: (id) => set((state) => ({
    stays: state.stays.filter(s => s.id !== id)
  })),

  addVehicle: (vehicle) => set((state) => ({
    vehicles: [{ ...vehicle, id: `V${Date.now()}`, created_at: new Date().toISOString(), rating: 0, trips: 0 } as Vehicle, ...state.vehicles]
  })),
  updateVehicle: (id, updates) => set((state) => ({
    vehicles: state.vehicles.map(v => v.id === id ? { ...v, ...updates } : v)
  })),
  deleteVehicle: (id) => set((state) => ({
    vehicles: state.vehicles.filter(v => v.id !== id)
  })),

  addEvent: (event) => set((state) => ({
    events: [{ ...event, id: `E${Date.now()}`, created_at: new Date().toISOString(), tickets_sold: 0 } as PearlEvent, ...state.events]
  })),
  updateEvent: (id, updates) => set((state) => ({
    events: state.events.map(e => e.id === id ? { ...e, ...updates } : e)
  })),
  deleteEvent: (id) => set((state) => ({
    events: state.events.filter(e => e.id !== id)
  })),

  addSocialPost: (post) => set((state) => ({
    socialPosts: [{ ...post, id: `SP${Date.now()}`, created_at: new Date().toISOString(), likes: 0, comments_count: 0 } as SocialPost, ...state.socialPosts]
  })),
  likeSocialPost: (id) => set((state) => ({
    socialPosts: state.socialPosts.map(p => p.id === id ? { ...p, likes: p.likes + 1 } : p)
  })),
  updateSocialPost: (id, updates) => set((state) => ({
    socialPosts: state.socialPosts.map(p => p.id === id ? { ...p, ...updates } : p)
  })),
  deleteSocialPost: (id) => set((state) => ({
    socialPosts: state.socialPosts.filter(p => p.id !== id)
  })),

  addSMEBusiness: (biz) => set((state) => ({
    smeBusinesses: [{ ...biz, id: `SME${Date.now()}`, created_at: new Date().toISOString(), verified: false, products: [] } as SMEBusiness, ...state.smeBusinesses]
  })),
  updateSMEBusiness: (id, updates) => set((state) => ({
    smeBusinesses: state.smeBusinesses.map(b => b.id === id ? { ...b, ...updates } : b)
  })),
  addSMEProduct: (bizId, product) => set((state) => ({
    smeBusinesses: state.smeBusinesses.map(b => b.id === bizId ? { ...b, products: [...(b.products || []), { ...product, id: `PRD${Date.now()}`, created_at: new Date().toISOString() }] } : b)
  })),
  toggleSMEProduct: (bizId, productId) => set((state) => ({
    smeBusinesses: state.smeBusinesses.map(b => b.id === bizId ? { ...b, products: b.products?.map(p => p.id === productId ? { ...p, is_active: !p.is_active } : p) } : b)
  })),

  // Multilingual & Chat
  language: 'en',
  setLanguage: (lang) => set({ language: lang }),
  currency: 'LKR',
  setCurrency: (currency) => set({ currency }),
  exchangeRates: {
    LKR: 1,
    USD: 0.0031,
    EUR: 0.0028,
    RUB: 0.28,
  },
  chatMessages: [
    { id: '1', sender: 'Support', text: 'Welcome to Pearl Hub! How can we assist you today?', time: '09:00' }
  ],
  addChatMessage: (msg) => set((state) => ({
    chatMessages: [...state.chatMessages, { ...msg, id: Date.now().toString(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]
  })),
}));
