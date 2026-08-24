
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { User, UserRole } from '../types';
import ProfileModal from './ProfileModal';
import { User as UserIcon, LogOut } from 'lucide-react';
import { AlertNotificationsPanel } from './AlertNotificationsPanel';
import { getAppLanguage, setAppLanguage, SupportedLanguage, SUPPORTED_LANGUAGES, t } from '../utils/language';

interface NavbarProps {
  user: User | null;
  onLogout: () => void;
  onUpdateUser: (updatedUser: User) => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, onLogout, onUpdateUser }) => {
  const [clickCount, setClickCount] = useState(0);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [currentLang, setCurrentLangState] = useState<SupportedLanguage>(getAppLanguage());
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleLangChange = (e: Event) => {
      const customEvent = e as CustomEvent<SupportedLanguage>;
      if (customEvent.detail) {
        setCurrentLangState(customEvent.detail);
      } else {
        setCurrentLangState(getAppLanguage());
      }
    };
    window.addEventListener('app_language_changed', handleLangChange);
    return () => window.removeEventListener('app_language_changed', handleLangChange);
  }, []);

  const handleSelectLanguage = (lang: SupportedLanguage) => {
    setAppLanguage(lang);
    setCurrentLangState(lang);
  };

  // Hide the global navbar on the landing page (home) to allow the transparent embedded navbar to shine
  if (location.pathname === '/') {
    return null;
  }

  const handleLogoClick = (e: React.MouseEvent) => {
    const newCount = clickCount + 1;
    setClickCount(newCount);
    
    if (newCount === 3) {
      setClickCount(0);
      navigate('/login?role=CEO');
    } else if (user) {
      e.preventDefault();
      const path = 
        user.role === UserRole.CEO ? '/dashboard/ceo' :
        (user.role === UserRole.SCHOOL || user.role === UserRole.MEMBER) ? '/dashboard/school' :
        user.role === UserRole.TEACHER ? '/dashboard/teacher' :
        user.role === UserRole.STUDENT ? '/dashboard/student' : '/dashboard/guardian';
      navigate(path);
    }
    
    // Reset click count after 2 seconds of inactivity
    setTimeout(() => setClickCount(0), 2000);
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-4">
            {/* Logo area - clicking redirects to home */}
            <Link 
              to="/"
              onClick={handleLogoClick}
              className="flex items-center cursor-pointer transition-transform hover:scale-105 active:scale-95"
            >
              <div className="bg-green-600 p-2 rounded-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                </svg>
              </div>
              <span className="ml-2 text-xl font-bold text-gray-800 tracking-tight">Teu Futuro</span>
            </Link>

            <div className="hidden md:flex space-x-4">
              <Link to="/" className="text-gray-600 hover:text-green-600 font-medium">{t('home', currentLang)}</Link>
              <Link to="/#features" className="text-gray-600 hover:text-green-600 font-medium">{t('features', currentLang)}</Link>
              <Link to="/#about" className="text-gray-600 hover:text-green-600 font-medium">{t('about', currentLang)}</Link>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            {/* Top-Right Language Selector */}
            <div className="relative group flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200/80 px-3 py-1.5 rounded-full cursor-pointer transition text-slate-700">
              <span className="text-xs font-bold flex items-center gap-1 uppercase tracking-wider">
                🌐 {currentLang} <span className="text-[8px] text-slate-400">▼</span>
              </span>
              <div className="absolute right-0 top-full mt-1.5 w-44 bg-white rounded-xl shadow-xl border border-slate-150 p-1.5 hidden group-hover:block text-slate-800 z-50">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <div
                    key={lang.code}
                    onClick={() => handleSelectLanguage(lang.code)}
                    className={`p-2 text-xs font-bold hover:bg-slate-100 rounded-lg cursor-pointer flex items-center justify-between transition ${
                      currentLang === lang.code ? 'bg-indigo-50 text-indigo-700 font-black' : 'text-slate-700'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{lang.flag}</span>
                      <span>{lang.name}</span>
                    </span>
                    {currentLang === lang.code && <span className="text-[10px] text-indigo-600">✓</span>}
                  </div>
                ))}
              </div>
            </div>

            {user ? (
              <>
                {/* Single Centralized Notification Bell & Real-time Alert Toast System */}
                <AlertNotificationsPanel user={user} />

                {/* User Avatar & Profile Edit Button */}
                <button
                  onClick={() => setIsProfileOpen(true)}
                  className="flex items-center gap-2.5 p-1 px-3 bg-slate-50 hover:bg-slate-100 rounded-full border border-slate-150 transition group"
                  title="Editar Perfil"
                >
                  <div className="w-8 h-8 rounded-full overflow-hidden bg-green-50 flex items-center justify-center border border-green-200">
                    {user.avatarUrl ? (
                      <img 
                        src={user.avatarUrl} 
                        alt="Avatar" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <UserIcon className="w-4 h-4 text-green-600" />
                    )}
                  </div>
                  <div className="text-left hidden sm:block max-w-[120px]">
                    <p className="text-xs font-bold text-slate-800 truncate leading-tight">
                      {user.name}
                    </p>
                    <p className="text-[9px] font-medium text-slate-400 capitalize">
                      {user.role.toLowerCase()}
                    </p>
                  </div>
                </button>

                <Link 
                  to={`/dashboard/${user.role.toLowerCase()}`}
                  className="bg-green-600 text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-green-700 transition shadow-sm"
                >
                  {t('my_area', currentLang)}
                </Link>

                <button 
                  onClick={onLogout}
                  className="text-gray-500 hover:text-red-600 hover:bg-red-50 p-2 rounded-full transition"
                  title={t('logout', currentLang)}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <Link 
                to="/login"
                className="bg-green-600 text-white px-6 py-2 rounded-full text-sm font-bold hover:bg-green-700 transition shadow-lg shadow-green-200"
              >
                {t('login', currentLang)}
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Global Profile Modal */}
      {user && (
        <ProfileModal 
          isOpen={isProfileOpen} 
          onClose={() => setIsProfileOpen(false)} 
          user={user} 
          onUpdateUser={onUpdateUser} 
        />
      )}
    </nav>
  );
};

export default Navbar;
