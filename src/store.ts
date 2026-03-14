import { create } from 'zustand';
import { User as FirebaseUser } from 'firebase/auth';

interface AuthState {
  user: FirebaseUser | null;
  role: 'admin' | 'analyst' | 'viewer' | null;
  loading: boolean;
  setUser: (user: FirebaseUser | null) => void;
  setRole: (role: 'admin' | 'analyst' | 'viewer' | null) => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  role: null,
  loading: true,
  setUser: (user) => set({ user }),
  setRole: (role) => set({ role }),
  setLoading: (loading) => set({ loading }),
}));

interface Campaign {
  id: string;
  name: string;
  description?: string;
  status: 'draft' | 'active' | 'paused' | 'archived';
  ownerId: string;
  createdAt: any;
}

interface CampaignState {
  campaigns: Campaign[];
  setCampaigns: (campaigns: Campaign[]) => void;
}

export const useCampaignStore = create<CampaignState>((set) => ({
  campaigns: [],
  setCampaigns: (campaigns) => set({ campaigns }),
}));
