import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  LogOut, User as UserIcon, MapPin, 
  UploadCloud, Images, PieChart, Activity 
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';

const Header = () => {
  const { user, logout } = useAuth();

  if (!user) return null;

  const navItems = [
    { name: 'Uploader', path: '/', icon: <UploadCloud size={18} /> },
    { name: 'Gallery', path: '/gallery', icon: <Images size={18} /> },
    { name: 'Insights', path: '/insights', icon: <PieChart size={18} /> },
  ];

  return (
    <header className="glass" style={{ 
      margin: '20px 20px 0 20px', 
      padding: '12px 24px', 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center', 
      position: 'sticky', 
      top: '20px', 
      zIndex: 100,
      boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
      border: '1px solid rgba(255,255,255,0.7)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '40px' }}>
        <NavLink to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ 
            width: '32px', 
            height: '32px', 
            borderRadius: '8px', 
            background: 'var(--accent)', 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center',
            boxShadow: '0 4px 10px var(--accent-glow)'
          }}>
            <Activity size={18} color="white" />
          </div>
          <div style={{ 
            color: 'var(--text-main)', 
            fontWeight: '800', 
            fontSize: '18px', 
            letterSpacing: '-0.5px',
            display: 'flex',
            alignItems: 'center'
          }}>
            FBB<span style={{ color: 'var(--accent)' }}>INSIGHTS</span>
          </div>
        </NavLink>

        <nav style={{ display: 'flex', gap: '8px' }}>
          {navItems.map((item) => (
            <NavLink 
              key={item.path} 
              to={item.path} 
              style={({ isActive }) => ({
                textDecoration: 'none',
                padding: '8px 16px',
                borderRadius: '10px',
                fontSize: '14px',
                fontWeight: '600',
                color: isActive ? 'var(--accent)' : 'var(--text-dim)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                position: 'relative',
                transition: 'all 0.2s ease'
              })}
            >
              {({ isActive }) => (
                <>
                  {/* Active Background Pill */}
                  {isActive && (
                    <motion.div 
                      layoutId="nav-bg"
                      style={{ 
                        position: 'absolute', 
                        inset: 0, 
                        background: 'var(--accent-glow)', 
                        borderRadius: '10px',
                        zIndex: -1
                      }} 
                      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                    />
                  )}
                  {item.icon}
                  {item.name}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '12px', 
          paddingRight: '20px',
          borderRight: '1px solid var(--glass-border)'
        }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-main)' }}>{user.fullName}</div>
            <div style={{ fontSize: '11px', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px' }}>
              <MapPin size={10} /> {user.area}
            </div>
          </div>
          <div style={{ 
            width: '36px', 
            height: '36px', 
            borderRadius: '10px', 
            background: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)', 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center',
            border: '1px solid rgba(0,0,0,0.05)'
          }}>
            <UserIcon size={18} color="var(--text-dim)" />
          </div>
        </div>
        
        <button 
          onClick={logout} 
          className="btn-ghost"
          style={{ 
            background: 'transparent', 
            color: 'var(--text-dim)', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '6px', 
            fontSize: '13px',
            padding: '8px'
          }}
        >
          <LogOut size={16} />
        </button>
      </div>
    </header>
  );
};

export default Header;
