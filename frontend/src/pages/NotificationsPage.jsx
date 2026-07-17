import React, { useState, useEffect } from 'react';
import { notificationService } from '../services/api';
import { toast } from 'react-toastify';
import { FaBell, FaCheck, FaCheckDouble } from 'react-icons/fa';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [unreadOnly, setUnreadOnly] = useState(false);

  const loadNotifications = (page = 1) => {
    setLoading(true);
    notificationService.list({ page, per_page: 20, unread_only: unreadOnly }).then((res) => {
      setNotifications(res.data.data.items);
      setPagination(res.data.data);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { loadNotifications(); }, [unreadOnly]);

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markRead(id);
      setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch {
      toast.error('Error marking notification');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllRead();
      setNotifications(notifications.map(n => ({ ...n, is_read: true })));
      toast.success('All notifications marked as read');
    } catch {
      toast.error('Error');
    }
  };

  const getPriorityStyle = (priority) => {
    const styles = {
      low: { borderLeft: '4px solid #6c757d' },
      medium: { borderLeft: '4px solid #f39c12' },
      high: { borderLeft: '4px solid #e74c3c' },
      critical: { borderLeft: '4px solid #e74c3c', background: 'rgba(231,76,60,0.03)' },
    };
    return styles[priority] || {};
  };

  const getTypeIcon = (type) => {
    const icons = {
      overflow: '🔴',
      route_update: '📍',
      maintenance: '🔧',
      alert: '⚠️',
      info: 'ℹ️',
    };
    return icons[type] || '📌';
  };

  return (
    <div>
      <h1 className="page-title">Notifications</h1>
      <div className="toolbar">
        <div className="toolbar-filters">
          <button className={`btn ${!unreadOnly ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setUnreadOnly(false)}>All</button>
          <button className={`btn ${unreadOnly ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setUnreadOnly(true)}>Unread</button>
        </div>
        <button className="btn btn-success" onClick={handleMarkAllRead}><FaCheckDouble /> Mark All Read</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {loading ? (
          <div className="spinner" />
        ) : notifications.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 40 }}>
            <FaBell style={{ fontSize: 40, color: '#ddd', marginBottom: 12 }} />
            <p>No notifications</p>
          </div>
        ) : notifications.map((n) => (
          <div
            key={n.id}
            className="card"
            style={{
              ...getPriorityStyle(n.priority),
              opacity: n.is_read ? 0.6 : 1,
              cursor: 'pointer',
            }}
            onClick={() => !n.is_read && handleMarkRead(n.id)}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', gap: 12 }}>
                <span style={{ fontSize: '1.2rem' }}>{getTypeIcon(n.notification_type)}</span>
                <div>
                  <h4 style={{ fontSize: '0.9rem', marginBottom: 4 }}>{n.title}</h4>
                  <p style={{ fontSize: '0.8rem', color: '#666' }}>{n.message}</p>
                  <p style={{ fontSize: '0.7rem', color: '#999', marginTop: 6 }}>{n.created_at}</p>
                </div>
              </div>
              <div>
                <span className={`badge-status badge-${n.priority}`}>{n.priority}</span>
                {!n.is_read && (
                  <span className="badge-status" style={{ marginLeft: 6, background: '#00b4d8', color: 'white' }}>new</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {pagination.pages > 1 && (
        <div style={{ padding: '16px 0', display: 'flex', justifyContent: 'center', gap: 8 }}>
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
            <button key={p} className={`btn btn-sm ${p === pagination.current_page ? 'btn-primary' : 'btn-secondary'}`} onClick={() => loadNotifications(p)}>
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
