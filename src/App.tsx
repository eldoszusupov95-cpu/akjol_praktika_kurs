import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { Layout } from './components/layout/Layout';
import { LoginView } from './components/auth/LoginView';
import { DashboardView } from './components/dashboard/DashboardView';
import { AdminView } from './components/admin/AdminView';
import { StudentsView } from './components/students/StudentsView';
import { GradesView } from './components/grades/GradesView';
import { AttendanceView } from './components/attendance/AttendanceView';
import { TeachersView } from './components/teachers/TeachersView';
import { JournalView } from './components/journal/JournalView';
import { ProfileView } from './components/profile/ProfileView';
import { ParentsView } from './components/parents/ParentsView';
import { ScheduleView } from './components/schedule/ScheduleView';

const MOCK_API_URL = 'https://69a0082c3188b0b1d5378674.mockapi.io/eldos/eeee';

function MainApp() {
  const { user, profile, loading } = useAuth();
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem('activeTab') || 'dashboard';
  });
  const [isLogin, setIsLogin] = useState(true);

  useEffect(() => {
    localStorage.setItem('activeTab', activeTab);
  }, [activeTab]);

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [announcements, setAnnouncements] = useState<any[]>([]);

  useEffect(() => {
    fetch(MOCK_API_URL)
      .then(res => res.json())
      .then(data => setAnnouncements(Array.isArray(data) ? data : []))
      .catch(err => console.error("MockAPI fetch error:", err));
  }, []);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <LoginView isLogin={isLogin} setIsLogin={setIsLogin} />;
  }

  const renderView = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardView announcements={announcements} />;
      case 'admin': return <AdminView />;
      case 'students': return <StudentsView />;
      case 'teachers': return <TeachersView />;
      case 'journal': return <JournalView />;
      case 'schedule': return <ScheduleView />;
      case 'parents': return <ParentsView />;
      case 'profile': return <ProfileView />;
      case 'grades': return <GradesView />;
      case 'attendance': return <AttendanceView />;
      default: return <DashboardView announcements={announcements} />;
    }
  };

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab}
      isSidebarOpen={isSidebarOpen}
      setIsSidebarOpen={setIsSidebarOpen}
    >
      {renderView()}
    </Layout>
  );
}

function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <MainApp />
      </LanguageProvider>
    </AuthProvider>
  );
}

export default App;
