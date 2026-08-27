import React, { useState, useEffect } from 'react';
import { 
  TeacherCandidate, 
  CandidateAcademicDegree, 
  EducationLevel, 
  User
} from '../types';
import { 
  listenToTeacherCandidates, 
  saveTeacherCandidateToFirestore, 
  updateTeacherCandidateInFirestore,
  INITIAL_TEACHER_CANDIDATES
} from '../utils/firebase';
import { logUserActivity } from '../utils/auditLogger';
import { 
  GraduationCap, 
  Award, 
  BookOpen, 
  Briefcase, 
  CheckCircle2, 
  Eye, 
  Bell, 
  FileText, 
  Sparkles, 
  Phone, 
  Mail, 
  MapPin, 
  Calendar, 
  Clock, 
  Send, 
  Edit3, 
  Save, 
  Plus, 
  X, 
  Check, 
  ExternalLink,
  ShieldCheck,
  Building2,
  DollarSign
} from 'lucide-react';

const PROVINCES = [
  'Luanda', 'Benguela', 'Huambo', 'Huíla', 'Cabinda', 
  'Namibe', 'Cunene', 'Bié', 'Moxico', 'Quando Cubango', 
  'Malanje', 'Uíge', 'Zaire', 'Kwanza Sul', 'Kwanza Norte', 
  'Bengo', 'Lunda Norte', 'Lunda Sul'
];

interface TeacherProfileApplicationConsoleProps {
  user: User | null;
}

const COMMON_SKILLS = [
  'Metodologias Ativas',
  'Gestão de Turmas Numerosas',
  'Tecnologias Educativas / TIC',
  'Avaliação Formativa',
  'Preparação para Exames Nacionais',
  'STEM / Robótica',
  'Inclusão & Educação Especial',
  'Inglês Fluente',
  'Lousa Digital & Apresentações',
  'Orientação Vocacional',
  'Didática do Ensino Médio',
  'Alfabetização & Letramento',
  'Laboratório Experimental'
];

const COMMON_SUBJECTS = [
  'Língua Portuguesa',
  'Matemática',
  'Física',
  'Química',
  'Biologia',
  'História',
  'Geografia',
  'Inglês',
  'Francês',
  'Informática / TIC',
  'Educação Visual e Plástica',
  'Educação Física',
  'Filosofia',
  'Sociologia',
  'Economia',
  'Contabilidade'
];

export const TeacherProfileApplicationConsole: React.FC<TeacherProfileApplicationConsoleProps> = ({ user }) => {
  const [candidateProfile, setCandidateProfile] = useState<TeacherCandidate | null>(null);
  const [activeSection, setActiveSection] = useState<'profile' | 'applications' | 'notifications'>('profile');
  const [toastMessage, setToastMessage] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);

  // Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [gender, setGender] = useState<'Masculino' | 'Feminino' | 'Outro'>('Masculino');
  const [province, setProvince] = useState('Luanda');
  const [municipality, setMunicipality] = useState('Viana');
  const [address, setAddress] = useState('');
  const [academicDegree, setAcademicDegree] = useState<CandidateAcademicDegree>('Licenciatura');
  const [institutionName, setInstitutionName] = useState('');
  const [courseGraduated, setCourseGraduated] = useState('');
  const [graduationYear, setGraduationYear] = useState('2020');
  const [experienceYears, setExperienceYears] = useState<number>(3);
  const [teachingLevels, setTeachingLevels] = useState<EducationLevel[]>(['Ensino Secundário', 'Médio']);
  const [subjects, setSubjects] = useState<string[]>(['Matemática']);
  const [newSubjectInput, setNewSubjectInput] = useState('');
  const [skills, setSkills] = useState<string[]>(['Metodologias Ativas', 'Tecnologias Educativas / TIC']);
  const [newSkillInput, setNewSkillInput] = useState('');
  const [workRegime, setWorkRegime] = useState<'Tempo Inteiro' | 'Tempo Parcial' | 'Turno da Manhã' | 'Turno da Tarde' | 'Turno da Noite' | 'Flexível'>('Tempo Inteiro');
  const [bio, setBio] = useState('');
  const [salaryExpectation, setSalaryExpectation] = useState('180.000 Kz - 250.000 Kz');
  const [cvFileName, setCvFileName] = useState('Curriculo_Pedagogico_2026.pdf');
  const [isGlobalApplication, setIsGlobalApplication] = useState(true);

  // Listen to Candidate data in Realtime
  useEffect(() => {
    const unsubscribe = listenToTeacherCandidates((candidates) => {
      // Look for candidate matching current user by email or ID
      const userEmail = user?.email?.toLowerCase();
      const userId = user?.id;

      let found = candidates.find(c => 
        (userEmail && c.email.toLowerCase() === userEmail) || 
        (userId && c.id === userId)
      );

      if (!found && candidates.length > 0) {
        // Fallback: use first candidate or matching name for demo
        const nameMatch = user?.name ? candidates.find(c => c.fullName.toLowerCase().includes(user.name.toLowerCase())) : null;
        found = nameMatch || candidates[0];
      }

      if (found) {
        setCandidateProfile(found);
        populateForm(found);
      } else {
        // Create initial placeholder if none exists
        const initialCand: TeacherCandidate = {
          id: user?.id || `cand-${Date.now()}`,
          protocolNumber: `CAND-2026-${Math.floor(1000 + Math.random() * 9000)}`,
          fullName: user?.name || 'Prof. Docente Teu Futuro',
          email: user?.email || 'professor@teufuturo.ao',
          whatsapp: user?.phone || '923000000',
          gender: 'Masculino',
          province: 'Luanda',
          municipality: 'Viana',
          academicDegree: 'Licenciatura',
          institutionName: 'ISCED Luanda',
          courseGraduated: 'Licenciatura em Ensino',
          graduationYear: '2020',
          teachingLevels: ['Ensino Secundário', 'Médio'],
          subjects: ['Matemática'],
          skills: ['Metodologias Ativas', 'Tecnologias Educativas / TIC'],
          experienceYears: 3,
          workRegime: 'Tempo Inteiro',
          isGlobalApplication: true,
          bio: 'Professor dedicado e comprometido com o sucesso académico dos estudantes angolanos.',
          salaryExpectation: '180.000 Kz - 250.000 Kz',
          status: 'available',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        setCandidateProfile(initialCand);
        populateForm(initialCand);
      }
    });

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [user]);

  const populateForm = (cand: TeacherCandidate) => {
    setFullName(cand.fullName || '');
    setEmail(cand.email || '');
    setWhatsapp(cand.whatsapp || '');
    setGender(cand.gender || 'Masculino');
    setProvince(cand.province || 'Luanda');
    setMunicipality(cand.municipality || 'Viana');
    setAddress(cand.address || '');
    setAcademicDegree(cand.academicDegree || 'Licenciatura');
    setInstitutionName(cand.institutionName || '');
    setCourseGraduated(cand.courseGraduated || '');
    setGraduationYear(cand.graduationYear || '2020');
    setExperienceYears(cand.experienceYears || 0);
    setTeachingLevels(cand.teachingLevels || ['Ensino Secundário']);
    setSubjects(cand.subjects || ['Matemática']);
    setSkills(cand.skills || ['Metodologias Ativas']);
    setWorkRegime(cand.workRegime || 'Tempo Inteiro');
    setBio(cand.bio || '');
    setSalaryExpectation(cand.salaryExpectation || '180.000 Kz - 250.000 Kz');
    setCvFileName(cand.cvFileName || 'Curriculo_Pedagogico_2026.pdf');
    setIsGlobalApplication(cand.isGlobalApplication ?? true);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4500);
  };

  const handleToggleLevel = (lvl: EducationLevel) => {
    if (teachingLevels.includes(lvl)) {
      if (teachingLevels.length > 1) {
        setTeachingLevels(teachingLevels.filter(l => l !== lvl));
      }
    } else {
      setTeachingLevels([...teachingLevels, lvl]);
    }
  };

  const handleToggleSubject = (sub: string) => {
    if (subjects.includes(sub)) {
      if (subjects.length > 1) {
        setSubjects(subjects.filter(s => s !== sub));
      }
    } else {
      setSubjects([...subjects, sub]);
    }
  };

  const handleAddCustomSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectInput.trim()) return;
    if (!subjects.includes(newSubjectInput.trim())) {
      setSubjects([...subjects, newSubjectInput.trim()]);
    }
    setNewSubjectInput('');
  };

  const handleToggleSkill = (sk: string) => {
    if (skills.includes(sk)) {
      setSkills(skills.filter(s => s !== sk));
    } else {
      setSkills([...skills, sk]);
    }
  };

  const handleAddCustomSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillInput.trim()) return;
    if (!skills.includes(newSkillInput.trim())) {
      setSkills([...skills, newSkillInput.trim()]);
    }
    setNewSkillInput('');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    const now = new Date().toISOString();
    const candId = candidateProfile?.id || user?.id || `cand-${Date.now()}`;
    const proto = candidateProfile?.protocolNumber || `CAND-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const updatedCandidate: TeacherCandidate = {
      ...(candidateProfile || {}),
      id: candId,
      protocolNumber: proto,
      fullName: fullName.trim(),
      email: email.trim(),
      whatsapp: whatsapp.trim(),
      gender,
      province,
      municipality,
      address,
      academicDegree,
      institutionName: institutionName.trim(),
      courseGraduated: courseGraduated.trim(),
      graduationYear,
      experienceYears: Number(experienceYears) || 0,
      teachingLevels,
      subjects,
      skills,
      workRegime,
      bio: bio.trim(),
      salaryExpectation: salaryExpectation.trim(),
      cvFileName,
      isGlobalApplication,
      status: candidateProfile?.status || 'available',
      createdAt: candidateProfile?.createdAt || now,
      updatedAt: now,
      schoolViews: candidateProfile?.schoolViews || [],
      notifications: candidateProfile?.notifications || [],
      schoolReviews: candidateProfile?.schoolReviews || {}
    };

    try {
      await saveTeacherCandidateToFirestore(updatedCandidate);
      setCandidateProfile(updatedCandidate);
      
      // Update local storage cache
      try {
        const cached: TeacherCandidate[] = JSON.parse(localStorage.getItem('tf_teacher_candidates') || '[]');
        const idx = cached.findIndex(c => c.id === candId);
        if (idx >= 0) {
          cached[idx] = updatedCandidate;
        } else {
          cached.unshift(updatedCandidate);
        }
        localStorage.setItem('tf_teacher_candidates', JSON.stringify(cached));
      } catch (err) {
        console.warn("Could not cache candidate profile:", err);
      }

      // Log user activity
      logUserActivity(
        user,
        'Atualização de Perfil Profissional',
        'Recrutamento & Candidaturas',
        `Professor ${fullName} atualizou o seu currículo, competências e preferências pedagógicas.`
      );

      showToast('Perfil profissional e currículo atualizados com sucesso!');
    } catch (err) {
      console.error('Erro ao salvar perfil de candidatura:', err);
      showToast('Perfil salvo no armazenamento local.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleMarkNotificationRead = async (notifId: string) => {
    if (!candidateProfile) return;
    const updatedNotifs = (candidateProfile.notifications || []).map(n => 
      n.id === notifId ? { ...n, read: true } : n
    );

    try {
      await updateTeacherCandidateInFirestore(candidateProfile.id, {
        notifications: updatedNotifs
      });
      setCandidateProfile({
        ...candidateProfile,
        notifications: updatedNotifs
      });
    } catch (e) {
      console.warn("Could not mark notification as read:", e);
    }
  };

  const totalViews = candidateProfile?.schoolViews?.length || 0;
  const notifications = candidateProfile?.notifications || [];
  const unreadNotifs = notifications.filter(n => !n.read).length;
  const schoolReviews = Object.entries(candidateProfile?.schoolReviews || {});

  return (
    <div className="space-y-6" id="teacher-candidacy-section">
      
      {/* HEADER HERO */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 opacity-10 pointer-events-none flex items-center pr-6">
          <GraduationCap className="w-64 h-64 text-white" />
        </div>

        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest bg-indigo-500/30 text-indigo-300 border border-indigo-400/40 px-3 py-1 rounded-full flex items-center gap-1.5 backdrop-blur-xs">
              <Sparkles className="w-3.5 h-3.5 text-yellow-300 animate-pulse" />
              Banco Nacional de Professores
            </span>
            <span className="text-[10px] font-black uppercase tracking-widest bg-emerald-500/30 text-emerald-300 border border-emerald-400/40 px-2.5 py-1 rounded-full flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              {candidateProfile?.status === 'available' ? 'Perfil Ativo & Disponível' : candidateProfile?.status || 'Ativo'}
            </span>
            <span className="text-[10px] font-mono font-bold bg-white/10 text-white/80 px-2.5 py-1 rounded-full">
              {candidateProfile?.protocolNumber || 'CAND-2026-9012'}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Meu Perfil Profissional & Candidaturas a Escolas
          </h2>
          <p className="text-xs sm:text-sm text-indigo-100 font-medium leading-relaxed">
            Mantenha o seu currículo, competências pedagógicas e disponibilidade sempre atualizados. Os colégios e complexos escolares do ecossistema Teu Futuro consultam este banco para contratação direta de professores.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-xs font-bold text-white flex items-center gap-2">
              <Eye className="w-4 h-4 text-indigo-300" />
              <span>{totalViews} Colégios Visualizaram o Perfil</span>
            </div>
            <div className="bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-xs font-bold text-white flex items-center gap-2">
              <Bell className="w-4 h-4 text-yellow-300" />
              <span>{notifications.length} Notificações ({unreadNotifs} Novas)</span>
            </div>
            <div className="bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-xs font-bold text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-teal-300" />
              <span>{experienceYears} Anos de Experiência</span>
            </div>
          </div>
        </div>
      </div>

      {/* TOAST MESSAGE */}
      {toastMessage && (
        <div className="bg-emerald-600 text-white p-4 rounded-2xl shadow-lg flex items-center gap-3 animate-fade-in text-xs font-black">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* SUB-TABS NAVIGATION */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveSection('profile')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-tight transition-all cursor-pointer ${
            activeSection === 'profile'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Edit3 className="w-4 h-4" />
          <span>Editar Currículo & Competências</span>
        </button>

        <button
          onClick={() => setActiveSection('applications')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-tight transition-all cursor-pointer ${
            activeSection === 'applications'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Status das Candidaturas & Visualizações ({totalViews})</span>
        </button>

        <button
          onClick={() => setActiveSection('notifications')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-tight transition-all cursor-pointer relative ${
            activeSection === 'notifications'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Bell className="w-4 h-4" />
          <span>Alertas & Mensagens de Escolas</span>
          {unreadNotifs > 0 && (
            <span className="bg-rose-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">
              {unreadNotifs}
            </span>
          )}
        </button>
      </div>

      {/* SECTION 1: PROFILE & CV EDIT FORM */}
      {activeSection === 'profile' && (
        <form onSubmit={handleSaveProfile} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-xs space-y-8">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-black text-slate-900 uppercase tracking-tight">
                Ficha Curricular & Perfil Pedagógico
              </h3>
              <p className="text-xs text-slate-400 font-medium">
                Estes dados são exibidos aos gestores escolares durante a triagem de candidatos.
              </p>
            </div>
            <button
              type="submit"
              disabled={isSaving}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-black text-xs uppercase tracking-wider px-6 py-3 rounded-2xl transition-all shadow-md flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'A guardar...' : 'Guardar Alterações'}</span>
            </button>
          </div>

          {/* 1. DADOS PESSOAIS & CONTACTOS */}
          <div className="space-y-4">
            <h4 className="text-xs font-black text-indigo-700 uppercase tracking-wider flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-[10px]">1</span>
              Dados Pessoais & Localização
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400">Nome Completo</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  placeholder="Ex: Lic. Francisco Domingos"
                  className="w-full mt-1 p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400">E-mail Profissional</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="professor@exemplo.com"
                  className="w-full mt-1 p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400">WhatsApp / Telefone (+244)</label>
                <input
                  type="text"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  required
                  placeholder="Ex: 923 881 245"
                  className="w-full mt-1 p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400">Género</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as any)}
                  className="w-full mt-1 p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-indigo-500"
                >
                  <option value="Masculino">Masculino</option>
                  <option value="Feminino">Feminino</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400">Província de Residência</label>
                <select
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="w-full mt-1 p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-indigo-500"
                >
                  {PROVINCES.map((prov) => (
                    <option key={prov} value={prov}>{prov}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400">Município / Bairro</label>
                <input
                  type="text"
                  value={municipality}
                  onChange={(e) => setMunicipality(e.target.value)}
                  placeholder="Ex: Cazenga, Viana, Belas..."
                  className="w-full mt-1 p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* 2. FORMAÇÃO ACADÉMICA & PEDAGÓGICA */}
          <div className="space-y-4 border-t border-slate-100 pt-6">
            <h4 className="text-xs font-black text-indigo-700 uppercase tracking-wider flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-[10px]">2</span>
              Formação Académica & Habilitações
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400">Grau Académico</label>
                <select
                  value={academicDegree}
                  onChange={(e) => setAcademicDegree(e.target.value as any)}
                  className="w-full mt-1 p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-indigo-500"
                >
                  <option value="Licenciatura">Licenciatura</option>
                  <option value="Pós-Graduação">Pós-Graduação</option>
                  <option value="Mestrado">Mestrado</option>
                  <option value="Bacharelado">Bacharelado</option>
                  <option value="Ensino Médio Pedagógico (Magistério / IMEL)">Ensino Médio Pedagógico (Magistério / IMEL)</option>
                  <option value="Doutoramento">Doutoramento</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400">Instituição de Formação</label>
                <input
                  type="text"
                  value={institutionName}
                  onChange={(e) => setInstitutionName(e.target.value)}
                  placeholder="Ex: ISCED Luanda, UAN, IMEL..."
                  required
                  className="w-full mt-1 p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400">Curso Concluído</label>
                <input
                  type="text"
                  value={courseGraduated}
                  onChange={(e) => setCourseGraduated(e.target.value)}
                  placeholder="Ex: Licenciatura em Ensino da Matemática"
                  required
                  className="w-full mt-1 p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400">Ano de Conclusão</label>
                <input
                  type="text"
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
                  placeholder="Ex: 2020"
                  className="w-full mt-1 p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* 3. EXPERIÊNCIA, DISCIPLINAS & NÍVEIS */}
          <div className="space-y-4 border-t border-slate-100 pt-6">
            <h4 className="text-xs font-black text-indigo-700 uppercase tracking-wider flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-[10px]">3</span>
              Experiência & Especialidade Pedagógica
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400">Anos de Experiência Docente</label>
                <div className="flex items-center gap-3 mt-1">
                  <input
                    type="number"
                    min="0"
                    max="45"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(parseInt(e.target.value, 10) || 0)}
                    className="w-24 p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-black text-slate-800 text-center focus:outline-hidden focus:border-indigo-500"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {[0, 1, 2, 3, 5, 8, 10].map(yr => (
                      <button
                        type="button"
                        key={yr}
                        onClick={() => setExperienceYears(yr)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          experienceYears === yr ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {yr === 0 ? 'Iniciante' : `${yr} anos`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400">Regime de Trabalho Preferencial</label>
                <select
                  value={workRegime}
                  onChange={(e) => setWorkRegime(e.target.value as any)}
                  className="w-full mt-1 p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-indigo-500"
                >
                  <option value="Tempo Inteiro">Tempo Inteiro</option>
                  <option value="Tempo Parcial">Tempo Parcial</option>
                  <option value="Turno da Manhã">Turno da Manhã</option>
                  <option value="Turno da Tarde">Turno da Tarde</option>
                  <option value="Turno da Noite">Turno da Noite</option>
                  <option value="Flexível">Flexível</option>
                </select>
              </div>
            </div>

            {/* NÍVEIS DE ENSINO */}
            <div className="space-y-2 pt-2">
              <label className="text-[10px] font-black uppercase text-slate-400">Níveis de Ensino que Leciona</label>
              <div className="flex flex-wrap gap-2">
                {(['Iniciação', 'Ensino Primário', 'Ensino Secundário', 'Médio'] as EducationLevel[]).map(lvl => {
                  const isSelected = teachingLevels.includes(lvl);
                  return (
                    <button
                      type="button"
                      key={lvl}
                      onClick={() => handleToggleLevel(lvl)}
                      className={`px-4 py-2 rounded-2xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer ${
                        isSelected 
                          ? 'bg-teal-600 text-white shadow-xs' 
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                      <span>{lvl}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* DISCIPLINAS */}
            <div className="space-y-2 pt-2">
              <label className="text-[10px] font-black uppercase text-slate-400">Disciplinas & Áreas de Ensino</label>
              <div className="flex flex-wrap gap-1.5">
                {COMMON_SUBJECTS.map(sub => {
                  const isSelected = subjects.includes(sub);
                  return (
                    <button
                      type="button"
                      key={sub}
                      onClick={() => handleToggleSubject(sub)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                        isSelected 
                          ? 'bg-indigo-600 text-white shadow-xs' 
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3" />}
                      <span>{sub}</span>
                    </button>
                  );
                })}
              </div>

              {/* Add Custom Subject */}
              <div className="flex gap-2 max-w-md pt-2">
                <input
                  type="text"
                  placeholder="Adicionar outra disciplina..."
                  value={newSubjectInput}
                  onChange={(e) => setNewSubjectInput(e.target.value)}
                  className="flex-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800"
                />
                <button
                  type="button"
                  onClick={handleAddCustomSubject}
                  className="px-4 py-2.5 bg-slate-800 text-white rounded-xl text-xs font-black hover:bg-black transition flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Adicionar
                </button>
              </div>
            </div>
          </div>

          {/* 4. COMPETÊNCIAS PEDAGÓGICAS E TÉCNICAS */}
          <div className="space-y-4 border-t border-slate-100 pt-6">
            <h4 className="text-xs font-black text-indigo-700 uppercase tracking-wider flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-[10px]">4</span>
              Competências Pedagógicas & Tecnológicas
            </h4>

            <div className="space-y-2">
              <p className="text-xs text-slate-500 font-medium">
                Selecione as competências que definem a sua prática docente. As escolas filtram candidatos por estas habilidades.
              </p>
              <div className="flex flex-wrap gap-2">
                {COMMON_SKILLS.map(sk => {
                  const isSelected = skills.includes(sk);
                  return (
                    <button
                      type="button"
                      key={sk}
                      onClick={() => handleToggleSkill(sk)}
                      className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                        isSelected 
                          ? 'bg-amber-600 text-white shadow-xs' 
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {isSelected ? <Check className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5 text-amber-500" />}
                      <span>{sk}</span>
                    </button>
                  );
                })}
              </div>

              {/* Add Custom Skill */}
              <div className="flex gap-2 max-w-md pt-2">
                <input
                  type="text"
                  placeholder="Adicionar competência personalizada..."
                  value={newSkillInput}
                  onChange={(e) => setNewSkillInput(e.target.value)}
                  className="flex-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800"
                />
                <button
                  type="button"
                  onClick={handleAddCustomSkill}
                  className="px-4 py-2.5 bg-slate-800 text-white rounded-xl text-xs font-black hover:bg-black transition flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Adicionar
                </button>
              </div>
            </div>
          </div>

          {/* 5. BIO, EXPECTATIVA SALARIAL & CURRÍCULO */}
          <div className="space-y-4 border-t border-slate-100 pt-6">
            <h4 className="text-xs font-black text-indigo-700 uppercase tracking-wider flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-[10px]">5</span>
              Biografia, Expectativa Salarial & Ficheiro de Currículo
            </h4>

            <div>
              <label className="text-[10px] font-black uppercase text-slate-400">Biografia & Apresentação Profissional</label>
              <textarea
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Descreva a sua trajetória, filosofia de ensino, projetos realizados e diferenciais pedagógicos..."
                className="w-full mt-1 p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-800 focus:outline-hidden focus:border-indigo-500 leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400">Expectativa Salarial Mensal (Kz)</label>
                <div className="relative mt-1">
                  <input
                    type="text"
                    value={salaryExpectation}
                    onChange={(e) => setSalaryExpectation(e.target.value)}
                    placeholder="Ex: 180.000 Kz - 250.000 Kz"
                    className="w-full pl-10 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-indigo-500"
                  />
                  <DollarSign className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400">Ficheiro do Currículo (PDF/Word)</label>
                <div className="flex items-center gap-2 mt-1">
                  <input
                    type="text"
                    value={cvFileName}
                    onChange={(e) => setCvFileName(e.target.value)}
                    placeholder="Curriculo_Docente_2026.pdf"
                    className="flex-1 p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const newName = prompt('Insira o nome do arquivo de currículo anexado:', cvFileName);
                      if (newName) setCvFileName(newName);
                    }}
                    className="px-4 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <FileText className="w-4 h-4 text-indigo-600" />
                    <span>Anexar CV</span>
                  </button>
                </div>
              </div>
            </div>

            {/* VISIBILIDADE GLOBAL */}
            <div className="p-4 bg-indigo-50/70 border border-indigo-100 rounded-2xl flex items-start gap-3">
              <input
                type="checkbox"
                id="global-visibility"
                checked={isGlobalApplication}
                onChange={(e) => setIsGlobalApplication(e.target.checked)}
                className="mt-1 w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
              />
              <label htmlFor="global-visibility" className="text-xs font-bold text-indigo-950 cursor-pointer">
                Tornar Perfil Visível Globalmente
                <p className="text-[11px] font-normal text-indigo-700 mt-0.5">
                  Permite que todas as escolas, colégios e complexos escolares registados na plataforma Teu Futuro possam visualizar o seu currículo e enviar convites para entrevistas.
                </p>
              </label>
            </div>
          </div>

          {/* SAVE BUTTON BOTTOM */}
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="submit"
              disabled={isSaving}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-black text-xs uppercase tracking-wider px-8 py-4 rounded-2xl transition-all shadow-md flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'A guardar...' : 'Guardar Currículo & Perfil'}</span>
            </button>
          </div>

        </form>
      )}

      {/* SECTION 2: APPLICATIONS STATUS & VIEWS */}
      {activeSection === 'applications' && (
        <div className="space-y-6">
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-xs space-y-6">
            <div>
              <h3 className="text-base font-black text-slate-900 uppercase tracking-tight">
                Escolas que Visualizaram o Seu Perfil
              </h3>
              <p className="text-xs text-slate-400 font-medium">
                Histórico detalhado de acessos e consultas ao seu currículo por gestores escolares.
              </p>
            </div>

            {(!candidateProfile?.schoolViews || candidateProfile.schoolViews.length === 0) ? (
              <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                <Eye className="w-8 h-8 text-slate-400 mx-auto" />
                <h4 className="text-xs font-bold text-slate-700">Ainda sem visualizações registadas</h4>
                <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                  Assim que um colégio consultar a sua ficha no Banco de Talentos, o registo aparecerá aqui em tempo real.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {candidateProfile.schoolViews.map((view, idx) => (
                  <div key={idx} className="p-5 bg-slate-50 hover:bg-slate-100/80 rounded-2xl border border-slate-200/60 transition flex items-center justify-between">
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 bg-indigo-100 text-indigo-700 rounded-2xl flex items-center justify-center font-black">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-slate-900">{view.schoolName}</h4>
                        <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5 font-medium">
                          <Clock className="w-3 h-3" />
                          {new Date(view.viewedAt).toLocaleDateString('pt-AO', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                    <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 px-3 py-1 rounded-full text-[9px] font-black uppercase">
                      Visualizado
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* STATUS IN SPECIFIC SCHOOLS */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-xs space-y-6">
            <div>
              <h3 className="text-base font-black text-slate-900 uppercase tracking-tight">
                Processos Seletivos em Andamento
              </h3>
              <p className="text-xs text-slate-400 font-medium">
                Acompanhe em que etapa a sua candidatura se encontra nos colégios parceiros.
              </p>
            </div>

            {schoolReviews.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                <Briefcase className="w-8 h-8 text-slate-400 mx-auto" />
                <h4 className="text-xs font-bold text-slate-700">Nenhum processo seletivo formal aberto</h4>
                <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                  Quando uma escola avançar a sua candidatura para entrevista ou pré-seleção, o progresso será atualizado nesta lista.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {schoolReviews.map(([schId, rev]) => (
                  <div key={schId} className="p-5 bg-slate-50 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-indigo-600" />
                        <h4 className="text-xs font-black text-slate-900">Colégio ID: {schId}</h4>
                      </div>
                      {rev.internalNotes && (
                        <p className="text-[11px] text-slate-600 bg-white p-2.5 rounded-xl border border-slate-200 max-w-lg">
                          Nota da Direção: &quot;{rev.internalNotes}&quot;
                        </p>
                      )}
                      <p className="text-[10px] text-slate-400">
                        Última atualização: {new Date(rev.reviewedAt).toLocaleDateString('pt-AO')}
                      </p>
                    </div>

                    <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider self-start sm:self-center ${
                      rev.status === 'contratado' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                      rev.status === 'entrevista' ? 'bg-amber-100 text-amber-800 border border-amber-300 animate-pulse' :
                      rev.status === 'selecionado' ? 'bg-teal-100 text-teal-800 border border-teal-300' :
                      'bg-slate-200 text-slate-700'
                    }`}>
                      {rev.status.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECTION 3: NOTIFICATIONS & ALERTS */}
      {activeSection === 'notifications' && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-xs space-y-6">
          <div className="flex justify-between items-center border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-black text-slate-900 uppercase tracking-tight">
                Alertas e Notificações de Recrutamento
              </h3>
              <p className="text-xs text-slate-400 font-medium">
                Notificações enviadas automaticamente sempre que um colégio interagir com o seu perfil.
              </p>
            </div>
            {unreadNotifs > 0 && (
              <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-[10px] font-black uppercase">
                {unreadNotifs} por ler
              </span>
            )}
          </div>

          {notifications.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
              <Bell className="w-8 h-8 text-slate-400 mx-auto" />
              <h4 className="text-xs font-bold text-slate-700">Caixa de notificações vazia</h4>
              <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                Você receberá alertas automáticos quando os colégios visualizarem ou pré-selecionarem o seu perfil.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`p-5 rounded-2xl border transition flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${
                    notif.read 
                      ? 'bg-slate-50 border-slate-200/60 opacity-80' 
                      : 'bg-indigo-50/60 border-indigo-200 shadow-xs'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black shrink-0 ${
                      notif.type === 'interview' ? 'bg-amber-100 text-amber-700' :
                      notif.type === 'hired' ? 'bg-emerald-100 text-emerald-700' :
                      notif.type === 'interest' ? 'bg-teal-100 text-teal-700' :
                      'bg-indigo-100 text-indigo-700'
                    }`}>
                      {notif.type === 'interview' ? <Clock className="w-5 h-5" /> :
                       notif.type === 'hired' ? <CheckCircle2 className="w-5 h-5" /> :
                       notif.type === 'interest' ? <Sparkles className="w-5 h-5" /> :
                       <Eye className="w-5 h-5" />}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-black text-slate-900">{notif.title}</h4>
                        {!notif.read && (
                          <span className="w-2 h-2 rounded-full bg-indigo-600 animate-ping"></span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed font-medium">
                        {notif.message}
                      </p>
                      <p className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                        <Calendar className="w-3 h-3" />
                        {new Date(notif.createdAt).toLocaleDateString('pt-AO', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {!notif.read && (
                      <button
                        onClick={() => handleMarkNotificationRead(notif.id)}
                        className="px-3.5 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-[11px] font-bold transition flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span>Marcar como lido</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
};
