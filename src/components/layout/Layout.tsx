import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  Calendar, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  Globe,
  Bell,
  Search,
  GraduationCap,
  User,
  Heart
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { SidebarItem } from '../ui/SidebarItem';
import { auth } from '../../firebase';
import { signOut } from 'firebase/auth';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
}

export function Layout({ children, activeTab, setActiveTab, isSidebarOpen, setIsSidebarOpen }: LayoutProps) {
  const { t, language, setLanguage } = useLanguage();
  const { profile } = useAuth();

  const menuItems: { id: string, icon: React.ReactNode, label: string, roles: string[] }[] = [
    { id: 'dashboard', icon: <LayoutDashboard size={20} />, label: t('dashboard'), roles: ['admin', 'teacher', 'student', 'parent'] },
    { id: 'journal', icon: <BookOpen size={20} />, label: t('journal'), roles: ['admin', 'teacher'] },
    { id: 'schedule', icon: <Calendar size={20} />, label: 'Жүгүртмө', roles: ['admin', 'teacher', 'student', 'parent'] },
    { id: 'parents', icon: <Heart size={20} />, label: t('parentView'), roles: ['admin', 'parent'] },
    { id: 'students', icon: <Users size={20} />, label: t('students'), roles: ['admin', 'teacher'] },
    { id: 'teachers', icon: <GraduationCap size={20} />, label: t('teachers'), roles: ['admin', 'teacher', 'student', 'parent'] },
    { id: 'grades', icon: <BookOpen size={20} />, label: t('grades'), roles: ['admin', 'teacher', 'student', 'parent'] },
    { id: 'attendance', icon: <Calendar size={20} />, label: t('attendance'), roles: ['admin', 'teacher', 'student', 'parent'] },
    { id: 'profile', icon: <User size={20} />, label: t('profile'), roles: ['admin', 'teacher', 'student', 'parent'] },
    { id: 'admin', icon: <Settings size={20} />, label: t('admin'), roles: ['admin'] },
  ];

  const filteredMenuItems = menuItems.filter(item => item.roles.includes(profile?.role || ''));

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Sidebar Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 w-72 bg-white border-r border-slate-200 z-50 transition-transform duration-300 transform
        lg:relative lg:translate-x-0 lg:z-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="h-full flex flex-col p-6">
          <div className="flex items-center gap-4 mb-10 px-2">
            <div className="bg-indigo-600 p-3 rounded-2xl text-white shadow-lg shadow-indigo-100">
              <GraduationCap size={32} />
            </div>
            <span className="font-black text-xl text-slate-800 tracking-tighter italic uppercase">КҮНДӨЛҮК</span>
          </div>

          <nav className="flex-1 space-y-2">
            {filteredMenuItems.map((item) => (
              <SidebarItem 
                key={item.id}
                icon={item.icon}
                label={item.label}
                active={activeTab === item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsSidebarOpen(false);
                }}
              />
            ))}
          </nav>

          <div className="pt-6 border-t border-slate-100 space-y-4">
            <div className="flex items-center justify-between px-2">
              <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
                {['kg', 'ru', 'en'].map((lang) => (
                  <button 
                    key={lang}
                    onClick={() => setLanguage(lang as any)}
                    className={`text-[10px] font-bold uppercase px-2 py-1 rounded-md transition-all ${
                      language === lang ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
            
            <button 
              onClick={() => signOut(auth)}
              className="w-full flex items-center gap-3 px-4 py-4 rounded-2xl text-sm font-bold text-rose-500 hover:bg-rose-50 transition-all group"
            >
              <LogOut size={20} className="group-hover:scale-110 transition-transform" />
              {t('logout')}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between shrink-0 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2.5 text-slate-500 hover:bg-slate-50 rounded-2xl lg:hidden border border-slate-100"
            >
              <Menu size={24} />
            </button>
            <div className="hidden md:flex items-center gap-2 text-sm text-slate-400 font-medium">
              <span>{t('dashboard')}</span>
              <span className="opacity-50">/</span>
              <span className="text-slate-800 font-bold">{t(activeTab)}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-6">
            <div className="relative hidden sm:block group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
              <input 
                type="text" 
                placeholder="Издөө..." 
                className="pl-11 pr-4 py-2.5 bg-slate-50 border-none rounded-2xl text-sm w-48 lg:w-64 focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium"
              />
            </div>
            
            <button 
              onClick={() => setActiveTab('profile')}
              className="flex items-center gap-3 pl-3 sm:pl-6 sm:border-l border-slate-200 group hover:opacity-80 transition-all"
            >
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-800 leading-tight group-hover:text-indigo-600 transition-colors">{profile?.name}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{profile?.role}</p>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-100 ring-4 ring-white group-hover:scale-105 transition-transform">
                {profile?.name?.charAt(0)}
              </div>
            </button>
          </div>
        </header>

        {/* Viewport */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 lg:p-12">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
