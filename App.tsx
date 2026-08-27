
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import CEODashboard from './pages/CEODashboard';
import SchoolDashboard from './pages/SchoolDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import StudentDashboard from './pages/StudentDashboard';
import GuardianDashboard from './pages/GuardianDashboard';
import AboutUs from './pages/AboutUs';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import Footer from './components/Footer';
import { GlobalErrorBoundary } from './components/GlobalErrorBoundary';
import { User, UserRole } from './types';
import { 
  seedInitialFirestoreIfEmpty, 
  saveUserToFirestore, 
  getUserFromFirestore 
} from './utils/firebase';
import { logUserActivity } from './utils/auditLogger';
import { offlineStorage } from './utils/offlineStorage';
import { WifiOff, Wifi } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [showOnlineToast, setShowOnlineToast] = useState(false);

  // Monitor network connectivity
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowOnlineToast(true);
      setTimeout(() => setShowOnlineToast(false), 4000);
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initialize initial firestore collections
    seedInitialFirestoreIfEmpty();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Initialize session from IndexedDB/Firestore and localStorage fallback
  useEffect(() => {
    const loadSession = async () => {
      const savedUserStr = localStorage.getItem('teu_futuro_user');
      const lastActive = localStorage.getItem('teu_futuro_last_active');
      
      if (savedUserStr) {
        try {
          const parsedUser: User = JSON.parse(savedUserStr);
          const now = Date.now();
          const THIRTY_MINUTES = 30 * 60 * 1000;
          
          if (lastActive && now - parseInt(lastActive, 10) > THIRTY_MINUTES) {
            // Session expired
            localStorage.removeItem('teu_futuro_user');
            localStorage.removeItem('teu_futuro_last_active');
            setUser(null);
            return;
          }

          // Fetch fresh user profile from Firestore / IndexedDB
          try {
            const freshUser = await getUserFromFirestore(parsedUser.id);
            if (freshUser) {
              setUser(freshUser);
            } else {
              setUser(parsedUser);
            }
          } catch (e) {
            setUser(parsedUser);
          }
          localStorage.setItem('teu_futuro_last_active', now.toString());
        } catch (e) {
          console.warn("Failed to parse saved user:", e);
        }
      }
    };

    loadSession();
  }, []);

  // Update last active time on user interaction
  useEffect(() => {
    if (!user) return;

    const updateActivity = () => {
      localStorage.setItem('teu_futuro_last_active', Date.now().toString());
    };

    const interval = setInterval(() => {
      const lastActive = localStorage.getItem('teu_futuro_last_active');
      const THIRTY_MINUTES = 30 * 60 * 1000;
      if (lastActive && Date.now() - parseInt(lastActive, 10) > THIRTY_MINUTES) {
        handleLogout();
      }
    }, 30000); // Check every 30 seconds

    window.addEventListener('mousemove', updateActivity);
    window.addEventListener('keydown', updateActivity);
    window.addEventListener('click', updateActivity);
    window.addEventListener('scroll', updateActivity);

    return () => {
      clearInterval(interval);
      window.removeEventListener('mousemove', updateActivity);
      window.removeEventListener('keydown', updateActivity);
      window.removeEventListener('click', updateActivity);
      window.removeEventListener('scroll', updateActivity);
    };
  }, [user]);

  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem('teu_futuro_user', JSON.stringify(userData));
    localStorage.setItem('teu_futuro_last_active', Date.now().toString());
    
    // Log authentication event
    logUserActivity(userData, 'Início de Sessão', 'Autenticação', `Utilizador ${userData.name} iniciou sessão com o perfil ${userData.role}`);

    // Asynchronously sync to Firestore and IndexedDB
    saveUserToFirestore(userData).catch((err) => {
      console.warn("Could not sync user to Firestore on login:", err);
    });
  };

  const handleUpdateUser = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('teu_futuro_user', JSON.stringify(updatedUser));
    localStorage.setItem('teu_futuro_last_active', Date.now().toString());
    
    // Log profile update event
    logUserActivity(updatedUser, 'Atualização de Perfil', 'Configurações', `Perfil de ${updatedUser.name} atualizado com sucesso`);

    // Save to Firestore and offline IndexedDB
    saveUserToFirestore(updatedUser).catch((err) => {
      console.warn("Could not sync updated user to Firestore:", err);
    });
  };

  const handleLogout = () => {
    if (user) {
      logUserActivity(user, 'Encerramento de Sessão', 'Autenticação', `Utilizador ${user.name} encerrou a sessão`);
    }
    setUser(null);
    localStorage.removeItem('teu_futuro_user');
    localStorage.removeItem('teu_futuro_last_active');
  };

  return (
    <GlobalErrorBoundary>
      <HashRouter>
        <div className="min-h-screen flex flex-col relative">
          {/* Offline Status Banner */}
          {!isOnline && (
            <div className="bg-amber-500 text-slate-950 text-xs font-black py-2 px-4 flex items-center justify-center gap-2 shadow-md sticky top-0 z-[100]">
              <WifiOff className="w-4 h-4 animate-pulse" />
              <span>Modo Offline Ativo: Visualizando dados armazenados no dispositivo (IndexedDB). Sincronização automática ao reconectar.</span>
            </div>
          )}

          {/* Back Online Notification Toast */}
          {showOnlineToast && (
            <div className="fixed bottom-6 right-6 z-[100] bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom duration-300">
              <Wifi className="w-5 h-5 text-white" />
              <div>
                <p className="text-xs font-black">Conexão Restaurada</p>
                <p className="text-[10px] text-emerald-100 font-medium">Dados sincronizados com o Firebase Firestore.</p>
              </div>
            </div>
          )}

          <Navbar user={user} onLogout={handleLogout} onUpdateUser={handleUpdateUser} />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<LandingPage user={user} />} />
              <Route path="/login" element={<Login user={user} onLogin={handleLogin} />} />
              
              {/* Institutional Pages */}
              <Route path="/quem-somos" element={<AboutUs />} />
              <Route path="/politica-de-privacidade" element={<PrivacyPolicy />} />
              <Route path="/termos-de-uso" element={<TermsOfService />} />

              {/* Protected Routes */}
              <Route 
                path="/dashboard/ceo" 
                element={user?.role === UserRole.CEO ? <CEODashboard /> : <Navigate to="/login" />} 
              />
              <Route 
                path="/dashboard/school" 
                element={(user?.role === UserRole.SCHOOL || user?.role === UserRole.MEMBER) ? <SchoolDashboard /> : <Navigate to="/login" />} 
              />
              <Route 
                path="/dashboard/teacher" 
                element={user?.role === UserRole.TEACHER ? <TeacherDashboard /> : <Navigate to="/login" />} 
              />
              <Route 
                path="/dashboard/student" 
                element={user?.role === UserRole.STUDENT ? <StudentDashboard /> : <Navigate to="/login" />} 
              />
              <Route 
                path="/dashboard/guardian" 
                element={user?.role === UserRole.GUARDIAN ? <GuardianDashboard /> : <Navigate to="/login" />} 
              />
            </Routes>
          </main>
          <Footer />
        </div>
      </HashRouter>
    </GlobalErrorBoundary>
  );
};

export default App;
