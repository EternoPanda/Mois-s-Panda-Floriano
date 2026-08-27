import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Sparkles, 
  X, 
  CheckCircle, 
  Building, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  GraduationCap, 
  MessageSquare, 
  Briefcase, 
  Send,
  Activity,
  TrendingUp,
  Users,
  Award,
  Heart,
  ShieldCheck,
  Check,
  Calendar,
  Map,
  BookOpen,
  ChevronRight
} from 'lucide-react';
import { DemoRequest, User as UserType, UserRole, School } from '../types';
import { listenToSchools } from '../utils/firebase';
import { TeacherCandidateModal } from '../components/TeacherCandidateModal';
import { getSystemSupportConfig, listenToSupportConfig, SystemSupportConfig, DEFAULT_SUPPORT_CONFIG } from '../utils/supportConfig';
import classroomHeroBg from '../src/assets/images/classroom_hero_bg_1784281496931.jpg';

const PROVINCES = [
  'Luanda', 'Benguela', 'Huambo', 'Huíla', 'Cabinda', 
  'Namibe', 'Cunene', 'Bié', 'Moxico', 'Quando Cubango', 
  'Malanje', 'Uíge', 'Zaire', 'Kwanza Sul', 'Kwanza Norte', 
  'Bengo', 'Lunda Norte', 'Lunda Sul'
];

interface LandingPageProps {
  user?: UserType | null;
}

const LandingPage: React.FC<LandingPageProps> = ({ user }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTeacherModalOpen, setIsTeacherModalOpen] = useState(false);
  const [teacherModalMode, setTeacherModalMode] = useState<'create' | 'manage'>('create');
  const [availableSchools, setAvailableSchools] = useState<School[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [supportConfig, setSupportConfig] = useState<SystemSupportConfig>(() => getSystemSupportConfig());
  const [formData, setFormData] = useState({
    schoolName: '',
    responsibleName: '',
    role: '',
    email: '',
    whatsapp: '',
    province: 'Luanda',
    estimatedStudents: '100',
    message: ''
  });

  useEffect(() => {
    const unsub = listenToSchools((data) => {
      if (data && data.length > 0) {
        setAvailableSchools(data);
      }
    });
    const unsubSupport = listenToSupportConfig((cfg) => {
      if (cfg) setSupportConfig(cfg);
    });
    return () => {
      if (typeof unsub === 'function') unsub();
      if (typeof unsubSupport === 'function') unsubSupport();
    };
  }, []);

  const [activeRoleTab, setActiveRoleTab] = useState<'school' | 'teacher' | 'guardian' | 'student'>('school');
  const [isPartnerSubmitted, setIsPartnerSubmitted] = useState(false);
  const [partnerForm, setPartnerForm] = useState({
    schoolName: '',
    partnerName: '',
    whatsapp: '',
    province: 'Luanda',
    interestLevel: 'Completo',
    message: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePartnerChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setPartnerForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerForm.schoolName || !partnerForm.partnerName || !partnerForm.whatsapp) {
      alert('Por favor, preencha todos os campos obrigatórios (*).');
      return;
    }

    const newPartnerRequest: DemoRequest = {
      id: `partner-${Date.now()}`,
      schoolName: partnerForm.schoolName,
      responsibleName: partnerForm.partnerName,
      role: 'Parceria: ' + partnerForm.interestLevel,
      email: 'Não fornecido',
      whatsapp: partnerForm.whatsapp,
      province: partnerForm.province,
      estimatedStudents: 0,
      message: partnerForm.message,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    // Save to localStorage
    try {
      const existing: DemoRequest[] = JSON.parse(localStorage.getItem('tf_demo_requests') || '[]');
      localStorage.setItem('tf_demo_requests', JSON.stringify([...existing, newPartnerRequest]));
      setIsPartnerSubmitted(true);
    } catch (error) {
      console.error('Error saving partnership request', error);
      alert('Erro ao guardar o seu interesse. Por favor, tente de novo.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.schoolName || !formData.responsibleName || !formData.whatsapp) {
      alert('Por favor, preencha todos os campos obrigatórios (*).');
      return;
    }

    const newRequest: DemoRequest = {
      id: `demo-${Date.now()}`,
      schoolName: formData.schoolName,
      responsibleName: formData.responsibleName,
      role: formData.role || 'Diretor / Administrador',
      email: formData.email || 'Não fornecido',
      whatsapp: formData.whatsapp,
      province: formData.province,
      estimatedStudents: Number(formData.estimatedStudents) || 100,
      message: formData.message,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    // Save to localStorage
    try {
      const existing: DemoRequest[] = JSON.parse(localStorage.getItem('tf_demo_requests') || '[]');
      localStorage.setItem('tf_demo_requests', JSON.stringify([...existing, newRequest]));
      setIsSubmitted(true);
    } catch (error) {
      console.error('Error saving demo request', error);
      alert('Erro ao salvar sua solicitação. Por favor, tente novamente.');
    }
  };

  const handleReset = () => {
    setFormData({
      schoolName: '',
      responsibleName: '',
      role: '',
      email: '',
      whatsapp: '',
      province: 'Luanda',
      estimatedStudents: '100',
      message: ''
    });
    setIsSubmitted(false);
    setIsModalOpen(false);
  };

  return (
    <div className="overflow-hidden bg-[#f8fafc] relative">
      
      {/* GORGEOUS HERO WITH NEW FULL SCREEN CLASSROOM BACKGROUND IMAGE & BLENDED OVERLAY */}
      <section className="relative min-h-screen flex flex-col justify-center pt-28 pb-32 text-center text-white overflow-hidden select-none">
        
        {/* Full Screen Background Image of Classroom with Tablets */}
        <div className="absolute inset-0 z-0">
          <img 
            src={classroomHeroBg}
            alt="Alunos Teu Futuro" 
            className="w-full h-full object-cover object-center scale-105 transform hover:scale-100 transition-transform duration-[10s] ease-out"
            referrerPolicy="no-referrer"
          />
          {/* Overlay to ensure perfect text readability and contrast (blending the original beautiful blue/green gradient vibe) */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#0c59f2]/90 via-[#0092f3]/85 to-[#0cc269]/75 mix-blend-multiply"></div>
        </div>

        {/* Transparent Embedded Navbar matching Mockup exactly */}
        <header className="absolute top-0 left-0 right-0 z-40 max-w-7xl mx-auto px-6 h-28 flex items-center justify-between">
          <Link 
            to={user ? (
              user.role === UserRole.CEO ? '/dashboard/ceo' :
              (user.role === UserRole.SCHOOL || user.role === UserRole.MEMBER) ? '/dashboard/school' :
              user.role === UserRole.TEACHER ? '/dashboard/teacher' :
              user.role === UserRole.STUDENT ? '/dashboard/student' : '/dashboard/guardian'
            ) : '/'}
            className="flex items-center gap-3 cursor-pointer group transition-transform hover:scale-105"
          >
            <img 
              src="/logo.png" 
              alt="Teu Futuro - Plataforma Educacional" 
              className="h-12 sm:h-16 w-auto object-contain drop-shadow-md"
              referrerPolicy="no-referrer"
            />
          </Link>
          
          <div className="flex items-center gap-6">
            <div className="relative group hidden sm:flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/20 px-4 py-2 rounded-full cursor-pointer transition-all backdrop-blur-md">
              <span className="text-xs font-black text-white flex items-center gap-1.5 uppercase tracking-wider">
                🌐 Português <span className="text-[9px] text-white/60">▼</span>
              </span>
              <div className="absolute right-0 top-full mt-2 w-40 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 hidden group-hover:block text-slate-800">
                <div className="p-2 text-xs font-black hover:bg-slate-50 rounded-lg">🇵🇹 Português</div>
                <div className="p-2 text-xs font-medium hover:bg-slate-50 rounded-lg">🇬🇧 English</div>
                <div className="p-2 text-xs font-medium hover:bg-slate-50 rounded-lg">🇫🇷 Français</div>
              </div>
            </div>

            {user ? (
              <Link 
                to={
                  user.role === UserRole.CEO ? '/dashboard/ceo' :
                  (user.role === UserRole.SCHOOL || user.role === UserRole.MEMBER) ? '/dashboard/school' :
                  user.role === UserRole.TEACHER ? '/dashboard/teacher' :
                  user.role === UserRole.STUDENT ? '/dashboard/student' : '/dashboard/guardian'
                }
                className="bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-3 rounded-full text-sm font-black shadow-xl shadow-emerald-500/20 transition duration-300 transform hover:scale-105 active:scale-95 flex items-center gap-2"
              >
                <span>Voltar ao Painel</span>
                <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full font-extrabold">{user.name.split(' ')[0]}</span>
              </Link>
            ) : (
              <Link 
                to="/login"
                className="bg-white text-[#0c59f2] hover:bg-slate-50 px-8 py-3 rounded-full text-sm font-black shadow-xl shadow-[#0c59f2]/20 transition duration-300 transform hover:scale-105 active:scale-95"
              >
                Entrar
              </Link>
            )}
          </div>
        </header>

        {/* Scattered School Doodles SVG */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.08] z-0">
          {/* Graduation Cap */}
          <svg className="absolute w-20 h-20" style={{ top: '18%', left: '12%', transform: 'rotate(-15deg)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 14l9-5-9-5-9 5 9 5z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
          </svg>
          {/* Book */}
          <svg className="absolute w-16 h-16" style={{ top: '55%', left: '14%', transform: 'rotate(20deg)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          {/* Atom */}
          <svg className="absolute w-20 h-20" style={{ top: '35%', right: '14%', transform: 'rotate(30deg)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <ellipse cx="12" cy="12" rx="9" ry="3" strokeWidth="1.5" stroke="currentColor" style={{ transform: 'rotate(30deg)', transformOrigin: '12px 12px' }} />
            <ellipse cx="12" cy="12" rx="9" ry="3" strokeWidth="1.5" stroke="currentColor" style={{ transform: 'rotate(90deg)', transformOrigin: '12px 12px' }} />
            <ellipse cx="12" cy="12" rx="9" ry="3" strokeWidth="1.5" stroke="currentColor" style={{ transform: 'rotate(150deg)', transformOrigin: '12px 12px' }} />
            <circle cx="12" cy="12" r="1.5" fill="currentColor" />
          </svg>
          {/* Microscope */}
          <svg className="absolute w-16 h-16" style={{ bottom: '25%', left: '25%', transform: 'rotate(-10deg)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M14 21h-4m2-4v4M6 14h4m1.114-11H19a2 2 0 012 2v6.886c0 .53-.21 1.04-.586 1.414l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 014 12.886V5a2 2 0 012-2h1.114" />
          </svg>
          {/* Pencil */}
          <svg className="absolute w-14 h-14" style={{ top: '15%', right: '28%', transform: 'rotate(45deg)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
          </svg>
          {/* Clock */}
          <svg className="absolute w-16 h-16" style={{ bottom: '28%', right: '22%', transform: 'rotate(-15deg)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="9" strokeWidth="1.5" stroke="currentColor" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8v4l3 3" />
          </svg>
        </div>

        {/* Hero Content Container */}
        <div className="max-w-4xl mx-auto px-6 relative z-20 flex flex-col items-center">
          
          {/* Huge Display Heading */}
          <h1 className="text-6xl sm:text-7xl md:text-[8rem] font-black tracking-tight leading-none mb-4 drop-shadow-sm select-none">
            Teu Futuro
          </h1>

          {/* Beautiful decorative colored line */}
          <div className="w-24 h-2.5 bg-gradient-to-r from-emerald-400 to-green-300 rounded-full mb-8 shadow-inner shadow-green-600/30"></div>

          {/* Core App Subtitle */}
          <p className="text-lg sm:text-2xl text-white/90 max-w-2xl mx-auto mb-12 font-bold leading-relaxed tracking-wide drop-shadow-sm">
            Plataforma educacional que conecta escolas, alunos e encarregados em um só lugar
          </p>

          {/* Action Call Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <button 
              onClick={() => setIsModalOpen(true)}
              id="btn-hero-demo"
              className="w-full sm:w-auto bg-gradient-to-r from-emerald-400 to-green-500 hover:from-emerald-500 hover:to-green-600 text-white font-black text-lg sm:text-xl px-10 py-5 rounded-full shadow-2xl shadow-green-700/40 hover:shadow-green-600/60 hover:scale-105 active:scale-95 transition-all duration-300 inline-flex items-center justify-center gap-3 border-2 border-emerald-300/30 cursor-pointer"
            >
              <span>Começar Agora</span>
              <span className="text-2xl font-bold animate-pulse">→</span>
            </button>

            <button
              onClick={() => setIsTeacherModalOpen(true)}
              id="btn-hero-teacher-candidate"
              className="w-full sm:w-auto bg-white/15 hover:bg-white/25 text-white border-2 border-white/40 backdrop-blur-md font-black text-base sm:text-lg px-8 py-4.5 rounded-full shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 inline-flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <span className="text-xl">👨‍🏫</span>
              <span>Candidatura para Professores</span>
              <span className="text-[10px] bg-emerald-400 text-emerald-950 px-2 py-0.5 rounded-full font-black uppercase tracking-wider">Novo</span>
            </button>
          </div>
        </div>

        {/* Bottom Wave Divider matching mockup exactly */}
        <div className="absolute bottom-0 left-0 right-0 w-full overflow-hidden leading-none z-10">
          <svg viewBox="0 0 1440 320" className="relative block w-full h-[110px] md:h-[200px] text-[#f8fafc] fill-current" preserveAspectRatio="none">
            <path d="M0,224 C288,256 576,128 864,160 C1152,192 1296,288 1440,256 L1440,320 L0,320 Z"></path>
          </svg>
        </div>

      </section>

      {/* THE 5 INTERACTIVE CATEGORY CARDS OVERLAPPING THE BOTTOM OF THE WAVE */}
      <section className="relative z-30 -mt-16 md:-mt-24 max-w-7xl mx-auto px-6 mb-24">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center">
          
          {/* Card 1: Escolas */}
          <div className="flex flex-col items-center group">
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white shadow-xl flex items-center justify-center border-4 border-white group-hover:scale-110 group-hover:shadow-2xl transition duration-300">
              <span className="text-3xl text-blue-600">🏫</span>
            </div>
            <h4 className="text-sm md:text-base font-black text-slate-800 mt-4 uppercase tracking-wider">Escolas</h4>
            <p className="text-[10px] md:text-xs text-slate-400 font-bold max-w-[150px] mt-1 leading-normal">Gestão completa da sua escola</p>
          </div>
          
          {/* Card 2: Alunos */}
          <div className="flex flex-col items-center group">
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white shadow-xl flex items-center justify-center border-4 border-white group-hover:scale-110 group-hover:shadow-2xl transition duration-300">
              <span className="text-3xl text-emerald-500">🎓</span>
            </div>
            <h4 className="text-sm md:text-base font-black text-slate-800 mt-4 uppercase tracking-wider">Alunos</h4>
            <p className="text-[10px] md:text-xs text-slate-400 font-bold max-w-[150px] mt-1 leading-normal">Acompanhe seu desempenho</p>
          </div>

          {/* Card 3: Encarregados */}
          <div className="flex flex-col items-center group">
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white shadow-xl flex items-center justify-center border-4 border-white group-hover:scale-110 group-hover:shadow-2xl transition duration-300">
              <span className="text-3xl text-indigo-500">👨‍👩‍👦</span>
            </div>
            <h4 className="text-sm md:text-base font-black text-slate-800 mt-4 uppercase tracking-wider">Encarregados</h4>
            <p className="text-[10px] md:text-xs text-slate-400 font-bold max-w-[150px] mt-1 leading-normal">Participe da jornada do seu educando</p>
          </div>

          {/* Card 4: Professores (Com trigger de candidatura) */}
          <div 
            onClick={() => setIsTeacherModalOpen(true)}
            className="flex flex-col items-center group cursor-pointer"
            title="Clique para criar seu perfil de candidatura docente"
          >
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white shadow-xl flex items-center justify-center border-4 border-white group-hover:scale-110 group-hover:border-emerald-400 group-hover:shadow-2xl transition duration-300 relative">
              <span className="text-3xl text-green-500">👨‍🏫</span>
              <span className="absolute -top-1 -right-1 bg-emerald-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full shadow-xs">
                Vagas
              </span>
            </div>
            <h4 className="text-sm md:text-base font-black text-slate-800 mt-4 uppercase tracking-wider group-hover:text-emerald-600 transition">Professores</h4>
            <p className="text-[10px] md:text-xs text-slate-400 font-bold max-w-[150px] mt-1 leading-normal group-hover:text-emerald-700 transition">Ensine & Candidate-se a Colégios</p>
          </div>

          {/* Card 5: Relatórios */}
          <div className="flex flex-col items-center group">
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white shadow-xl flex items-center justify-center border-4 border-white group-hover:scale-110 group-hover:shadow-2xl transition duration-300">
              <span className="text-3xl text-teal-500">📊</span>
            </div>
            <h4 className="text-sm md:text-base font-black text-slate-800 mt-4 uppercase tracking-wider">Relatórios</h4>
            <p className="text-[10px] md:text-xs text-slate-400 font-bold max-w-[150px] mt-1 leading-normal">Informações e dados em tempo real</p>
          </div>

        </div>
      </section>

      {/* PLATFORM HIGHLIGHTS */}
      <section className="py-20 bg-slate-50 border-y border-slate-100 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border border-green-100 mb-4">
              📈 O Impacto do Teu Futuro
            </div>
            <h2 className="text-4xl font-black text-slate-900 tracking-tight">O Ecossistema Educacional em Números</h2>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-2">
              Tecnologia de ponta simplificando o ensino e a administração em toda Angola
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Stat 1 */}
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition duration-300 flex flex-col items-center text-center">
              <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
                <Building className="w-7 h-7" />
              </div>
              <div className="text-4xl font-black text-slate-900 tracking-tight mb-2">150+</div>
              <div className="text-xs text-slate-800 font-black uppercase tracking-wider mb-2">Escolas Ativas</div>
              <p className="text-xs text-slate-400 font-bold leading-relaxed">
                Instituições públicas e privadas que confiaram a sua gestão pedagógica e financeira à nossa plataforma.
              </p>
            </div>

            {/* Stat 2 */}
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition duration-300 flex flex-col items-center text-center">
              <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-6">
                <Users className="w-7 h-7" />
              </div>
              <div className="text-4xl font-black text-slate-900 tracking-tight mb-2">45k+</div>
              <div className="text-xs text-slate-800 font-black uppercase tracking-wider mb-2">Alunos Conectados</div>
              <p className="text-xs text-slate-400 font-bold leading-relaxed">
                Estudantes acompanhando o seu desempenho, notas, presenças e emitindo cartões de estudante digitais com QR Code.
              </p>
            </div>

            {/* Stat 3 */}
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition duration-300 flex flex-col items-center text-center">
              <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-6">
                <TrendingUp className="w-7 h-7" />
              </div>
              <div className="text-4xl font-black text-slate-900 tracking-tight mb-2">98.7%</div>
              <div className="text-xs text-slate-800 font-black uppercase tracking-wider mb-2">Redução de Filas</div>
              <p className="text-xs text-slate-400 font-bold leading-relaxed">
                Queda drástica no tempo de espera de matrículas e tesouraria graças aos pagamentos digitais e relatórios inteligentes.
              </p>
            </div>

            {/* Stat 4 */}
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition duration-300 flex flex-col items-center text-center">
              <div className="w-14 h-14 bg-teal-50 text-teal-600 rounded-2xl flex items-center justify-center mb-6">
                <Activity className="w-7 h-7" />
              </div>
              <div className="text-4xl font-black text-slate-900 tracking-tight mb-2">99.9%</div>
              <div className="text-xs text-slate-800 font-black uppercase tracking-wider mb-2">Disponibilidade</div>
              <p className="text-xs text-slate-400 font-bold leading-relaxed">
                Infraestrutura cloud robusta sempre online para garantir acesso a qualquer hora e a partir de qualquer dispositivo.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE WELCOME & BENEFITS SCREEN */}
      <section className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-6">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-700 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border border-slate-200 mb-4">
              ✨ Boas-Vindas Personalizadas
            </div>
            <h2 className="text-4xl font-black text-slate-900 tracking-tight">O que o Teu Futuro oferece para si?</h2>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-2">
              Selecione o seu perfil e descubra as vantagens exclusivas desenhadas para o seu dia a dia
            </p>
          </div>

          {/* Segmented Controller Tab Headers */}
          <div className="bg-slate-50 p-2 rounded-3xl border border-slate-100 max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-2 mb-16 shadow-inner">
            <button 
              onClick={() => setActiveRoleTab('school')}
              className={`px-6 py-4 rounded-2xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2.5 ${activeRoleTab === 'school' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-800 hover:bg-slate-100/50'}`}
            >
              <Building className="w-4 h-4" />
              Escolas
            </button>
            <button 
              onClick={() => setActiveRoleTab('teacher')}
              className={`px-6 py-4 rounded-2xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2.5 ${activeRoleTab === 'teacher' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-800 hover:bg-slate-100/50'}`}
            >
              <GraduationCap className="w-4 h-4" />
              Professores
            </button>
            <button 
              onClick={() => setActiveRoleTab('guardian')}
              className={`px-6 py-4 rounded-2xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2.5 ${activeRoleTab === 'guardian' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-800 hover:bg-slate-100/50'}`}
            >
              <Heart className="w-4 h-4" />
              Encarregados
            </button>
            <button 
              onClick={() => setActiveRoleTab('student')}
              className={`px-6 py-4 rounded-2xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2.5 ${activeRoleTab === 'student' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-800 hover:bg-slate-100/50'}`}
            >
              <Award className="w-4 h-4" />
              Alunos
            </button>
          </div>

          {/* Tab Body */}
          <div className="bg-slate-50 border border-slate-100 rounded-[2.5rem] p-8 md:p-14 shadow-xl shadow-slate-100/40">
            {activeRoleTab === 'school' && (
              <div className="grid md:grid-cols-12 gap-10 items-center animate-fade-in">
                <div className="md:col-span-7 space-y-6">
                  <div className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
                    🏫 Controlo Administrativo Total
                  </div>
                  <h3 className="text-3xl font-black text-slate-900">Gestão Eficiente e Prazos sob Controlo</h3>
                  <p className="text-sm text-slate-500 font-medium leading-relaxed">
                    Diga adeus às planilhas perdidas e filas intermináveis. Com o Teu Futuro, os diretores e administradores escolares centralizam processos inteiros e tomam decisões ágeis em segundos.
                  </p>
                  <ul className="space-y-3">
                    {[
                      'Matrículas e reconfirmações totalmente online e sem filas',
                      'Gestão financeira de propinas com alertas de faturas e pagamentos',
                      'Emissão de relatórios em tempo real para tomada de decisões',
                      'Segurança máxima com perfis de acesso detalhados por cargo'
                    ].map((benefit, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs font-bold text-slate-700">
                        <span className="text-emerald-500 text-sm mt-0.5">✔</span>
                        {benefit}
                      </li>
                    ))}
                  </ul>
                  <div className="pt-4 flex flex-col sm:flex-row gap-3">
                    <button 
                      onClick={() => setIsModalOpen(true)}
                      className="bg-slate-900 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-wider px-8 py-4 rounded-xl transition duration-300 shadow-md"
                    >
                      Solicitar Demonstração Gratuita
                    </button>
                    <Link 
                      to="/login"
                      className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-black text-xs uppercase tracking-wider px-8 py-4 rounded-xl transition duration-300 shadow-sm text-center"
                    >
                      Aceder ao Painel Escolar
                    </Link>
                  </div>
                </div>
                <div className="md:col-span-5 relative">
                  <div className="aspect-video md:aspect-square bg-slate-200 rounded-[2rem] overflow-hidden shadow-lg border border-slate-100">
                    <img 
                      src="https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&q=80&w=600" 
                      alt="Gestão Escolar" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeRoleTab === 'teacher' && (
              <div className="grid md:grid-cols-12 gap-10 items-center animate-fade-in">
                <div className="md:col-span-7 space-y-6">
                  <div className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
                    👨‍🏫 Diário Digital Sem Complicações
                  </div>
                  <h3 className="text-3xl font-black text-slate-900">Simplifique o seu Trabalho Pedagógico</h3>
                  <p className="text-sm text-slate-500 font-medium leading-relaxed">
                    Foque no que realmente importa: ensinar. Esqueça os livros de chamada físicos e diários de notas manuais de papel. Lance tudo diretamente do seu smartphone ou portátil de forma intuitiva.
                  </p>
                  <ul className="space-y-3">
                    {[
                      'Lançamento instantâneo de notas de provas e avaliações contínuas',
                      'Controle de faltas rápido em menos de 10 segundos por turma',
                      'Partilha de sumários, materiais de aula adicionais e PDFs de apoio',
                      'Banco de Talentos Nacional: Crie seu perfil e receba propostas de contratação de colégios'
                    ].map((benefit, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs font-bold text-slate-700">
                        <span className="text-emerald-500 text-sm mt-0.5">✔</span>
                        {benefit}
                      </li>
                    ))}
                  </ul>
                  <div className="pt-4 flex flex-col sm:flex-row flex-wrap gap-3">
                    <button 
                      type="button"
                      onClick={() => {
                        setTeacherModalMode('create');
                        setIsTeacherModalOpen(true);
                      }}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider px-6 py-4 rounded-xl transition duration-300 shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                    >
                      <Sparkles className="w-4 h-4 text-yellow-300" />
                      <span>Candidatura ao Banco de Talentos</span>
                    </button>
                    <button 
                      type="button"
                      onClick={() => {
                        setTeacherModalMode('manage');
                        setIsTeacherModalOpen(true);
                      }}
                      className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-black text-xs uppercase tracking-wider px-6 py-4 rounded-xl transition duration-300 shadow-xs flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                    >
                      <span>🔍 Consultar / Editar Candidatura</span>
                    </button>
                    <Link 
                      to="/login"
                      className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-black text-xs uppercase tracking-wider px-6 py-4 rounded-xl transition duration-300 shadow-xs text-center flex items-center justify-center"
                    >
                      Aceder ao Diário de Classe
                    </Link>
                  </div>
                </div>
                <div className="md:col-span-5 relative">
                  <div className="aspect-video md:aspect-square bg-slate-200 rounded-[2rem] overflow-hidden shadow-lg border border-slate-100">
                    <img 
                      src="https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&q=80&w=600" 
                      alt="Professores" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeRoleTab === 'guardian' && (
              <div className="grid md:grid-cols-12 gap-10 items-center animate-fade-in">
                <div className="md:col-span-7 space-y-6">
                  <div className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
                    👨‍👩‍👦 Acompanhamento de Perto
                  </div>
                  <h3 className="text-3xl font-black text-slate-900">Saber do Sucesso Escolar do seu Educando</h3>
                  <p className="text-sm text-slate-500 font-medium leading-relaxed">
                    Tenha acesso imediato a todas as informações escolares do seu educando diretamente no telemóvel. Acompanhe avaliações, pautas, frequência às aulas e efetue pagamentos com segurança.
                  </p>
                  <ul className="space-y-3">
                    {[
                      'Alertas de notas de provas e boletins de notas trimestrais imediatos',
                      'Notificação instantânea de faltas ou problemas de comportamento',
                      'Histórico financeiro completo com emissão de recibos e referências digitais',
                      'Avisos gerais da escola e calendário de reuniões de encarregados'
                    ].map((benefit, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs font-bold text-slate-700">
                        <span className="text-emerald-500 text-sm mt-0.5">✔</span>
                        {benefit}
                      </li>
                    ))}
                  </ul>
                  <div className="pt-4">
                    <Link 
                      to="/login"
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-wider px-8 py-4 rounded-xl transition duration-300 shadow-md inline-block"
                    >
                      Ver Área do Encarregado
                    </Link>
                  </div>
                </div>
                <div className="md:col-span-5 relative">
                  <div className="aspect-video md:aspect-square bg-slate-200 rounded-[2rem] overflow-hidden shadow-lg border border-slate-100">
                    <img 
                      src="https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&q=80&w=600" 
                      alt="Encarregados" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeRoleTab === 'student' && (
              <div className="grid md:grid-cols-12 gap-10 items-center animate-fade-in">
                <div className="md:col-span-7 space-y-6">
                  <div className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-700 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
                    🎓 O Teu Portal Estudantil
                  </div>
                  <h3 className="text-3xl font-black text-slate-900">Acelera o Teu Desempenho e Organização</h3>
                  <p className="text-sm text-slate-500 font-medium leading-relaxed">
                    Garante acesso instantâneo ao teu calendário escolar, avaliações, sumários e horários de exames. Apresenta o teu Cartão de Estudante Digital com QR Code no telemóvel para acessos rápidos.
                  </p>
                  <ul className="space-y-3">
                    {[
                      'Consulta de notas, pautas e classificações em tempo real',
                      'Cartão de estudante digital com QR Code no telemóvel',
                      'Download de materiais, apostilas de professores e exercícios extra',
                      'Controle de faltas integrado para saberes o teu nível de assiduidade'
                    ].map((benefit, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs font-bold text-slate-700">
                        <span className="text-emerald-500 text-sm mt-0.5">✔</span>
                        {benefit}
                      </li>
                    ))}
                  </ul>
                  <div className="pt-4">
                    <Link 
                      to="/login"
                      className="bg-amber-600 hover:bg-amber-700 text-white font-black text-xs uppercase tracking-wider px-8 py-4 rounded-xl transition duration-300 shadow-md inline-block"
                    >
                      Aceder ao Portal do Aluno
                    </Link>
                  </div>
                </div>
                <div className="md:col-span-5 relative">
                  <div className="aspect-video md:aspect-square bg-slate-200 rounded-[2rem] overflow-hidden shadow-lg border border-slate-100">
                    <img 
                      src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=600" 
                      alt="Alunos" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>
      </section>

      {/* PROFESSIONAL CONTACT & PARTNER EXPRESSION */}
      <section id="contact" className="py-24 bg-white border-t border-slate-100 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-12 gap-16">
            
            {/* Left Column: Contact info & value prop */}
            <div className="md:col-span-5 space-y-8">
              <div>
                <div className="inline-flex items-center gap-1.5 bg-slate-50 text-slate-700 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border border-slate-100 mb-4">
                  📞 Parcerias & Suporte
                </div>
                <h2 className="text-4xl font-black text-slate-900 tracking-tight uppercase leading-none">Contacto Oficial</h2>
                <p className="text-gray-500 font-bold uppercase text-xs tracking-widest mt-2">
                  {supportConfig.partnerHeadline || 'Estamos prontos para atender a sua escola e tirar as suas dúvidas'}
                </p>
              </div>

              <p className="text-sm text-slate-500 font-medium leading-relaxed">
                {supportConfig.partnerSubtext || (
                  <>Seja um parceiro do ecossistema <span className="font-bold text-slate-800">Teu Futuro</span> e impulsione a captação de novos alunos, simplifique a cobrança de propinas e melhore a relação com os encarregados de educação.</>
                )}
              </p>

              <div className="space-y-6 pt-4">
                <div className="flex gap-4 items-start">
                  <div className="w-11 h-11 rounded-xl bg-green-50 text-green-600 flex items-center justify-center shrink-0 border border-green-100">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-wider">Ligue ou WhatsApp</p>
                    <p className="text-sm font-black text-slate-800 mt-0.5">{supportConfig.phone || supportConfig.whatsapp || '+244 975 391 163'}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{supportConfig.phoneAvailability || 'Disponível de Segunda a Sábado, das 8h às 18h'}</p>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-wider">E-mail Oficial</p>
                    <p className="text-sm font-black text-slate-800 mt-0.5">{supportConfig.email || supportConfig.gmail || 'contacto@teufuturo.ao'}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{supportConfig.emailResponseTime || 'Respondemos em até 24 horas úteis'}</p>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 border border-indigo-100">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-wider">Sede Central</p>
                    <p className="text-sm font-black text-slate-800 mt-0.5">{supportConfig.address || 'Edifício Panda Floriano, 2º Andar'}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{supportConfig.municipalityProvince || 'Viana, Luanda, Angola'}</p>
                  </div>
                </div>

                {/* Facebook Official Link */}
                {(supportConfig.facebookUrl || true) && (
                  <div className="flex gap-4 items-start">
                    <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#1877F2] flex items-center justify-center shrink-0 border border-blue-100">
                      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                        <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-wider">Página Oficial</p>
                      <a
                        href={supportConfig.facebookUrl || 'https://www.facebook.com/profile.php?id=61593766170091&mibextid=wwXIfr&mibextid=wwXIfr'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-black text-[#1877F2] hover:underline inline-flex items-center gap-1.5 mt-0.5"
                        title="Visitar nossa Página Oficial no Facebook"
                      >
                        <span>{supportConfig.facebookName || 'Facebook'}</span>
                        <span className="text-[10px] text-slate-400">↗</span>
                      </a>
                      <p className="text-xs text-slate-400 mt-0.5">Acompanhe as nossas novidades e publicações oficiais</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Small Visual Map/Network mockup */}
              <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 space-y-3 relative overflow-hidden">
                <div className="absolute right-0 bottom-0 opacity-10">
                  <svg className="w-24 h-24 text-slate-900" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
                  </svg>
                </div>
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-wider">Presença Nacional</p>
                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  Atendemos escolas e institutos superiores em todas as 18 províncias com parceiros técnicos locais autorizados.
                </p>
              </div>
            </div>

            {/* Right Column: Inline Expression of Interest Form */}
            <div className="md:col-span-7">
              <div className="bg-slate-50 border border-slate-100 p-8 md:p-10 rounded-[2.5rem] shadow-xl shadow-slate-100/50">
                {!isPartnerSubmitted ? (
                  <form onSubmit={handlePartnerSubmit} className="space-y-6">
                    <div>
                      <h3 className="text-2xl font-black text-slate-900 uppercase">Expressar Interesse</h3>
                      <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Preencha o formulário rápido para entrarmos em contacto</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {/* School Name */}
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-700 uppercase tracking-wider block">Nome da Instituição *</label>
                        <input
                          type="text"
                          required
                          name="schoolName"
                          value={partnerForm.schoolName}
                          onChange={handlePartnerChange}
                          placeholder="Ex: Instituto Chicomo do Huambo"
                          className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition"
                        />
                      </div>

                      {/* Representative Name */}
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-700 uppercase tracking-wider block">Seu Nome Completo *</label>
                        <input
                          type="text"
                          required
                          name="partnerName"
                          value={partnerForm.partnerName}
                          onChange={handlePartnerChange}
                          placeholder="Ex: Dr. Afonso Kipipa"
                          className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition"
                        />
                      </div>

                      {/* WhatsApp */}
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-700 uppercase tracking-wider block">WhatsApp ou Telefone *</label>
                        <input
                          type="tel"
                          required
                          name="whatsapp"
                          value={partnerForm.whatsapp}
                          onChange={handlePartnerChange}
                          placeholder="Ex: 923 000 000"
                          className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition"
                        />
                      </div>

                      {/* Province */}
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-700 uppercase tracking-wider block">Província</label>
                        <select
                          name="province"
                          value={partnerForm.province}
                          onChange={handlePartnerChange}
                          className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs font-bold outline-none cursor-pointer focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition appearance-none animate-none"
                        >
                          {PROVINCES.map(p => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </div>

                      {/* Interest Level */}
                      <div className="space-y-2 sm:col-span-2">
                        <label className="text-[10px] font-black text-slate-700 uppercase tracking-wider block">Módulos de Maior Interesse</label>
                        <select
                          name="interestLevel"
                          value={partnerForm.interestLevel}
                          onChange={handlePartnerChange}
                          className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs font-bold outline-none cursor-pointer focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition appearance-none"
                        >
                          <option value="Completo">Pacote Completo (Financeiro, Secretaria, Alunos e Professores)</option>
                          <option value="Apenas Financeiro">Apenas Financeiro (Controlo de Propinas, Faturas e Caixa)</option>
                          <option value="Apenas Pedagógico">Apenas Pedagógico (Notas, Presenças, Alunos e Professores)</option>
                          <option value="Outro">Apenas Website Institucional e Divulgação</option>
                        </select>
                      </div>

                      {/* Message */}
                      <div className="space-y-2 sm:col-span-2">
                        <label className="text-[10px] font-black text-slate-700 uppercase tracking-wider block">Breve Mensagem (Opcional)</label>
                        <textarea
                          name="message"
                          value={partnerForm.message}
                          onChange={handlePartnerChange}
                          rows={3}
                          placeholder="Conte-nos o principal desafio administrativo ou financeiro da sua instituição hoje..."
                          className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition"
                        ></textarea>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white font-black uppercase text-xs tracking-wider py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 group cursor-pointer"
                    >
                      <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      Registrar Interesse como Parceiro
                    </button>
                  </form>
                ) : (
                  <div className="py-12 text-center space-y-6">
                    <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto border-4 border-blue-100 shadow-md">
                      <CheckCircle className="w-8 h-8" />
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-xl font-black text-slate-900">Interesse Registrado!</h4>
                      <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Panda Goods CRM Ativo</p>
                      <p className="text-xs text-slate-600 leading-relaxed font-medium">
                        Agradecemos o seu contacto, <span className="font-bold text-slate-800">{partnerForm.partnerName}</span>! Registamos com sucesso a candidatura de parceria do <span className="font-bold text-slate-800">{partnerForm.schoolName}</span>.
                      </p>
                    </div>
                    <div className="p-4 bg-white rounded-2xl border border-slate-100 text-left space-y-1">
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-wider">Canal Exclusivo</p>
                      <p className="text-xs text-slate-600 font-medium">
                        O nosso Diretor Comercial entrará em contacto directo via WhatsApp ou chamada telefónica em menos de 24 horas no número <span className="font-bold text-slate-800">{partnerForm.whatsapp}</span>.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setIsPartnerSubmitted(false);
                        setPartnerForm({
                          schoolName: '',
                          partnerName: '',
                          whatsapp: '',
                          province: 'Luanda',
                          interestLevel: 'Completo',
                          message: ''
                        });
                      }}
                      className="text-slate-400 hover:text-slate-700 text-xs font-black uppercase tracking-wider"
                    >
                      Enviar Outro Formulário
                    </button>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* DEDICATED TEACHER RECRUITMENT & TALENT POOL SECTION */}
      <section className="py-24 bg-gradient-to-b from-slate-900 via-slate-900 to-emerald-950 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-yellow-400 animate-pulse" />
              Oportunidades para Educadores
            </div>
            
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              É Professor? Candidate-se aos Melhores Colégios do País
            </h2>
            
            <p className="text-sm sm:text-base text-slate-300 font-medium leading-relaxed max-w-2xl mx-auto">
              Crie o seu perfil profissional no ecossistema <span className="text-emerald-400 font-black">Teu Futuro</span>. Os diretores e coordenadores pedagógicos dos colégios pesquisam candidatos qualificados por disciplina e entram em contacto direto consigo via WhatsApp.
            </p>
          </div>

          {/* 3 STEPS GRID */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-md hover:bg-white/10 transition-all duration-300 relative group">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-black text-xl mb-6 border border-emerald-500/30 group-hover:scale-110 transition">
                1
              </div>
              <h3 className="text-lg font-black text-white mb-2">Cadastre o Seu Perfil & Habilitações</h3>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                Indique a sua formação académica (Magistério, Licenciatura, Mestrado), universidade, província e anos de experiência em sala de aula.
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-md hover:bg-white/10 transition-all duration-300 relative group">
              <div className="w-14 h-14 rounded-2xl bg-teal-500/20 text-teal-400 flex items-center justify-center font-black text-xl mb-6 border border-teal-500/30 group-hover:scale-110 transition">
                2
              </div>
              <h3 className="text-lg font-black text-white mb-2">Defina Disciplinas & Turnos</h3>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                Selecione as disciplinas que leciona (Matemática, Física, Línguas, TIC, etc.) e os turnos de preferência (Manhã, Tarde ou Tempo Inteiro).
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-md hover:bg-white/10 transition-all duration-300 relative group">
              <div className="w-14 h-14 rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-black text-xl mb-6 border border-cyan-500/30 group-hover:scale-110 transition">
                3
              </div>
              <h3 className="text-lg font-black text-white mb-2">Seja Selecionado pelos Colégios</h3>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                Receba contactos diretos das direções escolares para agendamento de entrevistas e contratação formal.
              </p>
            </div>

          </div>

          {/* CTA CARD */}
          <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 rounded-3xl p-8 sm:p-12 text-center shadow-2xl relative overflow-hidden max-w-4xl mx-auto border border-emerald-400/30">
            <div className="relative z-10 space-y-4">
              <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                Pronto para Expandir a sua Carreira Docente?
              </h3>
              <p className="text-xs sm:text-sm text-emerald-100 max-w-xl mx-auto font-medium">
                O cadastro é 100% gratuito e o seu perfil fica ativo imediatamente no banco de talentos de todo o país.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setIsTeacherModalOpen(true)}
                  id="btn-section-teacher-candidate"
                  className="bg-white text-emerald-900 hover:bg-emerald-50 px-10 py-4.5 rounded-2xl font-black text-sm sm:text-base uppercase tracking-wider transition-all shadow-xl hover:scale-105 active:scale-95 inline-flex items-center gap-2.5 cursor-pointer"
                >
                  <Sparkles className="w-5 h-5 text-emerald-600 animate-bounce" />
                  <span>Preencher Formulário de Candidatura Agora</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Banner de Demonstração */}
      <section className="py-24 bg-gradient-to-r from-emerald-600 to-green-700 relative overflow-hidden text-center text-white">
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-white/5 rounded-full opacity-30 blur-2xl"></div>
        <div className="absolute -bottom-10 -right-10 w-60 h-60 bg-white/5 rounded-full opacity-20 blur-3xl"></div>
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <h2 className="text-4xl md:text-5xl font-black mb-8 tracking-tight uppercase">Pronto para digitalizar sua escola?</h2>
          <p className="text-lg md:text-xl text-green-50 mb-12 max-w-2xl mx-auto leading-relaxed font-bold">
            Solicite uma demonstração gratuita guiada de 15 minutos e descubra como o Teu Futuro pode aumentar as matrículas e organizar a sua secretaria sem qualquer compromisso.
          </p>
          <button 
            onClick={() => setIsModalOpen(true)}
            id="btn-footer-demo"
            className="bg-white text-green-600 hover:bg-green-50 px-12 py-6 rounded-2xl font-black text-xl hover:scale-105 transition-all shadow-2xl shadow-black/10 inline-flex items-center gap-3 cursor-pointer"
          >
            <Sparkles className="w-6 h-6 text-green-600 animate-bounce" />
            Solicitar Demonstração Gratuita
          </button>
        </div>
      </section>

      {/* FLOATING ACTION BUTTON */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setIsModalOpen(true)}
          id="btn-floating-demo"
          className="bg-green-600 text-white p-4 sm:px-6 sm:py-4 rounded-full shadow-2xl hover:bg-green-700 transition-all flex items-center gap-3 border-4 border-white font-black text-sm group cursor-pointer"
          title="Pedir Demo Grátis"
        >
          <Sparkles className="w-5 h-5 animate-pulse text-yellow-300" />
          <span className="hidden sm:inline">Solicitar Demo Grátis!</span>
        </button>
      </div>

      {/* GORGEOUS DEMO REQUEST MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl relative overflow-hidden my-8 max-h-[90vh] flex flex-col border border-slate-100">
            
            {/* Header decorativo do Modal */}
            <div className="bg-gradient-to-r from-green-600 to-emerald-700 p-8 text-white shrink-0 relative">
              <button 
                onClick={handleReset}
                className="absolute top-6 right-6 text-white/80 hover:text-white bg-black/15 hover:bg-black/30 w-10 h-10 rounded-full flex items-center justify-center transition-all text-xl"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="flex items-center gap-3 mb-2">
                <span className="bg-white/20 text-white px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-yellow-300 animate-spin-slow" />
                  Sem compromisso
                </span>
              </div>
              <h3 className="text-3xl font-black tracking-tight">Solicitar Demonstração Gratuita</h3>
              <p className="text-green-100 mt-1.5 text-sm font-medium">
                Insira os dados da sua instituição. Um de nossos especialistas apresentará a plataforma de forma personalizada para sua equipe.
              </p>
            </div>

            {/* Conteúdo / Form do Modal */}
            <div className="p-8 overflow-y-auto flex-1">
              {!isSubmitted ? (
                <form onSubmit={handleSubmit} className="space-y-6">
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Nome da Escola */}
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">
                        Nome da Escola / Empresa <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                          <Building className="w-4 h-4" />
                        </span>
                        <input
                          type="text"
                          required
                          name="schoolName"
                          value={formData.schoolName}
                          onChange={handleInputChange}
                          placeholder="Ex: Complexo Escolar Esperança"
                          className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold placeholder-slate-400 outline-none focus:bg-white focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                        />
                      </div>
                    </div>

                    {/* Nome do Responsável */}
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">
                        Nome do Responsável <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                          <User className="w-4 h-4" />
                        </span>
                        <input
                          type="text"
                          required
                          name="responsibleName"
                          value={formData.responsibleName}
                          onChange={handleInputChange}
                          placeholder="Seu nome completo"
                          className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold placeholder-slate-400 outline-none focus:bg-white focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                        />
                      </div>
                    </div>

                    {/* Cargo */}
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">
                        Cargo / Função
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                          <Briefcase className="w-4 h-4" />
                        </span>
                        <input
                          type="text"
                          name="role"
                          value={formData.role}
                          onChange={handleInputChange}
                          placeholder="Ex: Diretor Geral, Coordenador"
                          className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold placeholder-slate-400 outline-none focus:bg-white focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                        />
                      </div>
                    </div>

                    {/* Telefone / WhatsApp */}
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">
                        Telefone / WhatsApp <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                          <Phone className="w-4 h-4" />
                        </span>
                        <input
                          type="tel"
                          required
                          name="whatsapp"
                          value={formData.whatsapp}
                          onChange={handleInputChange}
                          placeholder="Ex: 923 000 000"
                          className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold placeholder-slate-400 outline-none focus:bg-white focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                        />
                      </div>
                    </div>

                    {/* Correio Eletrónico */}
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">
                        Correio Eletrónico (E-mail)
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                          <Mail className="w-4 h-4" />
                        </span>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="Ex: diretor@escola.ao"
                          className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold placeholder-slate-400 outline-none focus:bg-white focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                        />
                      </div>
                    </div>

                    {/* Província */}
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">
                        Província
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                          <MapPin className="w-4 h-4" />
                        </span>
                        <select
                          name="province"
                          value={formData.province}
                          onChange={handleInputChange}
                          className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none focus:bg-white focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all appearance-none cursor-pointer"
                        >
                          {PROVINCES.map(prov => (
                            <option key={prov} value={prov}>{prov}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Número de Alunos */}
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">
                        Número Estimado de Alunos
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                          <GraduationCap className="w-4 h-4" />
                        </span>
                        <input
                          type="number"
                          name="estimatedStudents"
                          min="1"
                          value={formData.estimatedStudents}
                          onChange={handleInputChange}
                          placeholder="Ex: 350"
                          className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold placeholder-slate-400 outline-none focus:bg-white focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                        />
                      </div>
                    </div>

                    {/* Mensagem */}
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">
                        Observações ou Dúvidas Adicionais
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-3 text-slate-400">
                          <MessageSquare className="w-4 h-4" />
                        </span>
                        <textarea
                          name="message"
                          value={formData.message}
                          onChange={handleInputChange}
                          rows={3}
                          placeholder="Fale um pouco sobre os desafios da sua escola ou o que mais gostaria de conhecer..."
                          className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium placeholder-slate-400 outline-none focus:bg-white focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                        ></textarea>
                      </div>
                    </div>
                  </div>

                  {/* Termos e Envio */}
                  <div className="border-t pt-6 flex flex-col sm:flex-row gap-4 items-center justify-between">
                    <p className="text-xs text-slate-400 font-medium leading-relaxed max-w-sm">
                      Ao enviar, você autoriza nossa equipe de suporte a entrar em contacto consigo via WhatsApp ou telefone para agendar a demonstração.
                    </p>
                    <button
                      type="submit"
                      id="btn-submit-demo"
                      className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white font-black uppercase text-sm tracking-wider px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 group cursor-pointer"
                    >
                      <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      Enviar Solicitação
                    </button>
                  </div>

                </form>
              ) : (
                <div className="py-12 px-4 text-center max-w-md mx-auto space-y-6">
                  <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center text-green-500 mx-auto border-4 border-green-100 shadow-xl shadow-green-50 animate-bounce">
                    <CheckCircle className="w-10 h-10" />
                  </div>
                  
                  <div className="space-y-2">
                    <h4 className="text-2xl font-black text-slate-900">Solicitação Enviada!</h4>
                    <p className="text-slate-500 font-medium leading-relaxed">
                      Muito obrigado, <span className="font-bold text-slate-800">{formData.responsibleName}</span>! Os dados do <span className="font-bold text-slate-800">{formData.schoolName}</span> foram registados com sucesso no ecossistema do <span className="text-green-600 font-bold">Teu Futuro</span>.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Próximo Passo</p>
                    <p className="text-xs text-slate-600 font-medium">
                      O nosso consultor técnico entrará em contacto no número <span className="font-bold text-slate-800">{formData.whatsapp}</span> em até 2 horas úteis.
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 pt-2">
                    <a
                      href={`https://wa.me/244${formData.whatsapp.replace(/\s+/g, '')}?text=Olá%20Panda%20Goods,%20acabei%20de%20solicitar%20uma%20demonstração%20para%20o%20${encodeURIComponent(formData.schoolName)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg"
                    >
                      💬 Falar Imediatamente no WhatsApp
                    </a>
                    <button
                      onClick={handleReset}
                      className="w-full text-slate-400 font-black text-xs uppercase tracking-wider py-2 hover:text-slate-600 transition-colors"
                    >
                      Fechar Janela
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* TEACHER CANDIDATE MODAL */}
      <TeacherCandidateModal
        isOpen={isTeacherModalOpen}
        onClose={() => setIsTeacherModalOpen(false)}
        schools={availableSchools}
        initialMode={teacherModalMode}
      />
    </div>
  );
};

const RoleCard: React.FC<{ icon: string; title: string; desc: string }> = ({ icon, title, desc }) => (
  <div className="bg-white p-10 rounded-[2.5rem] border border-gray-150 shadow-md hover:shadow-2xl hover:-translate-y-2 transition-all duration-300">
    <div className="text-5xl mb-6">{icon}</div>
    <h3 className="text-2xl font-black text-gray-900 mb-4">{title}</h3>
    <p className="text-slate-500 font-bold text-sm leading-relaxed">{desc}</p>
  </div>
);

export default LandingPage;
