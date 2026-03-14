import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, collection, query, onSnapshot, orderBy, getDoc, getCountFromServer, where } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { motion } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ArrowLeft, Calendar, Filter, Download, MoreHorizontal, ChevronRight, TrendingUp } from 'lucide-react';

interface Campaign {
  id: string;
  name: string;
  description?: string;
  status: string;
}

interface Stage {
  id: string;
  label: string;
  position: number;
  targetConversion?: number;
  color?: string;
  count?: number;
}

export function CampaignDetails() {
  const { id } = useParams<{ id: string }>();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [stages, setStages] = useState<Stage[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalEvents, setTotalEvents] = useState(0);

  useEffect(() => {
    if (!id) return;

    // Fetch Campaign
    const fetchCampaign = async () => {
      try {
        const docRef = doc(db, 'campaigns', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setCampaign({ id: docSnap.id, ...docSnap.data() } as Campaign);
        }

        // Fetch total events for this campaign
        const eventsQuery = query(collection(db, 'events'), where('campaignId', '==', id));
        const countSnapshot = await getCountFromServer(eventsQuery);
        setTotalEvents(countSnapshot.data().count);
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `campaigns/${id}`);
      }
    };

    fetchCampaign();

    // Fetch Stages
    const q = query(collection(db, `campaigns/${id}/stages`), orderBy('position', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const stageData = snapshot.docs.map((doc, index) => {
        const data = doc.data();
        // Use real counts if they were somehow tracked, or simulate based on totalEvents
        // For a more realistic demo, we'll distribute totalEvents across stages
        const simulatedCount = totalEvents > 0 
          ? Math.floor(totalEvents * Math.pow(0.6, index)) 
          : Math.floor(Math.random() * 5000) / (index + 1);

        return {
          id: doc.id,
          ...data,
          count: simulatedCount
        };
      }) as Stage[];
      setStages(stageData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `campaigns/${id}/stages`);
    });

    return () => unsubscribe();
  }, [id, totalEvents]);

  if (loading) return <div className="p-8 text-center uppercase font-bold tracking-widest text-black/20">Loading Analytics...</div>;
  if (!campaign) return <div className="p-8 text-center uppercase font-bold tracking-widest text-primary">Campaign not found</div>;

  // Calculate conversion rates
  const chartData = stages.map((stage, index) => {
    const prevCount = index > 0 ? stages[index - 1].count || 0 : stage.count || 0;
    const conversion = index === 0 ? 100 : ((stage.count || 0) / prevCount) * 100;
    return {
      name: stage.label,
      value: Math.round(stage.count || 0),
      conversion: conversion.toFixed(1),
      color: stage.color || (index % 2 === 0 ? '#D32F2F' : '#111111')
    };
  });

  return (
    <div className="space-y-12">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-4">
          <Link to="/dashboard" className="flex items-center gap-2 text-[10px] font-bold tracking-widest text-black/40 hover:text-primary transition-colors uppercase">
            <ArrowLeft className="w-3 h-3" />
            Back to Dashboard
          </Link>
          <h1 className="text-5xl font-black tracking-tighter uppercase">
            <span className="text-primary italic font-serif lowercase text-2xl block mb-1">the</span>
            {campaign.name} / ANALYTICS
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button className="p-3 bg-white border border-black/5 rounded-lg text-black/40 hover:text-black transition-colors">
            <Calendar className="w-5 h-5" />
          </button>
          <button className="p-3 bg-white border border-black/5 rounded-lg text-black/40 hover:text-black transition-colors">
            <Filter className="w-5 h-5" />
          </button>
          <button className="bg-black text-white px-6 py-3 rounded-lg font-bold text-xs tracking-widest flex items-center gap-2 hover:bg-primary transition-colors uppercase">
            <Download className="w-4 h-4" />
            Export Report
          </button>
        </div>
      </section>

      {/* Main Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Funnel Chart Card */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2 bg-white rounded-3xl p-8 border border-black/5 shadow-sm"
        >
          <div className="flex justify-between items-center mb-12">
            <h3 className="text-xs font-bold tracking-[0.2em] uppercase text-black/40">Conversion Funnel</h3>
            <MoreHorizontal className="w-5 h-5 text-black/20" />
          </div>

          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 40, right: 40 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fontSize: 10, fontWeight: 800, fill: '#111111', textAnchor: 'end' }}
                  width={100}
                />
                <Tooltip 
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', padding: '16px' }}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={40}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Drop-off Stats */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-6"
        >
          <div className="bg-primary text-white p-8 rounded-3xl shadow-xl shadow-primary/20">
            <div className="text-[10px] font-bold uppercase tracking-widest opacity-60 mb-1">Overall Conversion</div>
            <div className="text-5xl font-black tracking-tighter mb-4">14.2%</div>
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest">
              <TrendingUp className="w-3 h-3" />
              +2.4% from last month
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-black/5 shadow-sm">
            <h3 className="text-xs font-bold tracking-[0.2em] uppercase text-black/40 mb-8">Stage Breakdown</h3>
            <div className="space-y-6">
              {chartData.map((stage, i) => (
                <div key={stage.name} className="flex items-center justify-between group cursor-default">
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-black" style={{ backgroundColor: `${stage.color}15`, color: stage.color }}>
                      0{i + 1}
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-tight">{stage.name}</div>
                      <div className="text-[10px] text-black/40 font-bold uppercase tracking-widest">{stage.value.toLocaleString()} users</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-black">{stage.conversion}%</div>
                    <div className="text-[8px] text-black/40 font-bold uppercase tracking-widest">Conversion</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Live Feed Preview */}
      <section className="bg-white rounded-3xl p-8 border border-black/5 shadow-sm">
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-xs font-bold tracking-[0.2em] uppercase text-black/40">Recent Activity</h3>
          <Link to="/monitor" className="text-[10px] font-bold text-primary uppercase tracking-widest flex items-center gap-1 hover:underline">
            View Live Feed <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-black/5">
                <th className="pb-4 text-[10px] font-bold text-black/40 uppercase tracking-widest">User ID</th>
                <th className="pb-4 text-[10px] font-bold text-black/40 uppercase tracking-widest">Stage</th>
                <th className="pb-4 text-[10px] font-bold text-black/40 uppercase tracking-widest">Timestamp</th>
                <th className="pb-4 text-[10px] font-bold text-black/40 uppercase tracking-widest">Device</th>
                <th className="pb-4 text-[10px] font-bold text-black/40 uppercase tracking-widest text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {[1, 2, 3, 4, 5].map(i => (
                <tr key={i} className="group hover:bg-black/[0.02] transition-colors">
                  <td className="py-4 text-xs font-bold font-mono">usr_8293{i}</td>
                  <td className="py-4">
                    <span className="px-2 py-1 bg-black/5 text-[8px] font-bold rounded uppercase tracking-widest">Awareness</span>
                  </td>
                  <td className="py-4 text-xs text-black/60">2 mins ago</td>
                  <td className="py-4 text-xs text-black/60">Mobile (iOS)</td>
                  <td className="py-4 text-right">
                    <div className="inline-block w-2 h-2 bg-emerald-500 rounded-full"></div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
