import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { FaTachometerAlt, FaRecycle, FaTruck, FaUsers, FaRoute, FaMapMarkedAlt, FaBrain, FaBell, FaChartBar, FaSignOutAlt, FaCog } from 'react-icons/fa';

const navItems = [
  { to: '/', icon: <FaTachometerAlt />, label: 'Dashboard' },
  { to: '/bins', icon: <FaRecycle />, label: 'Waste Bins' },
  { to: '/trucks', icon: <FaTruck />, label: 'Trucks' },
  { to: '/drivers', icon: <FaUsers />, label: 'Drivers' },
  { to: '/routes', icon: <FaRoute />, label: 'Routes' },
  { to: '/map', icon: <FaMapMarkedAlt />, label: 'Live Map' },
  { to: '/predictions', icon: <FaBrain />, label: 'AI Predictions' },
  { to: '/notifications', icon: <FaBell />, label: 'Notifications' },
  { to: '/reports', icon: <FaChartBar />, label: 'Reports' },
];

export default function Sidebar({ open, onClose }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {open && <div className="modal-overlay" onClick={onClose} style={{ display: 'block' }} />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <h2>Smart Waste</h2>
          <p>AI Collection Optimizer</p>
        </div>
        <nav className="sidebar-nav">
          <div className="nav-section-title">Main Menu</div>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
          <div className="nav-section-title" style={{ marginTop: 20 }}>Account</div>
          <NavLink to="/settings" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={onClose}>
            <FaCog />
            <span>Settings</span>
          </NavLink>
          <button className="nav-link" onClick={handleLogout} style={{ width: '100%', border: 'none', cursor: 'pointer', background: 'none' }}>
            <FaSignOutAlt />
            <span>Logout</span>
          </button>
        </nav>
      </aside>
    </>
  );
}
