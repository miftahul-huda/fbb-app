import React, { useState, useEffect } from 'react';
import api from '../utils/axiosConfig';
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell 
} from 'recharts';
import { motion } from 'framer-motion';
import { TrendingUp, Award, DollarSign, Activity, Package } from 'lucide-react';

const COLORS = ['#e11d48', '#2563eb', '#16a34a', '#d97706', '#9333ea', '#0891b2'];

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/api/posters/analytics/insights');
        setData(res.data);
      } catch (err) {
        console.error('Fetch failed', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div style={{ textAlign: 'center', padding: '100px' }}>Analyzing market data...</div>;

  const topStats = [
    { label: 'Market Avg Price/Mbps', value: `Rp ${Math.round(data.comparisonData.reduce((acc, curr) => acc + curr.avgPricePerMbps, 0) / data.comparisonData.length).toLocaleString()}`, icon: <DollarSign size={20} />, color: '#e11d48' },
    { label: 'Highest Avg Speed', value: `${Math.max(...data.comparisonData.map(d => d.avgSpeed))} Mbps`, icon: <TrendingUp size={20} />, color: '#2563eb' },
    { label: 'Total Packages Tracked', value: data.comparisonData.reduce((acc, curr) => acc + curr.packageCount, 0), icon: <Package size={20} />, color: '#16a34a' },
  ];

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
      <header style={{ marginBottom: '40px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '800' }}>Competitive Insights</h1>
        <p style={{ color: 'var(--text-dim)' }}>Cross-provider comparison and historical trends</p>
      </header>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '40px' }}>
        {topStats.map((stat, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="glass" 
            style={{ padding: '25px', display: 'flex', alignItems: 'center', gap: '20px' }}
          >
            <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: `${stat.color}15`, color: stat.color, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              {stat.icon}
            </div>
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: '700' }}>{stat.label}</div>
              <div style={{ fontSize: '24px', fontWeight: '800', marginTop: '4px' }}>{stat.value}</div>
            </div>
          </motion.div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: '30px' }}>
        {/* Comparison Bar Chart */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass" style={{ padding: '30px' }}>
          <h3 style={{ marginBottom: '30px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Award size={20} color="var(--accent)" /> Provider Value Comparison (Price per Mbps)
          </h3>
          <div style={{ height: '350px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.comparisonData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="provider" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <Tooltip 
                  cursor={{ fill: 'rgba(0,0,0,0.02)' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                  formatter={(value) => [`Rp ${value.toLocaleString()}`, 'Price per Mbps']}
                />
                <Bar dataKey="avgPricePerMbps" radius={[6, 6, 0, 0]} barSize={40}>
                  {data.comparisonData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Timeline Line Chart */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass" style={{ padding: '30px' }}>
          <h3 style={{ marginBottom: '30px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <TrendingUp size={20} color="var(--accent)" /> Price Trend Timeline (Avg Rp/Mbps)
          </h3>
          <div style={{ height: '350px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.timelineData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                  formatter={(value) => [`Rp ${value.toLocaleString()}`, 'Value']}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '12px' }} />
                {Object.keys(data.timelineData[0] || {}).filter(k => k !== 'date').map((provider, index) => (
                  <Line 
                    key={provider}
                    type="monotone" 
                    dataKey={provider} 
                    stroke={COLORS[index % COLORS.length]} 
                    strokeWidth={3}
                    dot={{ r: 6, strokeWidth: 2, fill: 'white' }}
                    activeDot={{ r: 8 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Speed Comparison Chart */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass" style={{ padding: '30px', marginTop: '30px' }}>
        <h3 style={{ marginBottom: '30px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Activity size={20} color="var(--accent)" /> Average Speed Offerings (Mbps)
        </h3>
        <div style={{ height: '300px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.comparisonData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
              <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
              <YAxis dataKey="provider" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} width={100} />
              <Tooltip 
                cursor={{ fill: 'rgba(0,0,0,0.02)' }}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
              />
              <Bar dataKey="avgSpeed" radius={[0, 6, 6, 0]} barSize={20}>
                {data.comparisonData.map((entry, index) => (
                  <Cell key={`cell-speed-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  );
};

export default Analytics;
