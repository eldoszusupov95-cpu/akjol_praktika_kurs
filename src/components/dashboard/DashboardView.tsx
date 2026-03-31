import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  GraduationCap, 
  BookOpen, 
  TrendingUp, 
  Bell, 
  Calendar,
  Clock,
  ArrowUpRight,
  CheckCircle2,
  ShieldCheck,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { collection, query, onSnapshot, getCountFromServer, orderBy, limit } from 'firebase/firestore';
import { db } from '../../firebase';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';

const data = [
  { name: 'Дүй', value: 85 },
  { name: 'Шей', value: 88 },
  { name: 'Шар', value: 92 },
  { name: 'Бей', value: 90 },
  { name: 'Жум', value: 95 },
  { name: 'Ише', value: 80 },
];

const gradeData = [
  { name: '5', count: 45, color: '#10b981' },
  { name: '4', count: 32, color: '#6366f1' },
  { name: '3', count: 12, color: '#f59e0b' },
  { name: '2', count: 3, color: '#ef4444' },
];

interface DashboardViewProps {
  announcements: any[];
}

export function DashboardView({ announcements }: DashboardViewProps) {
  const { t } = useLanguage();
  const { profile } = useAuth();
  const [studentCount, setStudentCount] = useState<number | string>('...');
  const [teacherCount, setTeacherCount] = useState<number | string>('...');

  useEffect(() => {
    const unsubStudents = onSnapshot(collection(db, 'students'), (snap) => {
      setStudentCount(snap.size);
    });
    const unsubTeachers = onSnapshot(collection(db, 'users'), (snap) => {
      const teachers = snap.docs.filter(d => d.data().role === 'teacher');
      setTeacherCount(teachers.length);
    });
    return () => { unsubStudents(); unsubTeachers(); };
  }, []);

  const stats = [
    { label: t('totalStudents'), value: studentCount, icon: <Users className="text-indigo-600" />, trend: '+12%', color: 'bg-indigo-50' },
    { label: t('totalTeachers'), value: teacherCount, icon: <GraduationCap className="text-emerald-600" />, trend: '+2', color: 'bg-emerald-50' },
    { label: t('avgGrade'), value: profile?.role === 'student' ? '4.8' : '4.2', icon: <TrendingUp className="text-amber-600" />, trend: '+0.3', color: 'bg-amber-50' },
    { label: t('attendance'), value: '94%', icon: <Calendar className="text-rose-600" />, trend: '-1%', color: 'bg-rose-50' },
  ];

  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'grades'), orderBy('createdAt', 'desc'), limit(5));
    return onSnapshot(q, (snap) => {
      const activities = snap.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          user: 'Мугалим',
          action: 'баа койду',
          target: data.subject,
          time: data.createdAt?.toDate() ? new Date(data.createdAt.toDate()).toLocaleTimeString() : 'Жаңы',
          icon: <BookOpen size={14} />
        };
      });
      setRecentActivity(activities);
    });
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="bg-indigo-600 p-4 rounded-[24px] text-white shadow-xl shadow-indigo-100">
            <ShieldCheck size={32} />
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
              {t('welcome')}, {profile?.name}! 👋
            </h2>
            <p className="text-slate-400 font-bold text-sm uppercase tracking-widest mt-1">{t(profile?.role || '')} • {t('dashboard')}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-5 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-600 shadow-sm">
            <Calendar size={18} className="text-indigo-600" />
            <span>31-Март, 2026</span>
          </div>
          <button className="p-3 bg-white text-slate-400 border border-slate-200 rounded-2xl hover:bg-slate-50 transition-all relative">
            <Bell size={20} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm hover:shadow-md transition-all group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-2xl ${stat.color} group-hover:scale-110 transition-transform`}>
                {stat.icon}
              </div>
              <span className={`text-[10px] font-black px-2 py-1 rounded-lg ${stat.trend.startsWith('+') ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                {stat.trend}
              </span>
            </div>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">{stat.label}</p>
            <p className="text-2xl font-black text-slate-800">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-indigo-600 p-8 rounded-[40px] text-white shadow-2xl shadow-indigo-200 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
        <div className="relative z-10">
          <h3 className="text-2xl font-black mb-2">Ыкчам аракеттер</h3>
          <p className="text-indigo-100 font-medium">Керектүү функцияларга бир чыкылдатуу менен жетиңиз</p>
        </div>
        <div className="flex flex-wrap justify-center gap-4 relative z-10">
          {profile?.role === 'teacher' || profile?.role === 'admin' ? (
            <>
              <button className="px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-2xl font-bold text-sm transition-all border border-white/10">
                + Жаңы баа
              </button>
              <button className="px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-2xl font-bold text-sm transition-all border border-white/10">
                + Катышууну белгилөө
              </button>
            </>
          ) : (
            <>
              <button className="px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-2xl font-bold text-sm transition-all border border-white/10">
                Күндөлүктү ачуу
              </button>
              <button className="px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-2xl font-bold text-sm transition-all border border-white/10">
                Мугалимге жазуу
              </button>
            </>
          )}
          <button className="px-6 py-3 bg-white text-indigo-600 rounded-2xl font-bold text-sm transition-all shadow-lg">
            Отчет түзүү
          </button>
        </div>
        {/* Decorative elements */}
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/5 rounded-full blur-3xl"></div>
        <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-indigo-400/20 rounded-full blur-3xl"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-bold text-slate-800">Сабакка катышуу</h3>
              <p className="text-sm text-slate-400 font-medium">Акыркы жумадагы статистика</p>
            </div>
            <select className="bg-slate-50 border-none rounded-xl text-xs font-bold px-4 py-2 outline-none focus:ring-2 focus:ring-indigo-500/20">
              <option>Акыркы 7 күн</option>
              <option>Акыркы ай</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fontWeight: 600, fill: '#94a3b8' }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fontWeight: 600, fill: '#94a3b8' }}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#6366f1" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Grade Distribution */}
        <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm">
          <h3 className="text-xl font-bold text-slate-800 mb-2">Баалардын бөлүнүшү</h3>
          <p className="text-sm text-slate-400 font-medium mb-8">Жалпы жетишкендик</p>
          
          <div className="h-[200px] w-full mb-8">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gradeData}>
                <Bar dataKey="count" radius={[8, 8, 8, 8]}>
                  {gradeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontWeight: 700 }} />
                <Tooltip cursor={{ fill: 'transparent' }} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-4">
            {gradeData.map((g, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: g.color }} />
                  <span className="text-sm font-bold text-slate-600">"{g.name}" баасы</span>
                </div>
                <span className="text-sm font-black text-slate-800">{g.count}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Activity */}
        <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-slate-800">Акыркы аракеттер</h3>
            <button className="text-indigo-600 text-xs font-bold uppercase tracking-widest hover:underline">Баарын көрүү</button>
          </div>
          <div className="space-y-6">
            {recentActivity.map((act) => (
              <div key={act.id} className="flex gap-4 group cursor-pointer">
                <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-all shrink-0">
                  {act.icon}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-800">
                    {act.user} <span className="text-slate-400 font-medium">{act.action}</span> {act.target}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <Clock size={12} className="text-slate-300" />
                    <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">{act.time}</span>
                  </div>
                </div>
                <ArrowUpRight size={16} className="text-slate-200 group-hover:text-indigo-600 transition-all" />
              </div>
            ))}
          </div>
        </div>

        {/* Announcements */}
        <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-slate-800">Кулактандыруулар</h3>
            <button className="p-2 bg-slate-50 text-slate-400 rounded-xl hover:bg-indigo-50 hover:text-indigo-600 transition-all">
              <MessageSquare size={18} />
            </button>
          </div>
          <div className="space-y-4">
            {announcements.length > 0 ? announcements.slice(0, 3).map((ann, i) => (
              <div key={i} className="p-5 bg-slate-50 rounded-3xl border border-transparent hover:border-indigo-100 hover:bg-white transition-all cursor-pointer">
                <h4 className="font-bold text-slate-800 mb-1">{ann.name || ann.title || 'Жаңылык'}</h4>
                <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed">{ann.description || ann.content || 'Мектептеги жаңы кулактандыруу менен таанышыңыз.'}</p>
              </div>
            )) : (
              <div className="flex flex-col items-center justify-center py-12 text-slate-300">
                <AlertCircle size={48} className="mb-4 opacity-20" />
                <p className="text-sm font-bold uppercase tracking-widest">Жаңылыктар жок</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
