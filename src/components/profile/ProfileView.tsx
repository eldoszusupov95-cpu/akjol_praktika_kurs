import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { User, Mail, Shield, Lock, Phone, School, Save, AlertCircle, CheckCircle } from 'lucide-react';
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { auth, db } from '../../firebase';
import { doc, updateDoc } from 'firebase/firestore';

export function ProfileView() {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [bio, setBio] = useState(profile?.bio || '');
  
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passError, setPassError] = useState('');
  const [passSuccess, setPassSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setIsSubmitting(true);
    try {
      const userDoc = doc(db, 'users', profile.uid);
      await updateDoc(userDoc, {
        fullName,
        phone,
        bio
      });
      setIsEditing(false);
    } catch (err) {
      console.error("Profile update error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError('');
    setPassSuccess('');
    if (!auth.currentUser || !auth.currentUser.email) return;

    setIsSubmitting(true);
    try {
      const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
      await reauthenticateWithCredential(auth.currentUser, credential);
      await updatePassword(auth.currentUser, newPassword);
      setPassSuccess(t('success'));
      setCurrentPassword('');
      setNewPassword('');
    } catch (err: any) {
      console.error("Password change error:", err);
      setPassError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-8"
    >
      <div className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-slate-100 border border-slate-100">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          <div className="relative">
            <div className="w-32 h-32 rounded-[2rem] bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-4xl font-bold shadow-2xl shadow-indigo-200">
              {profile?.name?.charAt(0)}
            </div>
            <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-white rounded-2xl shadow-lg flex items-center justify-center text-indigo-600 border border-slate-50">
              <Shield size={20} />
            </div>
          </div>

          <div className="flex-1 space-y-4 w-full">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-slate-800">{profile?.fullName || profile?.name}</h2>
                <p className="text-indigo-600 font-bold uppercase tracking-widest text-xs mt-1">{profile?.role} • {profile?.classId || 'Мектеп'}</p>
              </div>
              <button 
                onClick={() => setIsEditing(!isEditing)}
                className="px-6 py-2 bg-slate-50 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-100 transition-all"
              >
                {isEditing ? t('cancel') : t('edit')}
              </button>
            </div>

            {isEditing ? (
              <form onSubmit={handleUpdateProfile} className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('fullName')}</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('phone')}</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div className="md:col-span-2 space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('bio')}</label>
                  <textarea 
                    className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 min-h-[100px]"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                  />
                </div>
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="md:col-span-2 py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
                >
                  <Save size={18} />
                  {t('save')}
                </button>
              </form>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl">
                  <Mail className="text-indigo-600" size={20} />
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('email')}</p>
                    <p className="text-sm font-bold text-slate-700">{profile?.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl">
                  <Phone className="text-indigo-600" size={20} />
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('phone')}</p>
                    <p className="text-sm font-bold text-slate-700">{profile?.phone || '—'}</p>
                  </div>
                </div>
                <div className="md:col-span-2 flex items-start gap-4 p-4 bg-slate-50 rounded-2xl">
                  <User className="text-indigo-600 mt-1" size={20} />
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('bio')}</p>
                    <p className="text-sm text-slate-600 leading-relaxed">{profile?.bio || 'Маалымат жок...'}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-slate-100 border border-slate-100">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-600">
            <Lock size={24} />
          </div>
          <h3 className="text-xl font-bold text-slate-800">{t('changePassword')}</h3>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('currentPassword')}</label>
            <input 
              type="password" 
              required
              className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('newPassword')}</label>
            <input 
              type="password" 
              required
              className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>

          {passError && (
            <div className="flex items-center gap-2 text-rose-500 text-xs font-bold bg-rose-50 p-3 rounded-xl">
              <AlertCircle size={14} />
              {passError}
            </div>
          )}
          {passSuccess && (
            <div className="flex items-center gap-2 text-green-500 text-xs font-bold bg-green-50 p-3 rounded-xl">
              <CheckCircle size={14} />
              {passSuccess}
            </div>
          )}

          <button 
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 bg-slate-800 text-white rounded-2xl font-bold shadow-lg shadow-slate-100 hover:bg-slate-900 transition-all flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              t('update')
            )}
          </button>
        </form>
      </div>
    </motion.div>
  );
}
