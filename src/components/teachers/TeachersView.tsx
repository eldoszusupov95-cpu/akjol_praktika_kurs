import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { collection, query, onSnapshot, where, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../../firebase';
import { UserProfile } from '../../types';
import { User, Mail, Phone, School, BookOpen, Trash2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';

export function TeachersView() {
  const { t } = useLanguage();
  const { profile } = useAuth();
  const [teachers, setTeachers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'users'), where('role', '==', 'teacher'));
    return onSnapshot(q, (snapshot) => {
      const teachersData = snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile));
      setTeachers(teachersData);
      setLoading(false);
    });
  }, []);

  const handleDeleteTeacher = async (uid: string) => {
    if (window.confirm('Бул мугалимди өчүрүүнү каалайсызбы?')) {
      try {
        await deleteDoc(doc(db, 'users', uid));
      } catch (err) {
        console.error("Error deleting teacher:", err);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">{t('teachers')}</h2>
        <p className="text-sm text-slate-500">{teachers.length} {t('teachers')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {teachers.map((teacher) => (
          <motion.div 
            key={teacher.uid}
            whileHover={{ y: -5 }}
            className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl transition-all group"
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="relative">
                {teacher.photoURL ? (
                  <img 
                    src={teacher.photoURL} 
                    alt={teacher.name} 
                    className="w-16 h-16 rounded-2xl object-cover border-2 border-indigo-50"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                    <User size={32} />
                  </div>
                )}
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 border-2 border-white rounded-full"></div>
              </div>
              <div>
                <h3 className="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">
                  {teacher.fullName || teacher.name}
                </h3>
                <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest">
                  {teacher.subjects?.join(', ') || t('teacher')}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm text-slate-500">
                <Mail size={16} className="text-slate-400" />
                <span className="truncate">{teacher.email}</span>
              </div>
              {teacher.phone && (
                <div className="flex items-center gap-3 text-sm text-slate-500">
                  <Phone size={16} className="text-slate-400" />
                  <span>{teacher.phone}</span>
                </div>
              )}
              <div className="flex items-center gap-3 text-sm text-slate-500">
                <School size={16} className="text-slate-400" />
                <span>{teacher.schoolName || '№11 Мектеп'}</span>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen size={16} className="text-indigo-600" />
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  {teacher.subjects?.length || 0} Предмет
                </span>
              </div>
              <div className="flex items-center gap-2">
                {profile?.role === 'admin' && (
                  <button 
                    onClick={() => handleDeleteTeacher(teacher.uid)}
                    className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                    title="Өчүрүү"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
                <button className="text-xs font-bold text-indigo-600 hover:underline">
                  Профиль
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
