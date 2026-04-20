import React, { useState, useEffect } from 'react';
import api from '../utils/axiosConfig';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, ChevronRight, Package as PackageIcon, ExternalLink, Trash2, 
  CheckSquare, Square, X, AlertTriangle, MapPin, Activity, Tag, Globe, 
  Percent, MessageSquare 
} from 'lucide-react';

const Gallery = () => {
  const [groupedPosters, setGroupedPosters] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedPoster, setSelectedPoster] = useState(null);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchPosters = async () => {
    try {
      const res = await api.get('/api/posters/list');
      setGroupedPosters(res.data);
    } catch (err) {
      console.error('Fetch failed', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosters();
  }, []);

  const toggleSelect = (id, e) => {
    e.stopPropagation();
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleSelectAll = () => {
    const allIds = Object.values(groupedPosters).flat().map(p => p.id);
    if (selectedIds.size === allIds.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(allIds));
    }
  };

  const handleDeleteSelected = async () => {
    setIsDeleting(true);
    try {
      await api.post('/api/posters/delete-bulk', { ids: Array.from(selectedIds) });
      setSelectedIds(new Set());
      setShowDeleteConfirm(false);
      fetchPosters();
    } catch (err) {
      console.error('Delete failed', err);
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '100px' }}>Loading archive...</div>;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px', paddingBottom: '120px' }}>
      <header style={{ marginBottom: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: '700' }}>Poster Archive</h1>
          <p style={{ color: 'var(--text-dim)', marginTop: '4px' }}>Competition monitoring history records</p>
        </div>
        {Object.keys(groupedPosters).length > 0 && (
          <button
            className="btn-secondary"
            onClick={handleSelectAll}
            style={{ fontSize: '13px', padding: '8px 16px' }}
          >
            {selectedIds.size === Object.values(groupedPosters).flat().length ? 'Deselect All' : 'Select All Items'}
          </button>
        )}
      </header>

      {Object.keys(groupedPosters).length === 0 ? (
        <div className="glass" style={{ padding: '80px', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-dim)' }}>No posters archived yet.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '50px' }}>
          {Object.entries(groupedPosters).map(([date, posters]) => (
            <div key={date}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '24px' }}>
                <div style={{ padding: '6px 14px', borderRadius: '8px', background: '#f1f5f9', color: '#475569', fontSize: '11px', fontWeight: '800', letterSpacing: '0.5px' }}>
                  {date}
                </div>
                <div style={{ flexGrow: 1, height: '1px', background: 'var(--glass-border)' }}></div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '25px' }}>
                {posters.map((poster) => {
                  const isSelected = selectedIds.has(poster.id);
                  return (
                    <motion.div
                      key={poster.id}
                      whileHover={{ scale: 1.01 }}
                      className={`glass glass-hover ${isSelected ? 'selected-card' : ''}`}
                      style={{
                        overflow: 'hidden',
                        cursor: 'pointer',
                        position: 'relative',
                        border: isSelected ? '2px solid var(--accent)' : '1px solid var(--glass-border)'
                      }}
                      onClick={() => setSelectedPoster(poster)}
                    >
                      {/* Selection Overlay */}
                      <div
                        onClick={(e) => toggleSelect(poster.id, e)}
                        style={{
                          position: 'absolute',
                          top: '12px',
                          left: '12px',
                          zIndex: 10,
                          width: '24px',
                          height: '24px',
                          borderRadius: '6px',
                          background: isSelected ? 'var(--accent)' : 'rgba(0,0,0,0.3)',
                          backdropFilter: 'blur(4px)',
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          border: '1px solid rgba(255,255,255,0.2)',
                          transition: 'all 0.2s'
                        }}
                      >
                        {isSelected && <CheckSquare size={16} color="white" />}
                      </div>

                      <div style={{ height: '350px', position: 'relative' }}>
                        <img src={poster.filePath} alt="Poster" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '20px', background: 'linear-gradient(to top, rgba(0,0,0,0.85), transparent)' }}>
                          <div style={{ fontSize: '16px', fontWeight: '700', color: 'white' }}>{poster.provider || 'Unanalyzed'}</div>
                          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', marginTop: '4px' }}>{poster.title || 'Click to view details'}</div>
                          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', marginTop: '4px' }}>{poster.regional}</div>
                          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', marginTop: '4px' }}>{poster.longlat}</div>
                          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', marginTop: '4px' }}>{poster.city}</div>
                          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', marginTop: '4px' }}>{poster.ott}</div>
                          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', marginTop: '4px' }}>{poster.psbFee}</div>
                          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', marginTop: '4px' }}>Tax: {poster.includeTax === true ? 'Yes' : (poster.includeTax === false ? 'No' : (poster.includeTax || 'No'))}</div>
                          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', marginTop: '4px' }}>{poster.coverage}</div>
                          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', marginTop: '4px' }}>{poster.promo}</div>
                          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', marginTop: '4px' }}>{poster.promoStartDate} - {poster.promoEndDate}</div>
                          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', marginTop: '4px' }}>{poster.uploadDate}</div>

                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bulk Action Bar */}
      <AnimatePresence>
        {selectedIds.size > 0 && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="glass"
            style={{
              position: 'fixed',
              bottom: '30px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '100%',
              maxWidth: '600px',
              padding: '16px 24px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: '#0f172a',
              color: 'white',
              boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
              zIndex: 1001,
              borderRadius: '20px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <button
                onClick={() => setSelectedIds(new Set())}
                style={{ background: 'rgba(255,255,255,0.1)', color: 'white', padding: '6px', borderRadius: '50%' }}
              >
                <X size={16} />
              </button>
              <div style={{ fontSize: '15px', fontWeight: '600' }}>
                {selectedIds.size} {selectedIds.size === 1 ? 'item' : 'items'} selected
              </div>
            </div>

            <button
              className="btn-primary"
              onClick={() => setShowDeleteConfirm(true)}
              style={{ padding: '10px 24px', background: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Trash2 size={18} /> Delete Archive
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Custom Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, zIndex: 2000, background: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(10px)', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px' }}
            onClick={() => setShowDeleteConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="glass"
              style={{ maxWidth: '450px', width: '100%', padding: '40px', background: 'white', textAlign: 'center' }}
              onClick={e => e.stopPropagation()}
            >
              <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(225, 29, 72, 0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 24px' }}>
                <AlertTriangle size={40} color="var(--accent)" />
              </div>
              <h3 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '12px', color: '#0f172a' }}>Confirm Deletion</h3>
              <p style={{ color: 'var(--text-dim)', lineHeight: '1.6', marginBottom: '32px' }}>
                You are about to permanently delete <strong style={{ color: 'var(--accent)' }}>{selectedIds.size}</strong> archived posters. This action cannot be undone.
              </p>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  className="btn-secondary"
                  style={{ flex: 1, padding: '12px' }}
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={isDeleting}
                >
                  Cancel
                </button>
                <button
                  className="btn-primary"
                  style={{ flex: 1, padding: '12px', background: 'var(--accent)' }}
                  onClick={handleDeleteSelected}
                  disabled={isDeleting}
                >
                  {isDeleting ? 'Deleting...' : 'Yes, Delete All'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedPoster && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-overlay"
            style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px' }}
            onClick={() => setSelectedPoster(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="glass"
              style={{ maxWidth: '950px', width: '100%', maxHeight: '90vh', overflow: 'auto', display: 'flex', gap: '40px', padding: '40px', background: 'white' }}
              onClick={e => e.stopPropagation()}
            >
              <div style={{ width: '450px', flexShrink: 0 }}>
                <img src={selectedPoster.filePath} alt="Poster" style={{ width: '100%', borderRadius: '16px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }} />
              </div>

              <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '30px' }}>
                  <div style={{ flexGrow: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                      <h2 style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-0.5px', margin: 0 }}>{selectedPoster.provider || 'Unanalyzed'}</h2>
                      <span style={{ 
                        padding: '4px 10px', 
                        borderRadius: '6px', 
                        background: '#f1f5f9', 
                        color: '#64748b', 
                        fontSize: '11px', 
                        fontWeight: '700',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}>
                        {selectedPoster.regional || 'Archive'}
                      </span>
                    </div>
                    <p style={{ color: 'var(--text-dim)', fontSize: '15px', margin: 0 }}>{selectedPoster.title}</p>
                  </div>
                  <button 
                    onClick={() => setSelectedPoster(null)} 
                    className="btn-secondary" 
                    style={{ width: '40px', height: '40px', borderRadius: '50%', padding: 0, display: 'flex', justifyContent: 'center', alignItems: 'center' }}
                  >
                    <X size={20} />
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px', marginBottom: '40px' }}>
                  {/* Location Group */}
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(37, 99, 235, 0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center', flexShrink: 0 }}>
                      <MapPin size={18} color="#2563eb" />
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Location</div>
                      <div style={{ fontSize: '14px', fontWeight: '600' }}>{selectedPoster.city || '-'}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-dim)' }}>{selectedPoster.longlat}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '12px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(147, 51, 234, 0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center', flexShrink: 0 }}>
                      <Globe size={18} color="#9333ea" />
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Coverage</div>
                      <div style={{ fontSize: '14px', fontWeight: '600' }}>{selectedPoster.coverage || '-'}</div>
                    </div>
                  </div>

                  {/* Promo Group */}
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(225, 29, 72, 0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center', flexShrink: 0 }}>
                      <Tag size={18} color="#e11d48" />
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Promo</div>
                      <div style={{ fontSize: '14px', fontWeight: '600' }}>{selectedPoster.promo || 'No Active Promo'}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-dim)' }}>Valid: {selectedPoster.promoStartDate} - {selectedPoster.promoEndDate}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '12px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center', flexShrink: 0 }}>
                      <Percent size={18} color="#10b981" />
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Fee & Tax</div>
                      <div style={{ fontSize: '14px', fontWeight: '600' }}>PSB: {selectedPoster.psbFee || '-'}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-dim)' }}>Include Tax: {selectedPoster.includeTax === true ? 'Yes' : (selectedPoster.includeTax === false ? 'No' : (selectedPoster.includeTax || 'No'))}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '12px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center', flexShrink: 0 }}>
                      <Activity size={18} color="#f59e0b" />
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-dim)', textTransform: 'uppercase' }}>OTT Content</div>
                      <div style={{ fontSize: '14px', fontWeight: '600' }}>{selectedPoster.ott || 'None'}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '12px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(71, 85, 105, 0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center', flexShrink: 0 }}>
                      <MessageSquare size={18} color="#475569" />
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Remarks</div>
                      <div style={{ fontSize: '14px', fontWeight: '600' }}>{selectedPoster.remarks || '-'}</div>
                    </div>
                  </div>
                </div>

                <div style={{ flexGrow: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
                  <h4 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', color: '#1e293b', fontSize: '16px', fontWeight: '700' }}>
                    <PackageIcon size={20} /> Competitive Packages
                  </h4>
                  <div style={{ 
                    display: 'flex', 
                    flexDirection: 'column', 
                    gap: '12px', 
                    overflowY: 'auto', 
                    paddingRight: '8px',
                    maxHeight: '300px'
                  }}>
                    {selectedPoster.packages && selectedPoster.packages.length > 0 ? (
                      selectedPoster.packages.map((pkg, idx) => (
                        <div key={idx} className="glass" style={{ 
                          padding: '16px 20px', 
                          background: '#f8fafc', 
                          border: '1px solid #e2e8f0',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}>
                          <div>
                            <div style={{ fontWeight: '700', fontSize: '16px', color: '#0f172a' }}>{pkg.packageName}</div>
                            <div style={{ fontSize: '13px', color: 'var(--text-dim)', marginTop: '2px' }}>
                              Speed: <span style={{ color: 'var(--text-main)', fontWeight: '600' }}>{pkg.speed}</span>
                            </div>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ color: 'var(--accent)', fontWeight: '800', fontSize: '18px' }}>{pkg.price}</div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p style={{ color: 'var(--text-dim)', padding: '20px', background: '#f8fafc', borderRadius: '12px', fontSize: '13px', textAlign: 'center' }}>
                        No package information extracted.
                      </p>
                    )}
                  </div>
                </div>

                <div style={{ 
                  marginTop: '30px', 
                  padding: '12px 20px', 
                  background: '#f1f5f9', 
                  borderRadius: '12px', 
                  fontSize: '12px', 
                  color: '#64748b',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Calendar size={14} /> Archived on {selectedPoster.uploadDate}
                  </div>
                  <div>ID: {selectedPoster.id.substring(0, 8)}...</div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Gallery;
