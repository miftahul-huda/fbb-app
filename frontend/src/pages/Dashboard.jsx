import React, { useState, useEffect } from 'react';
import api from '../utils/axiosConfig';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, Image as ImageIcon, Zap, Save,
  CheckCircle, BarChart as ChartIcon, Sparkles, TrendingUp,
  Table, List, CheckSquare, Square, Play, Database
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

const COLORS = {
  'Telkomsel Indihome': '#e11d48',
  'Biznet': '#2563eb',
  'MyRepublic': '#9333ea'
};

const Dashboard = () => {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadedPosters, setUploadedPosters] = useState([]);
  const [loading, setLoading] = useState(false);
  const [retrievingId, setRetrievingId] = useState(null);
  const [isBulkRetrieving, setIsBulkRetrieving] = useState(false);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    fetchAnalytics();
    
    // Inject custom styles for editable inputs
    const style = document.createElement('style');
    style.innerHTML = `
      .input-glass {
        background: rgba(241, 245, 249, 0.5);
        border: 1px solid #e2e8f0;
        border-radius: 8px;
        padding: 6px 10px;
        font-size: 13px;
        width: 100%;
        color: var(--text-main);
        outline: none;
        transition: all 0.2s ease;
      }
      .input-glass:focus {
        border-color: var(--accent);
        background: white;
        box-shadow: 0 0 0 3px rgba(225, 29, 72, 0.1);
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await api.get('/api/posters/analytics/insights');
      const filtered = res.data.comparisonData.map(item => ({
        ...item,
        provider: item.provider === 'Telkomsel' ? 'Telkomsel Indihome' : item.provider
      })).filter(h => ['Telkomsel Indihome', 'Biznet', 'MyRepublic'].includes(h.provider));
      setAnalyticsData(filtered);
    } catch (err) {
      console.error('Analytics fetch failed', err);
    }
  };

  const handleFileChange = (e) => {
    setSelectedFiles(Array.from(e.target.files));
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;
    setLoading(true);
    const formData = new FormData();
    selectedFiles.forEach(file => formData.append('files', file));

    try {
      const res = await api.post('/api/posters/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setUploadedPosters([...res.data, ...uploadedPosters]);
      setSelectedFiles([]);
    } catch (err) {
      console.error('Upload failed', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleSelection = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    const unextractedIds = uploadedPosters
      .filter(p => !p.extracted)
      .map(p => p.id);
    setSelectedIds(unextractedIds);
  };

  const addDummyInfo = (posters) => {
    posters.map(poster => {

      if (poster.extracted) {
        poster.extracted.filePath = poster.filePath;
        poster.extracted.regional = "National";
        poster.extracted.city = "Jakarta";
        poster.extracted.longlat = "-6.2088,106.8456";
        poster.extracted.ott = "Netfilx";
        poster.extracted.psbFee = 120000;
        poster.extracted.includeTax = "Yes";
        poster.extracted.coverage = "Jawa - Bali";
        poster.extracted.promo = "April Ceria";
        poster.extracted.promoStartDate = "1 April 2026";
        poster.extracted.promoEndDate = "28 April 2026";
        poster.extracted.remarks = "";
      }
    });

    return posters;
  }

  const handleRetrieveBulk = async () => {
    if (selectedIds.length === 0) return;
    setIsBulkRetrieving(true);
    try {
      const res = await api.post('/api/posters/retrieve-bulk', { ids: selectedIds });
      const resultsMap = res.data.reduce((acc, curr) => {
        acc[curr.id] = curr.extracted;
        return acc;
      }, {});

      let updated = uploadedPosters.map(p =>
        selectedIds.includes(p.id) ? { ...p, extracted: resultsMap[p.id] } : p
      );
      updated = addDummyInfo(updated);
      setUploadedPosters(updated);
      setSelectedIds([]);
    } catch (err) {
      console.error('Bulk retrieval failed', err);
    } finally {
      setIsBulkRetrieving(false);
    }
  };

  const handleSaveBulk = async () => {
    const readyToSave = uploadedPosters.filter(p => p.extracted && !p.saved);
    if (readyToSave.length === 0) return;

    try {
      const postersToSave = readyToSave.map(p => ({
        id: p.id,
        ...p.extracted,
        includeTax: p.extracted.includeTax === 'Yes' || p.extracted.includeTax === true
      }));

      await api.post('/api/posters/save-bulk', {
        posters: postersToSave
      });

      let updated = uploadedPosters.map(p =>
        (p.extracted && !p.saved) ? { ...p, saved: true } : p
      );
      setUploadedPosters(updated);
      fetchAnalytics();
    } catch (err) {
      console.error('Bulk save failed', err);
    }
  };

  const handleRetrieve = async (id) => {
    setRetrievingId(id);
    try {
      const res = await api.post(`/api/posters/retrieve/${id}`, {});
      let updated = uploadedPosters.map(p =>
        p.id === id ? { ...p, extracted: res.data } : p
      );
      updated = addDummyInfo(updated);
      console.log(updated);
      setUploadedPosters(updated);
    } catch (err) {
      console.error('Retrieval failed', err);
    } finally {
      setRetrievingId(null);
    }
  };

  const handleSave = async (id, data) => {
    try {
      // Map 'Yes'/'No' to Boolean before saving
      const payload = {
        ...data,
        includeTax: data.includeTax === 'Yes' || data.includeTax === true
      };
      
      await api.post(`/api/posters/save/${id}`, payload);
      const updated = uploadedPosters.map(p =>
        p.id === id ? { ...p, saved: true } : p
      );
      setUploadedPosters(updated);
      fetchAnalytics();
    } catch (err) {
      console.error('Save failed', err);
    }
  };

  const handleFieldChange = (posterId, field, value) => {
    setUploadedPosters(prev => prev.map(p => {
      if (p.id === posterId) {
        return {
          ...p,
          extracted: {
            ...p.extracted,
            [field]: value
          },
          saved: false // Mark as unsaved if edited
        };
      }
      return p;
    }));
  };

  const handlePackageChange = (posterId, packageIndex, field, value) => {
    setUploadedPosters(prev => prev.map(p => {
      if (p.id === posterId) {
        const updatedPackages = [...(p.extracted.packages || [])];
        updatedPackages[packageIndex] = {
          ...updatedPackages[packageIndex],
          [field]: value
        };
        return {
          ...p,
          extracted: {
            ...p.extracted,
            packages: updatedPackages
          },
          saved: false // Mark as unsaved if edited
        };
      }
      return p;
    }));
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '10px 20px 40px 20px' }}>

      {/* Analytics Section */}
      <section className="animate-fade-in" style={{ marginBottom: '40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
          <Sparkles size={20} color="var(--accent)" />
          <h2 style={{ fontSize: '20px', fontWeight: '800' }}>Market Pulse</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '25px' }}>

          <div className="glass" style={{ padding: '30px', background: 'white' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <TrendingUp size={16} /> Avg Speed Comparison
              </h3>
            </div>
            {analyticsData ? (
              <div style={{ height: '200px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="provider" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 600 }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                    <Tooltip
                      cursor={{ fill: 'rgba(0,0,0,0.02)' }}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', fontSize: '12px' }}
                    />
                    <Bar dataKey="avgSpeed" radius={[4, 4, 0, 0]} barSize={32}>
                      {analyticsData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[entry.provider] || '#64748b'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div style={{ height: '200px', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'var(--text-dim)', fontSize: '13px' }}>
                Loading market data...
              </div>
            )}
          </div>

          <div className="glass" style={{ padding: '30px', background: 'white', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-dim)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Zap size={16} /> Market Intensity
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {analyticsData?.map(item => (
                <div key={item.provider}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px', fontWeight: '600' }}>
                    <span>{item.provider}</span>
                    <span style={{ color: 'var(--accent)' }}>{item.packageCount} Packages</span>
                  </div>
                  <div style={{ height: '6px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, (item.packageCount / 10) * 100)}%` }}
                      style={{ height: '100%', background: COLORS[item.provider] || 'var(--accent)' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* Upload Section */}
      <section className="glass" style={{ padding: '40px', textAlign: 'center', marginBottom: '40px', border: '2px dashed var(--glass-border)', background: 'rgba(255,255,255,0.5)' }}>
        <h2 style={{ marginBottom: '10px' }}>Upload Competitor Posters</h2>
        <p style={{ color: 'var(--text-dim)', marginBottom: '30px', fontSize: '14px' }}>Analyze price trends and speed offerings with AI</p>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <button
            className="btn-primary"
            onClick={() => document.getElementById('file-upload').click()}
            style={{ padding: '16px 32px', borderRadius: '14px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '10px' }}
          >
            <Upload size={20} /> Select Posters
          </button>
          <input id="file-upload" type="file" multiple onChange={handleFileChange} style={{ display: 'none' }} />
        </div>

        <AnimatePresence>
          {selectedFiles.length > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              style={{ marginTop: '20px' }}
            >
              <p style={{ marginBottom: '15px', fontSize: '14px', fontWeight: '600' }}>{selectedFiles.length} files prepared</p>
              <button className="btn-primary" onClick={handleUpload} disabled={loading} style={{ background: 'var(--text-main)', padding: '10px 24px' }}>
                {loading ? 'Uploading...' : 'Confirm Upload'}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Workflow Section */}
      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '18px', fontWeight: '800' }}>
            <ImageIcon size={20} /> Analysis Workflow
          </h3>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              className="btn-secondary"
              onClick={selectAll}
              style={{ padding: '8px 16px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <CheckSquare size={14} /> Select Unprocessed
            </button>
            <button
              className="btn-primary"
              onClick={handleRetrieveBulk}
              disabled={selectedIds.length === 0 || isBulkRetrieving}
              style={{ padding: '8px 16px', fontSize: '12px', background: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <Play size={14} /> {isBulkRetrieving ? 'Processing...' : `Bulk Extract (${selectedIds.length})`}
            </button>
            <button
              className="btn-primary"
              onClick={handleSaveBulk}
              style={{ padding: '8px 16px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <Database size={14} /> Bulk Save
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <AnimatePresence>
            {uploadedPosters.map((poster) => (
              <motion.div
                key={poster.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  padding: '20px',
                  gap: '20px',
                  background: 'white',
                  border: selectedIds.includes(poster.id) ? '2px solid var(--accent)' : '1px solid var(--glass-border)',
                  transition: 'border 0.2s'
                }}
              >
                <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
                  <div
                    onClick={() => !poster.extracted && toggleSelection(poster.id)}
                    style={{ cursor: poster.extracted ? 'default' : 'pointer' }}
                  >
                    {!poster.extracted ? (
                      selectedIds.includes(poster.id) ? <CheckSquare color="var(--accent)" /> : <Square color="var(--text-dim)" />
                    ) : (
                      <CheckCircle color="#10b981" />
                    )}
                  </div>

                  <div style={{ width: '100px', height: '120px', borderRadius: '12px', overflow: 'hidden', flexShrink: 0, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                    <img src={poster.filePath} alt="Poster" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>

                  <div style={{ flexGrow: 1 }}>
                    {!poster.extracted ? (
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '100%' }}>
                        <div>
                          <p style={{ fontWeight: '700', color: 'var(--text-main)' }}>Awaiting AI Extraction</p>
                          <p style={{ color: 'var(--text-dim)', fontSize: '13px' }}>Upload ID: {poster.id}</p>
                        </div>
                        <button className="btn-secondary" onClick={() => handleRetrieve(poster.id)} disabled={retrievingId === poster.id} style={{ padding: '8px 16px', fontSize: '12px' }}>
                          {retrievingId === poster.id ? 'Analyzing...' : 'Auto-Extract'}
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <h4 style={{ fontWeight: '800', fontSize: '18px' }}>{poster.extracted.provider}</h4>
                              <span style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '4px', background: '#f1f5f9', color: 'var(--text-dim)' }}>EXTRACTED</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '15px' }}>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Provider</label>
                                <input 
                                  value={poster.extracted.provider || ''} 
                                  onChange={(e) => handleFieldChange(poster.id, 'provider', e.target.value)}
                                  className="input-glass"
                                />
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Title</label>
                                <input 
                                  value={poster.extracted.title || ''} 
                                  onChange={(e) => handleFieldChange(poster.id, 'title', e.target.value)}
                                  className="input-glass"
                                />
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Regional</label>
                                <input 
                                  value={poster.extracted.regional || ''} 
                                  onChange={(e) => handleFieldChange(poster.id, 'regional', e.target.value)}
                                  className="input-glass"
                                />
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-dim)', textTransform: 'uppercase' }}>City</label>
                                <input 
                                  value={poster.extracted.city || ''} 
                                  onChange={(e) => handleFieldChange(poster.id, 'city', e.target.value)}
                                  className="input-glass"
                                />
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Lon/Lat</label>
                                <input 
                                  value={poster.extracted.longlat || ''} 
                                  onChange={(e) => handleFieldChange(poster.id, 'longlat', e.target.value)}
                                  className="input-glass"
                                />
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-dim)', textTransform: 'uppercase' }}>OTT Content</label>
                                <input 
                                  value={poster.extracted.ott || ''} 
                                  onChange={(e) => handleFieldChange(poster.id, 'ott', e.target.value)}
                                  className="input-glass"
                                />
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-dim)', textTransform: 'uppercase' }}>PSB Fee</label>
                                <input 
                                  type="number"
                                  value={poster.extracted.psbFee || ''} 
                                  onChange={(e) => handleFieldChange(poster.id, 'psbFee', e.target.value)}
                                  className="input-glass"
                                />
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Include Tax</label>
                                <select 
                                  value={poster.extracted.includeTax === true ? 'Yes' : (poster.extracted.includeTax === false ? 'No' : (poster.extracted.includeTax || 'No'))} 
                                  onChange={(e) => handleFieldChange(poster.id, 'includeTax', e.target.value)}
                                  className="input-glass"
                                  style={{ height: '34px' }}
                                >
                                  <option value="Yes">Yes</option>
                                  <option value="No">No</option>
                                </select>
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Coverage</label>
                                <input 
                                  value={poster.extracted.coverage || ''} 
                                  onChange={(e) => handleFieldChange(poster.id, 'coverage', e.target.value)}
                                  className="input-glass"
                                />
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Promo Detail</label>
                                <input 
                                  value={poster.extracted.promo || ''} 
                                  onChange={(e) => handleFieldChange(poster.id, 'promo', e.target.value)}
                                  className="input-glass"
                                />
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Promo Start-End</label>
                                <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                  <input 
                                    value={poster.extracted.promoStartDate || ''} 
                                    onChange={(e) => handleFieldChange(poster.id, 'promoStartDate', e.target.value)}
                                    className="input-glass"
                                    style={{ flex: 1 }}
                                  />
                                  <span style={{ color: 'var(--text-dim)' }}>-</span>
                                  <input 
                                    value={poster.extracted.promoEndDate || ''} 
                                    onChange={(e) => handleFieldChange(poster.id, 'promoEndDate', e.target.value)}
                                    className="input-glass"
                                    style={{ flex: 1 }}
                                  />
                                </div>
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Remarks</label>
                                <input 
                                  value={poster.extracted.remarks || ''} 
                                  onChange={(e) => handleFieldChange(poster.id, 'remarks', e.target.value)}
                                  className="input-glass"
                                />
                              </div>
                            </div>
                          </div>
                          <div>
                            {poster.saved ? (
                              <div style={{ color: '#10b981', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: '800' }}>
                                <CheckCircle size={16} /> Saved to Registry
                              </div>
                            ) : (
                              <button className="btn-primary" onClick={() => handleSave(poster.id, poster.extracted)} style={{ padding: '8px 20px', fontSize: '13px' }}>
                                Confirm & Save
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Detail Table RESTORED */}
                        <div style={{ background: '#f8fafc', borderRadius: '12px', padding: '16px', marginTop: '10px' }}>
                          <table style={{ width: '100%', fontSize: '13px', borderCollapse: 'collapse' }}>
                            <thead>
                              <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                                <th style={{ textAlign: 'left', padding: '8px', color: 'var(--text-dim)', fontWeight: '600' }}>Package Name</th>
                                <th style={{ textAlign: 'left', padding: '8px', color: 'var(--text-dim)', fontWeight: '600' }}>Speed</th>
                                <th style={{ textAlign: 'right', padding: '8px', color: 'var(--text-dim)', fontWeight: '600' }}>Price</th>
                              </tr>
                            </thead>
                            <tbody>
                              {poster.extracted.packages?.map((pkg, idx) => (
                                <tr key={idx} style={{ borderBottom: idx === poster.extracted.packages.length - 1 ? 'none' : '1px solid #f1f5f9' }}>
                                  <td style={{ padding: '8px' }}>
                                    <input 
                                      value={pkg.packageName || ''} 
                                      onChange={(e) => handlePackageChange(poster.id, idx, 'packageName', e.target.value)}
                                      className="input-glass"
                                      placeholder="Package Name"
                                    />
                                  </td>
                                  <td style={{ padding: '8px' }}>
                                    <input 
                                      value={pkg.speed || ''} 
                                      onChange={(e) => handlePackageChange(poster.id, idx, 'speed', e.target.value)}
                                      className="input-glass"
                                      style={{ width: '100px' }}
                                      placeholder="Speed"
                                    />
                                  </td>
                                  <td style={{ padding: '8px', textAlign: 'right' }}>
                                    <input 
                                      value={pkg.price || ''} 
                                      onChange={(e) => handlePackageChange(poster.id, idx, 'price', e.target.value)}
                                      className="input-glass"
                                      style={{ width: '120px', textAlign: 'right', fontWeight: '700', color: 'var(--accent)' }}
                                      placeholder="Price"
                                    />
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {uploadedPosters.length === 0 && (
            <div className="glass" style={{ textAlign: 'center', padding: '80px 40px', color: 'var(--text-dim)', fontSize: '14px', background: 'white', border: '1px dashed var(--glass-border)' }}>
              <div style={{ marginBottom: '15px' }}><ImageIcon size={48} opacity={0.2} /></div>
              No active analysis sessions. Upload posters above to begin.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
