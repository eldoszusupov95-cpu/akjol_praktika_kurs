import React, { useState } from 'react';
import { motion } from 'motion/react';
import { GraduationCap, Mail, Lock, User, Shield, AlertCircle } from 'lucide-react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile 
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../../firebase';
import { useLanguage } from '../../context/LanguageContext';
import { UserRole, Language } from '../../types';

const MOCK_API_URL = 'https://69a0082c3188b0b1d5378674.mockapi.io/eldos/eeee';

interface LoginViewProps {
  isLogin: boolean;
  setIsLogin: (v: boolean) => void;
}

export function LoginView({ isLogin, setIsLogin }: LoginViewProps) {
  const { t, language, setLanguage } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [classId, setClassId] = useState('11-А');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const classes = [];
  for (let i = 1; i <= 11; i++) {
    classes.push(`${i}-А`, `${i}-Б`);
  }

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        if (role === 'admin' && email !== 'eldoszusupov95@gmail.com') {
          setError('Сиз админ катары каттала албайсыз!');
          setIsSubmitting(false);
          return;
        }

        const userCred = await createUserWithEmailAndPassword(auth, email, password);
        const userDoc = doc(db, 'users', userCred.user.uid);
        const userData = {
          uid: userCred.user.uid,
          email,
          name,
          role,
          classId: (role === 'student' || role === 'parent') ? classId : undefined,
          createdAt: new Date().toISOString()
        };

        // Update profile first to ensure displayName is set
        await updateProfile(userCred.user, { displayName: name });

        // Save to Firestore
        await setDoc(userDoc, {
          ...userData,
          createdAt: serverTimestamp()
        });

        // Optional MockAPI
        try {
          await fetch(MOCK_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
          });
        } catch (mockErr) {
          console.error("MockAPI registration error:", mockErr);
        }
      }
    } catch (err: any) {
      console.error("Auth error:", err);
      if (err.code === 'auth/operation-not-allowed') {
        setError('Firebase Console\'до Email/Password менен кирүү өчүк. Аны иштетүү керек!');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('Бул email мурунтан эле колдонулуп жатат.');
      } else if (err.code === 'auth/weak-password') {
        setError('Сыр сөз өтө начар (кеминде 6 белги болушу керек).');
      } else if (err.code === 'auth/user-not-found') {
        setError('Бул email менен колдонуучу табылган жок.');
      } else if (err.code === 'auth/wrong-password') {
        setError('Сыр сөз туура эмес.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Email форматы туура эмес.');
      } else {
        setError('Ката кетти: ' + err.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 sm:p-6 lg:p-8">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white p-6 sm:p-10 rounded-[2.5rem] shadow-2xl shadow-indigo-100/50 border border-slate-100"
      >
        <div className="flex justify-center mb-8">
          <div className="bg-indigo-600 p-5 rounded-3xl text-white shadow-xl shadow-indigo-200">
            <GraduationCap size={48} />
          </div>
        </div>
        
        <h2 className="text-2xl sm:text-3xl font-bold text-center text-slate-800 mb-2 tracking-tight">{t('title')}</h2>
        <p className="text-center text-slate-500 text-sm mb-10 font-medium">{isLogin ? t('login') : 'Катталуу'}</p>

        <form onSubmit={handleAuth} className="space-y-5">
          {!isLogin && (
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Аты-жөнү</label>
              <input 
                type="text" 
                required 
                className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{t('email')}</label>
            <input 
              type="email" 
              required 
              className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{t('password')}</label>
            <input 
              type="password" 
              required 
              className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {!isLogin && (
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{t('role')}</label>
              <select 
                className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
              >
                <option value="student">{t('student')}</option>
                <option value="teacher">{t('teacher')}</option>
                <option value="parent">{t('parent')}</option>
                {email === 'eldoszusupov95@gmail.com' && <option value="admin">{t('admin')}</option>}
              </select>
            </div>
          )}

          {!isLogin && (role === 'student' || role === 'parent') && (
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{t('class')}</label>
              <select 
                className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500"
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
              >
                {classes.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          )}

          {error && <p className="text-red-500 text-xs text-center">{error}</p>}

          <button 
            disabled={isSubmitting}
            className={`w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {isSubmitting ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              isLogin ? t('login') : 'Катталуу'
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-sm text-indigo-600 font-semibold hover:underline"
          >
            {isLogin ? 'Жаңы аккаунт ачуу' : 'Кирүү барагына кайтуу'}
          </button>
        </div>

        <div className="mt-8 flex justify-center gap-2">
          {(['kg', 'ru', 'en', 'tr'] as Language[]).map((lang) => (
            <button 
              key={lang}
              onClick={() => setLanguage(lang)}
              className={`px-3 py-1 rounded-lg text-xs font-bold uppercase ${language === lang ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'}`}
            >
              {lang}
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
