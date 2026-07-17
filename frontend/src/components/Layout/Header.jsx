import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { notificationService } from '../../services/api.js';
import { FaBell, FaBars } from 'react-icons/fa';

export default function Header({ onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchCount = () => {
      notificationService.getUnreadCount()
        .then((res) => setUnreadCount(res.data.data.count))
        .catch(() => {});
    };
    fetchCount();
    const interval = setInterval(fetchCount, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user?.full_name?.split(' ').map(n => n[0]).join('').substring(0, 2) || 'U';

  return (
    <header className="header">
      <div className="header-left">
        <button onClick={onMenuClick} className="btn btn-sm" style={{ background: 'none', border: 'none', fontSize: '1.3rem', cursor: 'pointer' }}>
          <FaBars />
        </button>
      </div>
      <div className="header-right">
        <div className="notification-badge" onClick={() => navigate('/notifications')}>
          <FaBell />
          {unreadCount > 0 && <span className="badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
        </div>
        <div className="user-info" onClick={handleLogout}>
          <div className="user-avatar">{initials}</div>
          <div>
            <div className="user-name">{user?.full_name}</div>
            <div className="user-role">{user?.role}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
