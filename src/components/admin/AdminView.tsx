import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { collection, query, onSnapshot, doc, updateDoc, deleteDoc, writeBatch, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import { useLanguage } from '../../context/LanguageContext';
import { UserProfile, UserRole } from '../../types';
import { Shield, User, GraduationCap, Check, X, Search, Edit2, Trash2, Save, Database, Loader2 } from 'lucide-react';
import { seedDatabase } from '../../services/seedService';

export function AdminView() {
  const { t } = useLanguage();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    role: '' as UserRole,
    classId: ''
  });

  useEffect(() => {
    const q = query(collection(db, 'users'));
    return onSnapshot(q, (snapshot) => {
      const usersData = snapshot.docs.map(doc => doc.data() as UserProfile);
      setUsers(usersData);
      setLoading(false);
    });
  }, []);

  const handleSeedData = async () => {
    if (!window.confirm('Системаны тесттик маалыматтар менен толтурууну каалайсызбы? (40 мугалим жана ар бир класска 15 окуучу кошулат)')) return;
    
    setIsSeeding(true);
    try {
      await seedDatabase();
      alert('Маалыматтар ийгиликтүү кошулду!');
    } catch (err) {
      console.error("Error seeding data:", err);
      alert('Ката кетти: ' + (err as Error).message);
    } finally {
      setIsSeeding(false);
    }
  };

  const startEditing = (user: UserProfile) => {
    setEditingUser(user);
    setEditForm({
      name: user.name || '',
      role: user.role,
      classId: user.classId || ''
    });
  };

  const handleSave = async () => {
    if (!editingUser) return;
    try {
      await updateDoc(doc(db, 'users', editingUser.uid), {
        name: editForm.name,
        role: editForm.role,
        classId: editForm.classId
      });
      setEditingUser(null);
    } catch (error) {
      console.error("Error updating user:", error);
    }
  };

  const handleDelete = async (uid: string) => {
    if (window.confirm('Бул колдонуучуну өчүрүүнү каалайсызбы?')) {
      try {
        await deleteDoc(doc(db, 'users', uid));
      } catch (error) {
        console.error("Error deleting user:", error);
      }
    }
  };

  const filteredUsers = users.filter(u => 
    u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.classId?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="bg-white p-6 rounded-[40px] border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h3 className="text-2xl font-black text-slate-800 tracking-tight">Колдонуучуларды башкаруу</h3>
            <p className="text-sm text-slate-400 font-bold uppercase tracking-widest mt-1">Системадагы бардык колдонуучулар</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-4">
            <button 
              onClick={handleSeedData}
              disabled={isSeeding}
              className="flex items-center gap-2 px-4 py-3 bg-amber-50 text-amber-600 rounded-2xl font-black text-sm hover:bg-amber-100 transition-all border border-amber-100 disabled:opacity-50"
            >
              {isSeeding ? <Loader2 size={18} className="animate-spin" /> : <Database size={18} />}
              Маалыматтарды кошуу
            </button>
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
              <input 
                type="text" 
                placeholder="Издөө (аты, email, класс)..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-11 pr-4 py-3 bg-slate-50 border-none rounded-2xl text-sm w-full md:w-64 focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium"
              />
            </div>
            <div className="bg-indigo-50 px-4 py-3 rounded-2xl border border-indigo-100 flex items-center gap-2">
              <User size={16} className="text-indigo-600" />
              <span className="text-indigo-600 font-black text-sm">{users.length}</span>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto -mx-6 sm:mx-0">
          <table className="w-full text-left min-w-[800px]">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="px-6 pb-4 font-bold text-slate-400 uppercase text-[10px] tracking-widest">Колдонуучу</th>
                <th className="px-6 pb-4 font-bold text-slate-400 uppercase text-[10px] tracking-widest">Класс</th>
                <th className="px-6 pb-4 font-bold text-slate-400 uppercase text-[10px] tracking-widest">Ролу</th>
                <th className="px-6 pb-4 font-bold text-slate-400 uppercase text-[10px] tracking-widest text-right">Аракеттер</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredUsers.map(u => (
                <tr key={u.uid} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-50 to-indigo-100 text-indigo-600 flex items-center justify-center font-black text-lg uppercase shadow-sm">
                        {u.name?.[0]}
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-800">{u.name}</p>
                        <p className="text-xs text-slate-400 font-medium">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-sm font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-lg">
                      {u.classId || '—'}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1.5 ${
                      u.role === 'admin' ? 'bg-rose-100 text-rose-600' :
                      u.role === 'teacher' ? 'bg-indigo-100 text-indigo-600' :
                      u.role === 'student' ? 'bg-emerald-100 text-emerald-600' :
                      'bg-amber-100 text-amber-600'
                    }`}>
                      {u.role === 'admin' && <Shield size={10} />}
                      {u.role === 'teacher' && <User size={10} />}
                      {u.role === 'student' && <GraduationCap size={10} />}
                      {t(u.role)}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                      <button 
                        onClick={() => startEditing(u)}
                        className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                        title="Өзгөртүү"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => handleDelete(u.uid)}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                        title="Өчүрүү"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {editingUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-md rounded-[40px] p-8 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-black text-slate-800">Маалыматты өзгөртүү</h3>
                <button onClick={() => setEditingUser(null)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-xl transition-all">
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Аты-жөнү</label>
                  <input 
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                    className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Ролу</label>
                  <select 
                    value={editForm.role}
                    onChange={(e) => setEditForm({...editForm, role: e.target.value as UserRole})}
                    className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
                  >
                    <option value="admin">Админ</option>
                    <option value="teacher">Мугалим</option>
                    <option value="student">Окуучу</option>
                    <option value="parent">Ата-эне</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Класс (окуучулар үчүн)</label>
                  <input 
                    type="text"
                    value={editForm.classId}
                    placeholder="Мисалы: 11-А"
                    onChange={(e) => setEditForm({...editForm, classId: e.target.value})}
                    className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
                  />
                </div>

                <div className="pt-4 flex gap-3">
                  <button 
                    onClick={() => setEditingUser(null)}
                    className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-sm hover:bg-slate-200 transition-all"
                  >
                    Жокко чыгаруу
                  </button>
                  <button 
                    onClick={handleSave}
                    className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-black text-sm shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
                  >
                    <Save size={18} />
                    Сактоо
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
