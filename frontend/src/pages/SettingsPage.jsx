import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { authService } from '../services/api.js';
import { toast } from 'react-toastify';
import { FaUser, FaLock, FaSave } from 'react-icons/fa';

export default function SettingsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [saving, setSaving] = useState(false);

  const [profile, setProfile] = useState({
    username: user?.username || '',
    email: user?.email || '',
    full_name: user?.full_name || '',
    phone: user?.phone || '',
  });

  const [passwords, setPasswords] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });

  const handleProfileUpdate = async () => {
    setSaving(true);
    try {
      await authService.updateProfile(profile);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error updating profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async () => {
    if (passwords.new_password !== passwords.confirm_password) {
      toast.error('New passwords do not match');
      return;
    }
    if (passwords.new_password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setSaving(true);
    try {
      await authService.changePassword({
        current_password: passwords.current_password,
        new_password: passwords.new_password,
      });
      toast.success('Password changed successfully');
      setPasswords({ current_password: '', new_password: '', confirm_password: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error changing password');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h1 className="page-title">Account Settings</h1>

      <div style={{ display: 'flex', gap: 20 }}>
        <div style={{ width: 220, flexShrink: 0 }}>
          <div className="card" style={{ padding: 0 }}>
            <button
              onClick={() => setActiveTab('profile')}
              className="nav-link"
              style={{
                width: '100%',
                textAlign: 'left',
                border: 'none',
                cursor: 'pointer',
                background: activeTab === 'profile' ? 'rgba(0,180,216,0.1)' : 'transparent',
                color: activeTab === 'profile' ? '#00b4d8' : '#333',
                borderRight: activeTab === 'profile' ? '3px solid #00b4d8' : 'none',
                borderRadius: 0,
              }}
            >
              <FaUser /> <span>Edit Profile</span>
            </button>
            <button
              onClick={() => setActiveTab('password')}
              className="nav-link"
              style={{
                width: '100%',
                textAlign: 'left',
                border: 'none',
                cursor: 'pointer',
                background: activeTab === 'password' ? 'rgba(0,180,216,0.1)' : 'transparent',
                color: activeTab === 'password' ? '#00b4d8' : '#333',
                borderRight: activeTab === 'password' ? '3px solid #00b4d8' : 'none',
                borderRadius: 0,
              }}
            >
              <FaLock /> <span>Change Password</span>
            </button>
          </div>
        </div>

        <div style={{ flex: 1 }}>
          {activeTab === 'profile' && (
            <div className="card">
              <div className="card-header">
                <h3 className="card-title"><FaUser style={{ marginRight: 8 }} /> Edit Profile</h3>
              </div>
              <div className="form-group">
                <label>Username</label>
                <input
                  className="form-control"
                  value={profile.username}
                  onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  className="form-control"
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  className="form-control"
                  value={profile.full_name}
                  onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input
                  className="form-control"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                />
              </div>
              <button className="btn btn-primary" onClick={handleProfileUpdate} disabled={saving}>
                <FaSave /> {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          )}

          {activeTab === 'password' && (
            <div className="card">
              <div className="card-header">
                <h3 className="card-title"><FaLock style={{ marginRight: 8 }} /> Change Password</h3>
              </div>
              <div className="form-group">
                <label>Current Password</label>
                <input
                  className="form-control"
                  type="password"
                  value={passwords.current_password}
                  onChange={(e) => setPasswords({ ...passwords, current_password: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>New Password</label>
                <input
                  className="form-control"
                  type="password"
                  value={passwords.new_password}
                  onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Confirm New Password</label>
                <input
                  className="form-control"
                  type="password"
                  value={passwords.confirm_password}
                  onChange={(e) => setPasswords({ ...passwords, confirm_password: e.target.value })}
                />
              </div>
              <button className="btn btn-primary" onClick={handlePasswordChange} disabled={saving}>
                <FaLock /> {saving ? 'Changing...' : 'Change Password'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
