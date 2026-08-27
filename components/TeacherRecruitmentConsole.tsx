import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  MapPin, 
  GraduationCap, 
  BookOpen, 
  Clock, 
  Phone, 
  Mail, 
  MessageSquare, 
  CheckCircle2, 
  Award, 
  UserPlus, 
  Eye, 
  Star, 
  Calendar, 
  Sparkles, 
  FileText, 
  Briefcase, 
  Check, 
  X, 
  ChevronDown,
  Building2,
  ExternalLink,
  Plus,
  Download
} from 'lucide-react';
import { TeacherCandidate, EducationLevel, School, Teacher } from '../types';
import { 
  listenToTeacherCandidates, 
  updateTeacherCandidateInFirestore, 
  saveTeacherToFirestore, 
  saveTeacherCandidateToFirestore,
  INITIAL_TEACHER_CANDIDATES 
} from '../utils/firebase';
import { exportTeacherApplicantsToCSV } from '../utils/csvExporter';

interface Props {
  school: School | any;
  currentTeachers: Teacher[];
  setTeachers: React.Dispatch<React.SetStateAction<Teacher[]>>;
  onOpenCandidateModal?: () => void;
}

const PROVINCES = [
  'Todas as Províncias',
  'Luanda', 'Benguela', 'Huambo', 'Huíla', 'Cabinda', 
  'Namibe', 'Cunene', 'Bié', 'Moxico', 'Quando Cubango', 
  'Malanje', 'Uíge', 'Zaire', 'Kwanza Sul', 'Kwanza Norte', 
  'Bengo', 'Lunda Norte', 'Lunda Sul'
];

const SUBJECT_OPTIONS = [
  'Todas as Disciplinas',
  'Matemática',
  'Física',
  'Química',
  'Biologia',
  'Língua Portuguesa',
  'Língua Inglesa',
  'Língua Francesa',
  'Informática / TIC',
  'História',
  'Geografia',
  'Filosofia',
  'Educação Visual e Plástica',
  'Educação Física',
  'Ensino Primário Geral',
  'Educação de Infância / Iniciação'
];

export const TeacherRecruitmentConsole: React.FC<Props> = ({
  school,
  currentTeachers,
  setTeachers,
  onOpenCandidateModal
}) => {
  const [candidates, setCandidates] = useState<TeacherCandidate[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<TeacherCandidate | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProvince, setSelectedProvince] = useState('Todas as Províncias');
  const [selectedSubject, setSelectedSubject] = useState('Todas as Disciplinas');
  const [selectedLevel, setSelectedLevel] = useState<string>('Todos os Níveis');
  const [selectedRegime, setSelectedRegime] = useState('Todos os Regimes');
  const [selectedExperience, setSelectedExperience] = useState<string>('all');
  const [selectedDegree, setSelectedDegree] = useState<string>('all');
  const [selectedSkill, setSelectedSkill] = useState<string>('all');
  const [sortOption, setSortOption] = useState<'recent' | 'experience_desc' | 'experience_asc' | 'name_asc' | 'degree'>('recent');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  // Status update modal / toast
  const [toastMessage, setToastMessage] = useState<string>('');
  const [internalNoteInput, setInternalNoteInput] = useState('');
  const [isAdmittingModalOpen, setIsAdmittingModalOpen] = useState(false);
  const [admitCandidate, setAdmitCandidate] = useState<TeacherCandidate | null>(null);
  const [admitGrade, setAdmitGrade] = useState('10ª Classe');
  const [admitLevel, setAdmitLevel] = useState<EducationLevel>('Ensino Secundário');

  const schoolId = school?.id || 'demo';
  const schoolName = school?.name || 'Nosso Colégio';

  // Listen to Firestore Candidates in Realtime
  useEffect(() => {
    const unsubscribe = listenToTeacherCandidates((data) => {
      if (data && data.length > 0) {
        setCandidates(data);
      } else {
        setCandidates(INITIAL_TEACHER_CANDIDATES);
      }
    });

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4500);
  };

  // Record school profile view and notify candidate
  const handleOpenCandidateDetails = async (candidate: TeacherCandidate) => {
    setSelectedCandidate(candidate);
    setInternalNoteInput(candidate.schoolReviews?.[schoolId]?.internalNotes || '');

    const now = new Date().toISOString();
    const existingViews = candidate.schoolViews || [];
    const hasViewedToday = existingViews.some(
      v => v.schoolId === schoolId && 
      new Date(v.viewedAt).toDateString() === new Date().toDateString()
    );

    if (!hasViewedToday) {
      const updatedViews = [
        ...existingViews.filter(v => v.schoolId !== schoolId),
        { schoolId, schoolName, viewedAt: now }
      ];

      const newNotif = {
        id: `notif_view_${Date.now()}`,
        schoolId,
        schoolName,
        title: `O colégio "${schoolName}" visualizou o seu perfil`,
        message: `A equipa de Direção e RH do ${schoolName} consultou a sua candidatura e currículo pedagógico no Banco de Professores Teu Futuro.`,
        type: 'view' as const,
        createdAt: now,
        read: false
      };

      const updatedNotifs = [newNotif, ...(candidate.notifications || []).slice(0, 19)];

      try {
        await updateTeacherCandidateInFirestore(candidate.id, {
          schoolViews: updatedViews,
          notifications: updatedNotifs
        });

        // Also add system message for real-time notification
        const msgs = JSON.parse(localStorage.getItem('teu_futuro_messages') || '[]');
        msgs.unshift({
          id: `msg_recruitment_${Date.now()}`,
          fromId: schoolId,
          toId: candidate.id,
          senderName: schoolName,
          senderRole: 'SCHOOL',
          content: `Visualização de Perfil: O colégio "${schoolName}" consultou a sua candidatura docente.`,
          date: now,
          read: false,
          type: 'announcement',
          schoolId: schoolId
        });
        localStorage.setItem('teu_futuro_messages', JSON.stringify(msgs));

        setCandidates(prev => prev.map(c => c.id === candidate.id ? {
          ...c,
          schoolViews: updatedViews,
          notifications: updatedNotifs
        } : c));
      } catch (err) {
        console.warn("Could not save school view notification:", err);
      }
    }
  };

  // Filter and sort candidates matching school criteria
  const filteredCandidates = candidates
    .filter((c) => {
      // School targeting (must be global or include this school)
      if (!c.isGlobalApplication && c.targetSchoolIds && c.targetSchoolIds.length > 0) {
        if (!c.targetSchoolIds.includes(schoolId)) {
          return false;
        }
      }

      // Search term
      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        const matchName = c.fullName.toLowerCase().includes(q);
        const matchSubject = c.subjects.some(s => s.toLowerCase().includes(q));
        const matchCourse = c.courseGraduated.toLowerCase().includes(q);
        const matchInstitution = c.institutionName.toLowerCase().includes(q);
        const matchBio = c.bio.toLowerCase().includes(q);
        if (!matchName && !matchSubject && !matchCourse && !matchInstitution && !matchBio) {
          return false;
        }
      }

      // Province
      if (selectedProvince !== 'Todas as Províncias') {
        if (c.province !== selectedProvince) return false;
      }

      // Subject
      if (selectedSubject !== 'Todas as Disciplinas') {
        if (!c.subjects.some(s => s.toLowerCase().includes(selectedSubject.toLowerCase()))) {
          return false;
        }
      }

      // Experience Filter
      if (selectedExperience !== 'all') {
        if (selectedExperience === '5plus' && c.experienceYears < 5) return false;
        if (selectedExperience === '3to5' && (c.experienceYears < 3 || c.experienceYears > 5)) return false;
        if (selectedExperience === '1to2' && (c.experienceYears < 1 || c.experienceYears > 2)) return false;
        if (selectedExperience === 'entry' && c.experienceYears > 0) return false;
      }

      // Academic Degree Filter
      if (selectedDegree !== 'all') {
        if (!c.academicDegree.toLowerCase().includes(selectedDegree.toLowerCase())) return false;
      }

      // Skill Filter
      if (selectedSkill !== 'all') {
        if (!c.skills || !c.skills.some(sk => sk.toLowerCase().includes(selectedSkill.toLowerCase()))) {
          return false;
        }
      }

      // Level
      if (selectedLevel !== 'Todos os Níveis') {
        if (!c.teachingLevels.includes(selectedLevel as EducationLevel)) return false;
      }

      // Regime
      if (selectedRegime !== 'Todos os Regimes') {
        if (c.workRegime !== selectedRegime) return false;
      }

      // Status filter
      const candidateSchoolReview = c.schoolReviews?.[schoolId];
      const currentSchoolStatus = candidateSchoolReview?.status || 'novo';
      if (statusFilter !== 'all') {
        if (statusFilter === 'novo' && currentSchoolStatus !== 'novo') return false;
        if (statusFilter === 'entrevista' && currentSchoolStatus !== 'entrevista') return false;
        if (statusFilter === 'selecionado' && currentSchoolStatus !== 'selecionado') return false;
        if (statusFilter === 'contratado' && currentSchoolStatus !== 'contratado') return false;
      }

      return true;
    })
    .sort((a, b) => {
      if (sortOption === 'recent') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortOption === 'experience_desc') {
        return b.experienceYears - a.experienceYears;
      }
      if (sortOption === 'experience_asc') {
        return a.experienceYears - b.experienceYears;
      }
      if (sortOption === 'name_asc') {
        return a.fullName.localeCompare(b.fullName);
      }
      if (sortOption === 'degree') {
        return a.academicDegree.localeCompare(b.academicDegree);
      }
      return 0;
    });

  // Change school review status for candidate
  const handleUpdateSchoolStatus = async (
    candidate: TeacherCandidate, 
    newStatus: 'novo' | 'em_analise' | 'entrevista' | 'selecionado' | 'rejeitado' | 'contratado',
    note?: string
  ) => {
    const now = new Date().toISOString();
    const updatedReviews = {
      ...(candidate.schoolReviews || {}),
      [schoolId]: {
        status: newStatus,
        internalNotes: note !== undefined ? note : (candidate.schoolReviews?.[schoolId]?.internalNotes || ''),
        reviewedAt: now
      }
    };

    // Generate Candidate Notification
    const notifTitle = newStatus === 'entrevista'
      ? `Convite para Entrevista: ${schoolName}`
      : newStatus === 'selecionado'
      ? `Perfil Pré-Selecionado por ${schoolName}`
      : newStatus === 'contratado'
      ? `Admissão Aprovada no ${schoolName}!`
      : `Atualização de Candidatura - ${schoolName}`;

    const notifMessage = newStatus === 'entrevista'
      ? `O colégio "${schoolName}" demonstrou interesse no seu perfil e avançou a sua candidatura para ENTREVISTA. Entre em contacto pelo WhatsApp da escola.`
      : newStatus === 'selecionado'
      ? `O colégio "${schoolName}" pré-selecionou o seu currículo para uma vaga de docência.`
      : newStatus === 'contratado'
      ? `Parabéns! Foi confirmada a sua contratação e integração no corpo docente do ${schoolName}.`
      : `O colégio "${schoolName}" atualizou o status da sua candidatura para "${newStatus.toUpperCase()}".`;

    const newNotif = {
      id: `notif_status_${Date.now()}`,
      schoolId,
      schoolName,
      title: notifTitle,
      message: notifMessage,
      type: (newStatus === 'contratado' ? 'hired' : newStatus === 'entrevista' ? 'interview' : 'interest') as any,
      createdAt: now,
      read: false
    };

    const updatedNotifs = [newNotif, ...(candidate.notifications || []).slice(0, 19)];

    try {
      await updateTeacherCandidateInFirestore(candidate.id, {
        schoolReviews: updatedReviews,
        notifications: updatedNotifs
      });

      // Update local state
      setCandidates(prev => prev.map(c => c.id === candidate.id ? { 
        ...c, 
        schoolReviews: updatedReviews,
        notifications: updatedNotifs
      } : c));

      if (selectedCandidate && selectedCandidate.id === candidate.id) {
        setSelectedCandidate(prev => prev ? { 
          ...prev, 
          schoolReviews: updatedReviews,
          notifications: updatedNotifs
        } : null);
      }

      showToast(`Estado do professor ${candidate.fullName} atualizado para: "${newStatus.toUpperCase()}" (Alerta enviado ao professor!)`);
    } catch (e) {
      console.error('Erro ao atualizar status do candidato:', e);
      showToast('Status atualizado localmente!');
    }
  };

  // Direct admission of candidate into school's active teaching staff
  const handleConfirmAdmission = async () => {
    if (!admitCandidate) return;

    const newTeacher: Teacher = {
      id: `t_${Date.now()}`,
      schoolId: schoolId,
      name: admitCandidate.fullName,
      email: admitCandidate.email,
      whatsapp: admitCandidate.whatsapp,
      assignments: [
        {
          level: admitLevel,
          grade: admitGrade,
          subjects: admitCandidate.subjects.slice(0, 3)
        }
      ]
    };

    try {
      await saveTeacherToFirestore(schoolId, newTeacher);
      setTeachers(prev => [newTeacher, ...prev]);
      
      // Update candidate review status to hired
      await handleUpdateSchoolStatus(admitCandidate, 'contratado', 'Admitido e integrado ao corpo docente ativo do colégio.');

      showToast(`🎉 Professor(a) ${admitCandidate.fullName} foi admitido(a) com sucesso no corpo docente oficial do ${schoolName}!`);
      setIsAdmittingModalOpen(false);
      setAdmitCandidate(null);
    } catch (err) {
      console.error('Erro ao admitir professor no colégio:', err);
      setTeachers(prev => [newTeacher, ...prev]);
      setIsAdmittingModalOpen(false);
      showToast(`Professor admitido localmente no corpo docente.`);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER BANNER */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 opacity-10 pointer-events-none flex items-center pr-6">
          <GraduationCap className="w-64 h-64 text-white" />
        </div>

        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest bg-emerald-500/30 text-emerald-300 border border-emerald-400/40 px-3 py-1 rounded-full flex items-center gap-1.5 backdrop-blur-xs">
              <Sparkles className="w-3.5 h-3.5 text-yellow-300 animate-pulse" />
              Recrutamento & Seleção Docente
            </span>
            <span className="text-[10px] font-black uppercase tracking-widest bg-white/10 text-white/80 px-2.5 py-1 rounded-full">
              Rede Nacional Teu Futuro
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Banco de Talentos & Candidaturas de Professores
          </h2>
          <p className="text-xs sm:text-sm text-emerald-100 font-medium leading-relaxed">
            Consulte perfis de professores qualificados com formação superior e pedagógica em todo o país. Filtre por especialidade (Matemática, Português, Físico-Química, TIC, etc.), contacte via WhatsApp com 1 clique e admita diretamente no corpo docente do colégio.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-xs font-bold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-300" />
              <span>{candidates.length} Professores Disponíveis</span>
            </div>
            <div className="bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-xs font-bold text-white flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-teal-300" />
              <span>{candidates.filter(c => c.experienceYears >= 3).length} com +3 Anos de Experiência</span>
            </div>

            <button
              type="button"
              onClick={() => {
                const result = exportTeacherApplicantsToCSV(candidates, {
                  province: selectedProvince,
                  subject: selectedSubject,
                  degree: selectedDegree !== 'all' ? selectedDegree : undefined,
                  status: statusFilter !== 'all' ? statusFilter : undefined
                }, schoolName);
                showToast(`📄 ${result.count} perfis de candidatos exportados com sucesso em CSV!`);
              }}
              className="bg-white/20 hover:bg-white/30 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all border border-white/30 flex items-center gap-2 cursor-pointer shadow-md"
              title="Exportar Candidatos a Docentes em formato CSV"
            >
              <Download className="w-4 h-4 text-emerald-300" />
              <span>Exportar Candidatos (.CSV)</span>
            </button>

            {onOpenCandidateModal && (
              <button
                type="button"
                onClick={onOpenCandidateModal}
                className="ml-auto bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider px-5 py-2.5 rounded-xl transition-all shadow-lg flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Simular Nova Candidatura</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="bg-emerald-600 text-white p-4 rounded-2xl shadow-lg flex items-center gap-3 animate-fade-in text-xs font-black">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* SEARCH AND FILTERS BAR */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          
          {/* SEARCH INPUT */}
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Pesquisar por nome do professor, disciplina, universidade, palavras-chave..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-emerald-500 focus:bg-white transition"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-4" />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="absolute right-3.5 top-3.5 text-xs text-slate-400 hover:text-slate-600 font-bold"
              >
                Limpar
              </button>
            )}
          </div>

          {/* DISCIPLINE FILTER */}
          <div className="w-full lg:w-56">
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full py-3.5 px-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-emerald-500"
            >
              {SUBJECT_OPTIONS.map((sub) => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>

          {/* PROVINCE FILTER */}
          <div className="w-full lg:w-44">
            <select
              value={selectedProvince}
              onChange={(e) => setSelectedProvince(e.target.value)}
              className="w-full py-3.5 px-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-emerald-500"
            >
              {PROVINCES.map((prov) => (
                <option key={prov} value={prov}>{prov}</option>
              ))}
            </select>
          </div>

          {/* SORT SELECTOR */}
          <div className="w-full lg:w-48">
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as any)}
              className="w-full py-3.5 px-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs font-black text-emerald-900 focus:outline-hidden focus:border-emerald-600"
            >
              <option value="recent">⏱️ Mais Recentes</option>
              <option value="experience_desc">⭐ Maior Experiência</option>
              <option value="experience_asc">🌱 Menor Experiência</option>
              <option value="name_asc">🔤 Nome (A-Z)</option>
              <option value="degree">🎓 Grau Académico</option>
            </select>
          </div>
        </div>

        {/* SECONDARY FILTER CHIPS: EXPERIENCE & LEVELS */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <span className="text-[11px] font-black uppercase text-slate-400 tracking-wider mr-1">
            Experiência:
          </span>
          {[
            { id: 'all', label: 'Todas' },
            { id: '5plus', label: '5+ Anos (Sénior)' },
            { id: '3to5', label: '3 a 5 Anos (Pleno)' },
            { id: '1to2', label: '1 a 2 Anos (Júnior)' },
            { id: 'entry', label: 'Iniciante / Recém-Formado' }
          ].map((exp) => (
            <button
              key={exp.id}
              onClick={() => setSelectedExperience(exp.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                selectedExperience === exp.id 
                  ? 'bg-emerald-700 text-white shadow-xs' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {exp.label}
            </button>
          ))}

          <div className="h-4 w-px bg-slate-200 mx-2 hidden sm:block"></div>

          <span className="text-[11px] font-black uppercase text-slate-400 tracking-wider mr-1">
            Nível de Ensino:
          </span>
          {['Todos os Níveis', 'Iniciação', 'Ensino Primário', 'Ensino Secundário', 'Médio'].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setSelectedLevel(lvl)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                selectedLevel === lvl 
                  ? 'bg-teal-700 text-white shadow-xs' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {lvl}
            </button>
          ))}

          <div className="h-4 w-px bg-slate-200 mx-2 hidden sm:block"></div>

          <span className="text-[11px] font-black uppercase text-slate-400 tracking-wider mr-1">
            Status no Colégio:
          </span>
          {[
            { id: 'all', label: 'Todos' },
            { id: 'novo', label: 'Novos' },
            { id: 'entrevista', label: 'Em Entrevista' },
            { id: 'selecionado', label: 'Pré-Selecionados' },
            { id: 'contratado', label: 'Contratados' }
          ].map((st) => (
            <button
              key={st.id}
              onClick={() => setStatusFilter(st.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                statusFilter === st.id 
                  ? 'bg-slate-900 text-white shadow-xs' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

        {/* SKILLS FILTER CHIPS */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <span className="text-[11px] font-black uppercase text-slate-400 tracking-wider mr-1 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-500" /> Competências Pedagógicas:
          </span>
          {[
            { id: 'all', label: 'Todas as Competências' },
            { id: 'Metodologias Ativas', label: 'Metodologias Ativas' },
            { id: 'TIC', label: 'TIC / Tecnologia Educativa' },
            { id: 'Robótica', label: 'STEM / Robótica' },
            { id: 'Inclusão', label: 'Educação Especial & Inclusão' },
            { id: 'Exames', label: 'Preparação para Exames' },
            { id: 'Alfabetização', label: 'Alfabetização & Letramento' },
            { id: 'Laboratório', label: 'Laboratório Experimental' }
          ].map((sk) => (
            <button
              key={sk.id}
              onClick={() => setSelectedSkill(sk.id)}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                selectedSkill === sk.id 
                  ? 'bg-amber-600 text-white shadow-xs' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {sk.label}
            </button>
          ))}
        </div>
      </div>

      {/* CANDIDATES LIST GRID */}
      {filteredCandidates.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-xs space-y-4">
          <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
            <Users className="w-8 h-8" />
          </div>
          <h3 className="text-base font-black text-slate-700">Nenhum professor encontrado com os filtros selecionados</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Tente remover alguns filtros de disciplina, experiência ou província para expandir a busca pelo banco de talentos nacional.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              setSelectedProvince('Todas as Províncias');
              setSelectedSubject('Todas as Disciplinas');
              setSelectedLevel('Todos os Níveis');
              setSelectedExperience('all');
              setSelectedDegree('all');
              setSortOption('recent');
              setStatusFilter('all');
            }}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl transition cursor-pointer"
          >
            Redefinir Filtros
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCandidates.map((candidate) => {
            const schoolReview = candidate.schoolReviews?.[schoolId];
            const currentStatus = schoolReview?.status || 'novo';

            // Check if teacher is already admitted in school
            const isAlreadyAdmitted = currentTeachers.some(
              t => t.name.toLowerCase() === candidate.fullName.toLowerCase() || 
                   (t.whatsapp && t.whatsapp === candidate.whatsapp)
            );

            return (
              <div 
                key={candidate.id}
                className="bg-white rounded-3xl border border-slate-100 hover:border-emerald-200 p-6 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between space-y-5 relative group"
              >
                {/* TOP STATUS BADGES */}
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {candidate.province}
                  </span>

                  {isAlreadyAdmitted ? (
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-teal-100 text-teal-800 border border-teal-300 flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      Docente no Colégio
                    </span>
                  ) : currentStatus === 'entrevista' ? (
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                      Entrevista Agendada
                    </span>
                  ) : currentStatus === 'selecionado' ? (
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-300">
                      Pré-Selecionado
                    </span>
                  ) : (
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                      Disponível
                    </span>
                  )}
                </div>

                {/* CANDIDATE HEADER */}
                <div className="flex items-start gap-3.5 cursor-pointer" onClick={() => handleOpenCandidateDetails(candidate)}>
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center font-black text-lg shadow-md shrink-0">
                    {candidate.fullName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-black text-slate-800 text-base leading-tight group-hover:text-emerald-700 transition">
                      {candidate.fullName}
                    </h3>
                    <p className="text-xs text-slate-500 font-bold mt-0.5">
                      {candidate.academicDegree}
                    </p>
                    <p className="text-[11px] text-slate-400 font-medium truncate max-w-[200px]">
                      {candidate.courseGraduated}
                    </p>
                  </div>
                </div>

                {/* KEY SPECS (EXPERIENCE, INSTITUTION, REGIME) */}
                <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  <div>
                    <span className="text-slate-400 font-bold block">Experiência:</span>
                    <span className="font-black text-slate-700 flex items-center gap-1">
                      <Briefcase className="w-3 h-3 text-emerald-600" />
                      {candidate.experienceYears} {candidate.experienceYears === 1 ? 'ano' : 'anos'} de docência
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold block">Disponibilidade:</span>
                    <span className="font-black text-slate-700 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-teal-600" />
                      {candidate.workRegime}
                    </span>
                  </div>
                  <div className="col-span-2 pt-1 border-t border-slate-200/60">
                    <span className="text-slate-400 font-bold block">Instituição de Formação:</span>
                    <span className="font-bold text-slate-700 truncate block">
                      🎓 {candidate.institutionName} ({candidate.graduationYear})
                    </span>
                  </div>
                </div>

                {/* SUBJECTS CHIPS */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                    Disciplinas Lecionadas:
                  </span>
                  <div className="flex flex-wrap gap-1.5 max-h-16 overflow-hidden">
                    {candidate.subjects.slice(0, 4).map((sub, i) => (
                      <span 
                        key={i} 
                        className="text-[10px] bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded-lg border border-emerald-100"
                      >
                        {sub}
                      </span>
                    ))}
                    {candidate.subjects.length > 4 && (
                      <span className="text-[10px] bg-slate-100 text-slate-500 font-bold px-1.5 py-0.5 rounded-lg">
                        +{candidate.subjects.length - 4}
                      </span>
                    )}
                  </div>
                </div>

                {/* SKILLS CHIPS */}
                {candidate.skills && candidate.skills.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-500" /> Competências:
                    </span>
                    <div className="flex flex-wrap gap-1 max-h-12 overflow-hidden">
                      {candidate.skills.slice(0, 3).map((sk, i) => (
                        <span 
                          key={i} 
                          className="text-[9px] bg-amber-50 text-amber-900 font-bold px-1.5 py-0.5 rounded-md border border-amber-200"
                        >
                          {sk}
                        </span>
                      ))}
                      {candidate.skills.length > 3 && (
                        <span className="text-[9px] bg-slate-100 text-slate-500 font-bold px-1 py-0.5 rounded-md">
                          +{candidate.skills.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* BIO SNIPPET */}
                <p className="text-xs text-slate-600 line-clamp-2 italic bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                  "{candidate.bio}"
                </p>

                {/* ACTION BUTTONS */}
                <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    {/* View Dossier Button */}
                    <button
                      type="button"
                      onClick={() => handleOpenCandidateDetails(candidate)}
                      className="flex-1 py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Ver Dossiê</span>
                    </button>

                    {/* WhatsApp Direct Contact Button */}
                    <a
                      href={`https://wa.me/244${candidate.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                        `Olá Prof. ${candidate.fullName}, sou da Direção do ${schoolName}. Vimos o seu perfil no Banco de Talentos Teu Futuro e gostaríamos de agendar uma entrevista para lecionar as disciplinas de ${candidate.subjects.slice(0, 2).join(', ')}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
                      title="Abrir conversa no WhatsApp"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  </div>

                  {/* Quick Admit Button if not already admitted */}
                  {!isAlreadyAdmitted ? (
                    <button
                      type="button"
                      onClick={() => {
                        setAdmitCandidate(candidate);
                        setIsAdmittingModalOpen(true);
                      }}
                      className="w-full py-2.5 px-3 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer active:scale-95"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Admitir no Corpo Docente</span>
                    </button>
                  ) : (
                    <div className="text-[10px] text-center text-teal-700 font-black py-1">
                      ✓ Já faz parte do quadro de professores
                    </div>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* FULL CANDIDATE DOSSIER MODAL */}
      {selectedCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 text-slate-800 shadow-2xl space-y-6 relative max-h-[90vh] overflow-y-auto">
            
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-black text-2xl shadow-md">
                  {selectedCandidate.fullName.charAt(0)}
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    Protocolo: {selectedCandidate.protocolNumber}
                  </span>
                  <h3 className="text-xl font-black text-slate-900 mt-1">
                    {selectedCandidate.fullName}
                  </h3>
                  <p className="text-xs font-bold text-slate-500">
                    {selectedCandidate.academicDegree} • {selectedCandidate.courseGraduated}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedCandidate(null)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Candidate Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                <span className="text-slate-400 font-bold block">Província & Localização:</span>
                <span className="font-black text-slate-800">
                  📍 {selectedCandidate.province}{selectedCandidate.municipality ? `, ${selectedCandidate.municipality}` : ''}
                </span>
                {selectedCandidate.address && (
                  <span className="text-slate-500 block">{selectedCandidate.address}</span>
                )}
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                <span className="text-slate-400 font-bold block">Contactos Diretos:</span>
                <span className="font-black text-slate-800 block">📞 {selectedCandidate.whatsapp}</span>
                <span className="text-slate-600 block truncate">✉️ {selectedCandidate.email}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                <span className="text-slate-400 font-bold block">Instituição de Graduação:</span>
                <span className="font-black text-slate-800 block">🎓 {selectedCandidate.institutionName}</span>
                <span className="text-slate-500 block">Ano de Conclusão: {selectedCandidate.graduationYear}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                <span className="text-slate-400 font-bold block">Regime & Pretensão:</span>
                <span className="font-black text-slate-800 block">⏱️ {selectedCandidate.workRegime}</span>
                <span className="text-slate-500 block">
                  💰 {selectedCandidate.salaryExpectation || 'A negociar com a escola'}
                </span>
              </div>
            </div>

            {/* Teaching Levels & Subjects */}
            <div className="space-y-3">
              <div>
                <span className="text-xs font-black uppercase text-slate-500 tracking-wider block mb-1.5">
                  Níveis de Ensino Habilitados:
                </span>
                <div className="flex flex-wrap gap-2">
                  {selectedCandidate.teachingLevels.map((lvl) => (
                    <span key={lvl} className="px-3 py-1 bg-slate-900 text-white rounded-xl text-xs font-bold">
                      {lvl}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-xs font-black uppercase text-slate-500 tracking-wider block mb-1.5">
                  Disciplinas que Leciona:
                </span>
                <div className="flex flex-wrap gap-2">
                  {selectedCandidate.subjects.map((sub, idx) => (
                    <span key={idx} className="px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold">
                      {sub}
                    </span>
                  ))}
                </div>
              </div>

              {selectedCandidate.skills && selectedCandidate.skills.length > 0 && (
                <div>
                  <span className="text-xs font-black uppercase text-amber-800 tracking-wider block mb-1.5 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Competências & Metodologias:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {selectedCandidate.skills.map((sk, idx) => (
                      <span key={idx} className="px-3 py-1 bg-amber-50 text-amber-900 border border-amber-300 rounded-xl text-xs font-bold">
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Pedagogical Bio */}
            <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100 space-y-1">
              <span className="text-xs font-black uppercase text-emerald-800 tracking-wider block">
                Apresentação Profissional & Metodologias Pedagógicas:
              </span>
              <p className="text-xs text-slate-700 leading-relaxed font-medium">
                "{selectedCandidate.bio}"
              </p>
            </div>

            {/* School Recruitment Status Manager */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <span className="text-xs font-black uppercase text-slate-700 tracking-wider block">
                Gestão de Recrutamento pelo {schoolName}:
              </span>
              
              <div className="flex flex-wrap gap-2">
                {[
                  { key: 'novo', label: 'Novo Candidato' },
                  { key: 'em_analise', label: 'Em Análise' },
                  { key: 'entrevista', label: 'Agendar Entrevista' },
                  { key: 'selecionado', label: 'Pré-Selecionado' },
                  { key: 'rejeitado', label: 'Arquivar' }
                ].map((st) => {
                  const currentSt = selectedCandidate.schoolReviews?.[schoolId]?.status || 'novo';
                  const isActive = currentSt === st.key;
                  return (
                    <button
                      key={st.key}
                      type="button"
                      onClick={() => handleUpdateSchoolStatus(selectedCandidate, st.key as any, internalNoteInput)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                        isActive
                          ? 'bg-emerald-700 text-white shadow-xs'
                          : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {st.label}
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="block text-[11px] font-black uppercase text-slate-500 mb-1">
                  Notas e Parecer Pedagógico Interno da Escola:
                </label>
                <textarea
                  rows={2}
                  value={internalNoteInput}
                  onChange={(e) => setInternalNoteInput(e.target.value)}
                  placeholder="Ex: Excelente perfil para turmas da 10ª classe. Entrevista presencial no dia 15..."
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Modal Bottom Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  handleUpdateSchoolStatus(selectedCandidate, selectedCandidate.schoolReviews?.[schoolId]?.status || 'em_analise', internalNoteInput);
                  setSelectedCandidate(null);
                }}
                className="w-full sm:w-auto px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-black uppercase transition cursor-pointer"
              >
                Guardar Notas & Fechar
              </button>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <a
                  href={`https://wa.me/244${selectedCandidate.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                    `Olá Prof. ${selectedCandidate.fullName}, sou da Direção do ${schoolName}. Gostaríamos de conversar sobre uma oportunidade docente.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 sm:flex-initial px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase transition flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Chamar no WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => {
                    setAdmitCandidate(selectedCandidate);
                    setSelectedCandidate(null);
                    setIsAdmittingModalOpen(true);
                  }}
                  className="flex-1 sm:flex-initial px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black uppercase transition flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Admitir no Colégio</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* CONFIRM ADMISSION MODAL */}
      {isAdmittingModalOpen && admitCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 text-slate-800 shadow-2xl space-y-6">
            
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center">
                <UserPlus className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase text-emerald-600 tracking-wider">
                  Admissão Direta no Colégio
                </span>
                <h3 className="text-lg font-black text-slate-900">
                  Admitir {admitCandidate.fullName}
                </h3>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              Esta ação irá registar o professor diretamente no banco de dados ativo do <strong>{schoolName}</strong> com as disciplinas selecionadas pelo candidato (<strong>{admitCandidate.subjects.slice(0, 3).join(', ')}</strong>).
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-black text-slate-700 uppercase mb-1">
                  Nível de Ensino Inicial de Atribuição:
                </label>
                <select
                  value={admitLevel}
                  onChange={(e) => setAdmitLevel(e.target.value as any)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-emerald-500"
                >
                  <option value="Iniciação">Iniciação</option>
                  <option value="Ensino Primário">Ensino Primário</option>
                  <option value="Ensino Secundário">Ensino Secundário</option>
                  <option value="Médio">Médio / Técnico</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 uppercase mb-1">
                  Classe Inicial:
                </label>
                <select
                  value={admitGrade}
                  onChange={(e) => setAdmitGrade(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-emerald-500"
                >
                  <option value="1ª Classe">1ª Classe</option>
                  <option value="2ª Classe">2ª Classe</option>
                  <option value="3ª Classe">3ª Classe</option>
                  <option value="4ª Classe">4ª Classe</option>
                  <option value="5ª Classe">5ª Classe</option>
                  <option value="6ª Classe">6ª Classe</option>
                  <option value="7ª Classe">7ª Classe</option>
                  <option value="8ª Classe">8ª Classe</option>
                  <option value="9ª Classe">9ª Classe</option>
                  <option value="10ª Classe">10ª Classe</option>
                  <option value="11ª Classe">11ª Classe</option>
                  <option value="12ª Classe">12ª Classe</option>
                  <option value="13ª Classe">13ª Classe</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setIsAdmittingModalOpen(false);
                  setAdmitCandidate(null);
                }}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black uppercase cursor-pointer"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={handleConfirmAdmission}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-lg shadow-emerald-600/30 transition cursor-pointer"
              >
                Confirmar Admissão no Colégio
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
