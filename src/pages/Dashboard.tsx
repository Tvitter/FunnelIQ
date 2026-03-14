import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, orderBy, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { useAuthStore } from '../store';
import { motion } from 'motion/react';
import { Plus, TrendingUp, Users, Target, ArrowRight, LayoutDashboard } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Campaign {
  id: string;
  name: string;
  description?: string;
  status: 'draft' | 'active' | 'paused' | 'archived';
  ownerId: string;
  createdAt: any;
}

export function Dashboard() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const { role } = useAuthStore();

  useEffect(() => {
    const q = query(collection(db, 'campaigns'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const campaignData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Campaign[];
      setCampaigns(campaignData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'campaigns');
    });

    return () => unsubscribe();
  }, []);

  const createSampleCampaign = async () => {
    if (role !== 'admin' && role !== 'analyst') return;

    try {
      const campaignRef = await addDoc(collection(db, 'campaigns'), {
        name: 'Spring Launch 2026',
        description: 'Main product launch campaign for Q1.',
        status: 'active',
        ownerId: auth.currentUser?.uid,
        createdAt: serverTimestamp(),
      });

      // Add sample stages
      const stages = [
        { label: 'Awareness', position: 0, targetConversion: 0.8, color: '#D32F2F' },
        { label: 'Consideration', position: 1, targetConversion: 0.5, color: '#111111' },
        { label: 'Conversion', position: 2, targetConversion: 0.2, color: '#D32F2F' },
      ];

      for (const stage of stages) {
        await addDoc(collection(db, `campaigns/${campaignRef.id}/stages`), {
          ...stage,
          campaignId: campaignRef.id,
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'campaigns');
    }
  };

  return (
    <div className="space-y-12">
      {/* Welcome Header */}
      <section className="flex justify-between items-end">
        <div>
          <h1 className="text-5xl font-black tracking-tighter uppercase mb-2">
            <span className="text-primary italic font-serif lowercase text-2xl block mb-1">the</span>
            CAMPAIGNS / LIVE
          </h1>
          <p className="text-black/40 text-xs font-bold tracking-widest uppercase">
            Overview of your active marketing funnels
          </p>
        </div>
        {(role === 'admin' || role === 'analyst') && (
          <button
            onClick={createSampleCampaign}
            className="bg-black text-white px-6 py-3 rounded-lg font-bold text-xs tracking-widest flex items-center gap-2 hover:bg-primary transition-colors uppercase"
          >
            <Plus className="w-4 h-4" />
            New Campaign
          </button>
        )}
      </section>

      {/* Stats Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Total Active Users', value: '42.8K', icon: Users, trend: '+12%' },
          { label: 'Avg. Conversion', value: '18.4%', icon: Target, trend: '+2.4%' },
          { label: 'Revenue Impact', value: '$1.2M', icon: TrendingUp, trend: '+8%' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-8 rounded-2xl border border-black/5 shadow-sm"
          >
            <div className="flex justify-between items-start mb-6">
              <div className="w-10 h-10 bg-black/5 rounded-xl flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-black/40" />
              </div>
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded uppercase tracking-widest">
                {stat.trend}
              </span>
            </div>
            <div className="text-[10px] font-bold text-black/40 uppercase tracking-widest mb-1">{stat.label}</div>
            <div className="text-4xl font-black tracking-tighter">{stat.value}</div>
          </motion.div>
        ))}
      </section>

      {/* Campaign Grid */}
      <section>
        <div className="flex items-center gap-4 mb-8">
          <h3 className="text-xs font-bold tracking-[0.2em] uppercase text-black/40">Featured Campaigns</h3>
          <div className="flex-1 h-[1px] bg-black/5"></div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-64 bg-white rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : campaigns.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-dashed border-black/10">
            <div className="text-black/20 mb-4 flex justify-center">
              <LayoutDashboard className="w-16 h-16" />
            </div>
            <h4 className="text-xl font-bold mb-2 uppercase tracking-tight">No campaigns found</h4>
            <p className="text-black/40 text-sm mb-8">Start by creating your first marketing funnel.</p>
            {(role === 'admin' || role === 'analyst') && (
              <button
                onClick={createSampleCampaign}
                className="text-primary font-bold text-xs tracking-widest uppercase hover:underline"
              >
                Create Sample Campaign
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {campaigns.map((campaign, i) => (
              <motion.div
                key={campaign.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                className="group bg-white rounded-3xl overflow-hidden border border-black/5 shadow-sm hover:shadow-xl transition-all duration-300"
              >
                <div className="h-40 bg-black relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/40 to-transparent"></div>
                  <div className="absolute top-6 left-6">
                    <span className="px-3 py-1 bg-white text-[8px] font-bold text-black rounded-full uppercase tracking-widest">
                      {campaign.status}
                    </span>
                  </div>
                  <div className="absolute bottom-6 left-6 right-6">
                    <h4 className="text-white text-2xl font-black tracking-tighter uppercase line-clamp-1">
                      {campaign.name}
                    </h4>
                  </div>
                </div>
                <div className="p-8">
                  <p className="text-black/60 text-sm line-clamp-2 mb-8 min-h-[40px]">
                    {campaign.description || 'No description provided for this campaign.'}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-black/40 uppercase tracking-widest">Conversion</span>
                      <span className="text-lg font-black">24.5%</span>
                    </div>
                    <Link
                      to={`/campaign/${campaign.id}`}
                      className="w-10 h-10 rounded-full bg-black flex items-center justify-center text-white group-hover:bg-primary transition-colors"
                    >
                      <ArrowRight className="w-5 h-5" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
