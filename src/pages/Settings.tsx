import { useAuthStore } from '../store';
import { User, Shield, Bell, Globe, Save } from 'lucide-react';

export function Settings() {
  const { user, role } = useAuthStore();

  return (
    <div className="space-y-12">
      <section>
        <h1 className="text-5xl font-black tracking-tighter uppercase mb-2">
          <span className="text-primary italic font-serif lowercase text-2xl block mb-1">the</span>
          SETTINGS / CORE
        </h1>
        <p className="text-black/40 text-xs font-bold tracking-widest uppercase">
          Manage your account and system preferences
        </p>
      </section>

      <div className="max-w-4xl space-y-8">
        {/* Profile Section */}
        <div className="bg-white rounded-3xl p-8 border border-black/5 shadow-sm">
          <div className="flex items-center gap-4 mb-8">
            <User className="w-5 h-5 text-primary" />
            <h3 className="text-xs font-bold tracking-[0.2em] uppercase">Profile Information</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-black/40 uppercase tracking-widest">Email Address</label>
              <input 
                type="text" 
                disabled 
                value={user?.email || ''} 
                className="w-full bg-black/5 border-none rounded-xl px-4 py-3 text-sm font-bold text-black/60"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-black/40 uppercase tracking-widest">System Role</label>
              <input 
                type="text" 
                disabled 
                value={role || ''} 
                className="w-full bg-black/5 border-none rounded-xl px-4 py-3 text-sm font-bold text-black/60 uppercase"
              />
            </div>
          </div>
        </div>

        {/* System Config */}
        <div className="bg-white rounded-3xl p-8 border border-black/5 shadow-sm">
          <div className="flex items-center gap-4 mb-8">
            <Shield className="w-5 h-5 text-primary" />
            <h3 className="text-xs font-bold tracking-[0.2em] uppercase">Security & Access</h3>
          </div>
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-black/5 rounded-2xl">
              <div>
                <div className="text-xs font-bold uppercase tracking-tight">Two-Factor Authentication</div>
                <div className="text-[10px] text-black/40 font-bold uppercase tracking-widest">Add an extra layer of security</div>
              </div>
              <div className="w-12 h-6 bg-black/10 rounded-full relative cursor-pointer">
                <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full"></div>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-black/5 rounded-2xl">
              <div>
                <div className="text-xs font-bold uppercase tracking-tight">API Access Tokens</div>
                <div className="text-[10px] text-black/40 font-bold uppercase tracking-widest">Manage keys for external integrations</div>
              </div>
              <button className="text-[10px] font-bold text-primary uppercase tracking-widest hover:underline">Manage</button>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button className="bg-black text-white px-10 py-4 rounded-xl font-bold text-xs tracking-widest flex items-center gap-2 hover:bg-primary transition-colors uppercase">
            <Save className="w-4 h-4" />
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
