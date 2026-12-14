import React, { useState, useEffect } from 'react';
import { User, Lock, Sparkles, Save, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import apiClient, { changePassword } from '../api/apiClient';
import { validatePasswordStrength } from '../utils/validation';
import Toast from '../components/common/Toast';

const INTEREST_OPTIONS = [
  'Web Development',
  'Artificial Intelligence',
  'Cybersecurity',
  'Robotics',
  'Competitive Programming',
  'Design',
  'Entrepreneurship',
  'Hackathons',
  'Workshops',
  'Cultural Activities',
  'Sports',
];

const ProfileSettingsPage = () => {
  const { user } = useAuth();
  const [interests, setInterests] = useState([]);
  const [savingInterests, setSavingInterests] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'info' });

  useEffect(() => {
    const loadInterests = async () => {
      try {
        const res = await apiClient.get('/auth/interests');
        setInterests(res.data.data || []);
      } catch {}
    };
    loadInterests();
  }, []);

  const toggleInterest = (item) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleSaveInterests = async () => {
    try {
      setSavingInterests(true);
      await apiClient.put('/auth/interests', { interests });
      setToast({ message: 'Event interests updated successfully.', type: 'success' });
    } catch (err) {
      setToast({ message: err.message || 'Failed to save interests.', type: 'error' });
    } finally {
      setSavingInterests(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    const strengthErr = validatePasswordStrength(newPassword);
    if (strengthErr) {
      setToast({ message: strengthErr, type: 'error' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setToast({ message: 'New passwords do not match.', type: 'error' });
      return;
    }

    try {
      setSavingPassword(true);
      await changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setToast({ message: 'Password updated successfully.', type: 'success' });
    } catch (err) {
      setToast({ message: err.message || 'Failed to update password.', type: 'error' });
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="min-h-screen pb-20 bg-[#F8FAFC]">
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'info' })}
      />

      <section className="bg-white border-b border-slate-200 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-1">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <ShieldCheck className="w-7 h-7 text-indigo-600" />
            <span>Account & Security Settings</span>
          </h1>
          <p className="text-sm text-slate-500">
            Manage your campus profile, recommendation interests, and account password.
          </p>
        </div>
      </section>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-6">
        {/* Profile Summary */}
        <div className="clean-card p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
            <User className="w-4 h-4 text-indigo-600" />
            <span>Profile Overview</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-slate-500 block">Full Name</span>
              <span className="font-bold text-slate-900">{user?.name}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Email Address</span>
              <span className="font-mono text-slate-900">{user?.email}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Role</span>
              <span className="font-bold uppercase text-indigo-700">{user?.role}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Department</span>
              <span className="font-semibold text-slate-800">{user?.department || 'General'}</span>
            </div>
          </div>
        </div>

        {/* Recommendation Interests */}
        <div className="clean-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>Event Recommendation Interests</span>
            </div>
            <button
              type="button"
              onClick={handleSaveInterests}
              disabled={savingInterests}
              className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savingInterests ? 'Saving...' : 'Save Interests'}</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {INTEREST_OPTIONS.map((item) => {
              const selected = interests.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleInterest(item)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                    selected
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        {/* Password Update */}
        <form onSubmit={handlePasswordSubmit} className="clean-card p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
            <Lock className="w-4 h-4 text-indigo-600" />
            <span>Change Password</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Current Password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">New Password</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Confirm Password</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingPassword}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold transition"
            >
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default ProfileSettingsPage;

