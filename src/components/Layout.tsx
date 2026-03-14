import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { useAuthStore } from '../store';
import { LayoutDashboard, Activity, FileText, Settings, LogOut, Bell, User } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, role } = useAuthStore();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  const navItems = [
    { name: 'CAMPAIGNS', path: '/dashboard', icon: LayoutDashboard },
    { name: 'MONITOR', path: '/monitor', icon: Activity },
    { name: 'REPORTS', path: '/reports', icon: FileText },
    { name: 'SETTINGS', path: '/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex">
      {/* Sidebar */}
      <aside className="w-64 bg-background text-white flex flex-col sticky top-0 h-screen">
        <div className="p-8">
          <Link to="/dashboard" className="text-2xl font-black tracking-tighter flex items-center gap-2">
            <span className="text-primary italic font-serif">F</span>UNNELIQ
          </Link>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-8">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group",
                  isActive 
                    ? "bg-primary text-white" 
                    : "text-white/60 hover:text-white hover:bg-white/5"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive ? "text-white" : "text-white/40 group-hover:text-white")} />
                <span className="text-xs font-bold tracking-widest">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 px-4 py-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-xs font-bold">
              {user?.email?.[0].toUpperCase()}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-xs font-bold truncate">{user?.email}</span>
              <span className="text-[10px] text-white/40 uppercase tracking-tighter">{role}</span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-white/60 hover:text-primary transition-colors text-xs font-bold tracking-widest"
          >
            <LogOut className="w-5 h-5" />
            LOGOUT
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-20 bg-white border-b border-black/5 flex items-center justify-between px-8 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <h2 className="text-sm font-bold tracking-widest text-black/40 uppercase">
              {location.pathname.split('/')[1] || 'DASHBOARD'}
            </h2>
          </div>
          <div className="flex items-center gap-6">
            <button className="relative text-black/40 hover:text-black transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full border-2 border-white"></span>
            </button>
            <div className="h-8 w-[1px] bg-black/5"></div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-black">{user?.displayName || 'Admin User'}</span>
              <div className="w-8 h-8 rounded-full bg-black/5 flex items-center justify-center">
                <User className="w-4 h-4 text-black/40" />
              </div>
            </div>
          </div>
        </header>

        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
