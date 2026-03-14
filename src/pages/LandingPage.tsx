import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../firebase';
import { motion } from 'motion/react';
import { ArrowRight, BarChart3, Zap, Shield } from 'lucide-react';

export function LandingPage() {
  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <div className="min-h-screen bg-background text-white overflow-hidden selection:bg-primary selection:text-white">
      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-4">
        {/* Background Accents */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/10 blur-[120px] rounded-full"></div>
        </div>

        <nav className="absolute top-0 left-0 w-full p-8 flex justify-between items-center z-20">
          <div className="text-2xl font-black tracking-tighter">
            <span className="text-primary italic font-serif">F</span>UNNELIQ
          </div>
          <button
            onClick={handleLogin}
            className="text-xs font-bold tracking-widest hover:text-primary transition-colors uppercase"
          >
            Sign In
          </button>
        </nav>

        <div className="max-w-6xl w-full relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="text-center"
          >
            <div className="inline-block px-4 py-1.5 mb-8 border border-white/10 rounded-full bg-white/5 backdrop-blur-sm">
              <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-primary">
                The Future of Funnel Analytics
              </span>
            </div>
            
            <h1 className="text-7xl md:text-[120px] font-black leading-[0.85] tracking-tighter mb-8 uppercase">
              <span className="block italic font-serif text-primary lowercase text-5xl md:text-7xl mb-4">the</span>
              INTELLIGENCE /<br />
              CONVERSION
            </h1>

            <p className="max-w-2xl mx-auto text-lg md:text-xl text-white/60 mb-12 font-medium leading-relaxed">
              Transform raw event data into actionable marketing intelligence. 
              Real-time tracking, multi-stage analysis, and editorial-grade reporting.
            </p>

            <div className="flex flex-col md:flex-row items-center justify-center gap-6">
              <button
                onClick={handleLogin}
                className="group relative px-10 py-5 bg-primary text-white font-bold tracking-widest text-sm uppercase overflow-hidden transition-all hover:scale-105 active:scale-95"
              >
                <span className="relative z-10 flex items-center gap-2">
                  Get Started Now <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
                <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
              </button>
              <a href="#features" className="text-xs font-bold tracking-widest uppercase hover:text-primary transition-colors">
                Explore Features
              </a>
            </div>
          </motion.div>
        </div>

        {/* Floating Metric Card Mockup */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
          animate={{ opacity: 1, scale: 1, rotate: -5 }}
          transition={{ delay: 0.5, duration: 1 }}
          className="absolute bottom-20 right-[10%] hidden lg:block p-6 bg-white rounded-2xl shadow-2xl text-black w-64 rotate-[-5deg] border border-black/5"
        >
          <div className="flex justify-between items-start mb-4">
            <div className="px-2 py-1 bg-primary text-[8px] font-bold text-white rounded uppercase tracking-widest">Live</div>
            <BarChart3 className="w-5 h-5 text-primary" />
          </div>
          <div className="text-[10px] font-bold text-black/40 uppercase tracking-widest mb-1">Awareness Stage</div>
          <div className="text-3xl font-black tracking-tighter mb-4">12,480</div>
          <div className="h-1.5 w-full bg-black/5 rounded-full overflow-hidden">
            <div className="h-full w-[75%] bg-primary"></div>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32 px-4 bg-white text-black">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
            <div className="space-y-6">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-black tracking-tight uppercase">Real-Time Monitoring</h3>
              <p className="text-black/60 leading-relaxed">
                Watch your funnel live with WebSocket-powered event streams. React to drop-offs as they happen.
              </p>
            </div>
            <div className="space-y-6">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                <BarChart3 className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-black tracking-tight uppercase">Deep Analytics</h3>
              <p className="text-black/60 leading-relaxed">
                Multi-stage conversion tracking with automated drop-off analysis and cross-campaign comparison.
              </p>
            </div>
            <div className="space-y-6">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-black tracking-tight uppercase">Enterprise Security</h3>
              <p className="text-black/60 leading-relaxed">
                Role-based access control and secure JWT authentication ensures your data stays in the right hands.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-8 border-t border-white/5 text-center">
        <div className="text-xl font-black tracking-tighter mb-4">
          <span className="text-primary italic font-serif">F</span>UNNELIQ
        </div>
        <p className="text-[10px] font-bold text-white/20 tracking-widest uppercase">
          © 2026 FunnelIQ Analytics. All Rights Reserved.
        </p>
      </footer>
    </div>
  );
}
