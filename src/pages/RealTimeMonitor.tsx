import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, orderBy, limit, addDoc, serverTimestamp, getDocs } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';
import { Activity, User, MapPin, Smartphone, Globe, Zap } from 'lucide-react';
import { format } from 'date-fns';

interface Event {
  id: string;
  userId: string;
  campaignId: string;
  stageId: string;
  ts: any;
  metadata?: {
    device?: string;
    location?: string;
    browser?: string;
  };
}

export function RealTimeMonitor() {
  const [events, setEvents] = useState<Event[]>([]);
  const [activeUsers, setActiveUsers] = useState(0);
  const [campaignIds, setCampaignIds] = useState<string[]>([]);

  useEffect(() => {
    // Fetch some real campaign IDs for simulation
    const fetchCampaigns = async () => {
      const q = query(collection(db, 'campaigns'), limit(5));
      const snapshot = await getDocs(q);
      setCampaignIds(snapshot.docs.map(doc => doc.id));
    };
    fetchCampaigns();

    const q = query(
      collection(db, 'events'),
      orderBy('ts', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const eventData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Event[];
      setEvents(eventData);
      
      // Simulate active users based on recent events
      const uniqueUsers = new Set(eventData.map(e => e.userId));
      setActiveUsers(uniqueUsers.size + Math.floor(Math.random() * 10));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'events');
    });

    return () => unsubscribe();
  }, []);

  const simulateEvent = async () => {
    try {
      const targetCampaignId = campaignIds.length > 0 
        ? campaignIds[Math.floor(Math.random() * campaignIds.length)] 
        : 'sample_campaign';

      await addDoc(collection(db, 'events'), {
        userId: `usr_${Math.floor(Math.random() * 10000)}`,
        campaignId: targetCampaignId,
        stageId: 'conversion',
        ts: serverTimestamp(),
        metadata: {
          device: Math.random() > 0.5 ? 'Mobile (iOS)' : 'Desktop (Chrome)',
          location: ['New York, US', 'London, UK', 'Tokyo, JP', 'Berlin, DE'][Math.floor(Math.random() * 4)],
        }
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'events');
    }
  };

  return (
    <div className="space-y-12">
      {/* Header */}
      <section className="flex justify-between items-end">
        <div>
          <h1 className="text-5xl font-black tracking-tighter uppercase mb-2">
            <span className="text-primary italic font-serif lowercase text-2xl block mb-1">the</span>
            MONITOR / LIVE
          </h1>
          <p className="text-black/40 text-xs font-bold tracking-widest uppercase">
            Real-time event stream from all active campaigns
          </p>
        </div>
        <div className="flex items-center gap-6">
          <button
            onClick={simulateEvent}
            className="bg-primary text-white px-6 py-3 rounded-lg font-bold text-xs tracking-widest flex items-center gap-2 hover:bg-black transition-colors uppercase"
          >
            <Zap className="w-4 h-4" />
            Simulate Event
          </button>
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-bold text-black/40 uppercase tracking-widest">Active Users</span>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
              <span className="text-3xl font-black tracking-tighter">{activeUsers.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Live Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Main Feed */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center gap-4 mb-6">
            <h3 className="text-xs font-bold tracking-[0.2em] uppercase text-black/40">Event Stream</h3>
            <div className="flex-1 h-[1px] bg-black/5"></div>
          </div>

          <div className="space-y-4">
            <AnimatePresence initial={false}>
              {events.map((event) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, x: -20, height: 0 }}
                  animate={{ opacity: 1, x: 0, height: 'auto' }}
                  exit={{ opacity: 0, x: 20 }}
                  className="bg-white p-6 rounded-2xl border border-black/5 shadow-sm flex items-center justify-between group hover:border-primary/20 transition-colors"
                >
                  <div className="flex items-center gap-6">
                    <div className="w-12 h-12 bg-black/5 rounded-xl flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                      <User className="w-5 h-5 text-black/40 group-hover:text-primary transition-colors" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold font-mono tracking-tight">{event.userId}</span>
                        <span className="text-[10px] text-black/20 uppercase font-bold">reached</span>
                        <span className="px-2 py-0.5 bg-primary text-[8px] font-bold text-white rounded uppercase tracking-widest">
                          Conversion Stage
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-[10px] text-black/40 font-bold uppercase tracking-widest">
                        <span className="flex items-center gap-1">
                          <Smartphone className="w-3 h-3" /> {event.metadata?.device || 'Mobile'}
                        </span>
                        <span className="flex items-center gap-1">
                          <Globe className="w-3 h-3" /> {event.metadata?.location || 'New York, US'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-black mb-1">
                      {event.ts?.toDate ? format(event.ts.toDate(), 'HH:mm:ss') : 'Just now'}
                    </div>
                    <div className="text-[8px] text-black/40 font-bold uppercase tracking-widest">
                      {event.ts?.toDate ? format(event.ts.toDate(), 'MMM d, yyyy') : ''}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {events.length === 0 && (
              <div className="py-20 text-center">
                <div className="w-16 h-16 bg-black/5 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Activity className="w-8 h-8 text-black/20" />
                </div>
                <p className="text-black/40 text-xs font-bold uppercase tracking-widest">Waiting for live events...</p>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Stats */}
        <div className="space-y-8">
          <div className="bg-white p-8 rounded-3xl border border-black/5 shadow-sm">
            <h3 className="text-xs font-bold tracking-[0.2em] uppercase text-black/40 mb-8">Traffic Sources</h3>
            <div className="space-y-6">
              {[
                { label: 'Direct', value: '45%', color: '#D32F2F' },
                { label: 'Social', value: '30%', color: '#111111' },
                { label: 'Referral', value: '15%', color: '#D32F2F' },
                { label: 'Email', value: '10%', color: '#111111' },
              ].map((source) => (
                <div key={source.label} className="space-y-2">
                  <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                    <span>{source.label}</span>
                    <span>{source.value}</span>
                  </div>
                  <div className="h-1 w-full bg-black/5 rounded-full overflow-hidden">
                    <div className="h-full bg-primary" style={{ width: source.value, backgroundColor: source.color }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-black text-white p-8 rounded-3xl shadow-xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Zap className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold tracking-[0.2em] uppercase">System Health</h3>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Latency</span>
                <span className="text-xs font-bold">24ms</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Uptime</span>
                <span className="text-xs font-bold">99.99%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Ingestion</span>
                <span className="text-xs font-bold">1.2k/s</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
