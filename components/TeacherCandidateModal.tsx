import React, { useState, useEffect } from 'react';
import { 
  X, 
  CheckCircle2, 
  GraduationCap, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  BookOpen, 
  Briefcase, 
  Clock, 
  Sparkles, 
  Building2, 
  FileText, 
  Award, 
  Check, 
  ChevronRight, 
  ChevronLeft, 
  Send,
  Calendar,
  AlertCircle,
  Search,
  Edit3,
  Save,
  Trash2,
  Eye,
  RefreshCw,
  Info
} from 'lucide-react';
import { TeacherCandidate, EducationLevel, CandidateAcademicDegree, School } from '../types';
import { 
  saveTeacherCandidateToFirestore, 
  updateTeacherCandidateInFirestore, 
  deleteTeacherCandidateFromFirestore,
  listenToTeacherCandidates,
  INITIAL_TEACHER_CANDIDATES
} from '../utils/firebase';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  schools?: School[];
  initialMode?: 'create' | 'manage';
}

const PROVINCES = [
  'Luanda', 'Benguela', 'Huambo', 'Huíla', 'Cabinda', 
  'Namibe', 'Cunene', 'Bié', 'Moxico', 'Quando Cubango', 
  'Malanje', 'Uíge', 'Zaire', 'Kwanza Sul', 'Kwanza Norte', 
  'Bengo', 'Lunda Norte', 'Lunda Sul'
];

const AVAILABLE_SUBJECTS = [
  'Língua Portuguesa',
  'Matemática',
  'Física',
  'Química',
  'Biologia',
  'História',
  'Geografia',
  'Língua Inglesa',
  'Língua Francesa',
  'Informática / TIC',
  'Filosofia',
  'Educação Visual e Plástica',
  'Educação Física',
  'Geometria Descritiva',
  'Contabilidade Geral',
  'Economia',
  'Direito',
  'Psicologia Pedagógica',
  'Didática Geral',
  'Ensino Primário Geral',
  'Educação de Infância / Iniciação'
];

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

const ACADEMIC_DEGREES: CandidateAcademicDegree[] = [
  'Ensino Médio Pedagógico (Magistério / IMEL)',
  'Bacharelado',
  'Licenciatura',
  'Pós-Graduação',
  'Mestrado',
  'Doutoramento',
  'Outro'
];

export const TeacherCandidateModal: React.FC<Props> = ({ isOpen, onClose, schools = [], initialMode = 'create' }) => {
  const [modalMode, setModalMode] = useState<'create' | 'manage'>(initialMode);
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedCandidate, setSubmittedCandidate] = useState<TeacherCandidate | null>(null);

  useEffect(() => {
    if (isOpen) {
      setModalMode(initialMode);
    }
  }, [isOpen, initialMode]);

  // Form State for new registration
  const [formData, setFormData] = useState<{
    fullName: string;
    email: string;
    whatsapp: string;
    gender: 'Masculino' | 'Feminino' | 'Outro';
    birthDate: string;
    province: string;
    municipality: string;
    address: string;
    academicDegree: CandidateAcademicDegree;
    institutionName: string;
    courseGraduated: string;
    graduationYear: string;
    teachingLevels: EducationLevel[];
    subjects: string[];
    skills: string[];
    customSubject: string;
    customSkill: string;
    experienceYears: number;
    workRegime: 'Tempo Inteiro' | 'Tempo Parcial' | 'Turno da Manhã' | 'Turno da Tarde' | 'Turno da Noite' | 'Flexível';
    isGlobalApplication: boolean;
    selectedSchoolIds: string[];
    bio: string;
    salaryExpectation: string;
  }>({
    fullName: '',
    email: '',
    whatsapp: '',
    gender: 'Masculino',
    birthDate: '',
    province: 'Luanda',
    municipality: '',
    address: '',
    academicDegree: 'Licenciatura',
    institutionName: '',
    courseGraduated: '',
    graduationYear: new Date().getFullYear().toString(),
    teachingLevels: ['Ensino Secundário'],
    subjects: [],
    skills: ['Metodologias Ativas', 'Gestão de Turmas Numerosas'],
    customSubject: '',
    customSkill: '',
    experienceYears: 2,
    workRegime: 'Tempo Inteiro',
    isGlobalApplication: true,
    selectedSchoolIds: [],
    bio: '',
    salaryExpectation: ''
  });

  const [formErrors, setFormErrors] = useState<string[]>([]);

  // States for Manage / Edit mode
  const [allCandidates, setAllCandidates] = useState<TeacherCandidate[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState<TeacherCandidate | null>(null);
  const [editFormData, setEditFormData] = useState<TeacherCandidate | null>(null);
  const [editToast, setEditToast] = useState<string>('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [editCustomSubject, setEditCustomSubject] = useState('');
  const [editCustomSkill, setEditCustomSkill] = useState('');

  // Load all candidates in realtime
  useEffect(() => {
    if (!isOpen) return;
    const unsub = listenToTeacherCandidates((candidates) => {
      setAllCandidates(candidates);
    });
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  // New Application Handlers
  const handleToggleLevel = (lvl: EducationLevel) => {
    setFormData(prev => {
      const exists = prev.teachingLevels.includes(lvl);
      if (exists) {
        return { ...prev, teachingLevels: prev.teachingLevels.filter(l => l !== lvl) };
      } else {
        return { ...prev, teachingLevels: [...prev.teachingLevels, lvl] };
      }
    });
  };

  const handleToggleSubject = (sub: string) => {
    setFormData(prev => {
      const exists = prev.subjects.includes(sub);
      if (exists) {
        return { ...prev, subjects: prev.subjects.filter(s => s !== sub) };
      } else {
        return { ...prev, subjects: [...prev.subjects, sub] };
      }
    });
  };

  const handleToggleSkill = (skill: string) => {
    setFormData(prev => {
      const exists = prev.skills.includes(skill);
      if (exists) {
        return { ...prev, skills: prev.skills.filter(s => s !== skill) };
      } else {
        return { ...prev, skills: [...prev.skills, skill] };
      }
    });
  };

  const handleAddCustomSubject = () => {
    if (!formData.customSubject.trim()) return;
    const clean = formData.customSubject.trim();
    if (!formData.subjects.includes(clean)) {
      setFormData(prev => ({
        ...prev,
        subjects: [...prev.subjects, clean],
        customSubject: ''
      }));
    }
  };

  const handleAddCustomSkill = () => {
    if (!formData.customSkill.trim()) return;
    const clean = formData.customSkill.trim();
    if (!formData.skills.includes(clean)) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, clean],
        customSkill: ''
      }));
    }
  };

  const handleToggleSchool = (schoolId: string) => {
    setFormData(prev => {
      const exists = prev.selectedSchoolIds.includes(schoolId);
      if (exists) {
        return { ...prev, selectedSchoolIds: prev.selectedSchoolIds.filter(id => id !== schoolId) };
      } else {
        return { ...prev, selectedSchoolIds: [...prev.selectedSchoolIds, schoolId] };
      }
    });
  };

  const validateStep = (step: number): boolean => {
    const errors: string[] = [];
    if (step === 1) {
      if (!formData.fullName.trim()) errors.push('Informe o seu nome completo');
      if (!formData.whatsapp.trim()) errors.push('Informe o seu contacto do WhatsApp');
      if (!formData.province.trim()) errors.push('Selecione a sua província de residência');
    } else if (step === 2) {
      if (!formData.institutionName.trim()) errors.push('Informe a instituição de ensino onde concluiu a formação');
      if (!formData.courseGraduated.trim()) errors.push('Informe a área ou curso de formação');
    } else if (step === 3) {
      if (formData.teachingLevels.length === 0) errors.push('Selecione pelo menos um nível de ensino de preferência');
      if (formData.subjects.length === 0) errors.push('Selecione pelo menos uma disciplina que leciona');
    } else if (step === 4) {
      if (!formData.bio.trim()) errors.push('Escreva um breve resumo da sua experiência ou metodologia de ensino');
    }

    setFormErrors(errors);
    return errors.length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setFormErrors([]);
      if (currentStep < 4) {
        setCurrentStep((prev) => (prev + 1) as any);
      }
    }
  };

  const handlePrev = () => {
    setFormErrors([]);
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as any);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(4)) return;

    setIsSubmitting(true);
    const randomProtocol = `CAND-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const candidateId = `cand-${Date.now()}`;

    const newCandidate: TeacherCandidate = {
      id: candidateId,
      protocolNumber: randomProtocol,
      fullName: formData.fullName.trim(),
      email: formData.email.trim() || `${formData.whatsapp.trim()}@candidato.teufuturo.ao`,
      whatsapp: formData.whatsapp.trim(),
      gender: formData.gender,
      birthDate: formData.birthDate,
      province: formData.province,
      municipality: formData.municipality,
      address: formData.address,
      academicDegree: formData.academicDegree,
      institutionName: formData.institutionName.trim(),
      courseGraduated: formData.courseGraduated.trim(),
      graduationYear: formData.graduationYear,
      teachingLevels: formData.teachingLevels,
      subjects: formData.subjects,
      skills: formData.skills,
      experienceYears: Number(formData.experienceYears) || 0,
      workRegime: formData.workRegime,
      isGlobalApplication: formData.isGlobalApplication,
      targetSchoolIds: formData.isGlobalApplication ? [] : formData.selectedSchoolIds,
      targetSchoolNames: formData.isGlobalApplication
        ? ['Todas as Escolas do Sistema']
        : schools.filter(s => formData.selectedSchoolIds.includes(s.id)).map(s => s.name),
      bio: formData.bio.trim(),
      salaryExpectation: formData.salaryExpectation.trim() || undefined,
      status: 'available',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    try {
      await saveTeacherCandidateToFirestore(newCandidate);
      setSubmittedCandidate(newCandidate);
      setIsSubmitting(false);
    } catch (error) {
      console.error('Erro ao submeter perfil de professor candidato:', error);
      setIsSubmitting(false);
      setSubmittedCandidate(newCandidate);
    }
  };

  const handleResetModal = () => {
    setCurrentStep(1);
    setSubmittedCandidate(null);
    setFormData({
      fullName: '',
      email: '',
      whatsapp: '',
      gender: 'Masculino',
      birthDate: '',
      province: 'Luanda',
      municipality: '',
      address: '',
      academicDegree: 'Licenciatura',
      institutionName: '',
      courseGraduated: '',
      graduationYear: new Date().getFullYear().toString(),
      teachingLevels: ['Ensino Secundário'],
      subjects: [],
      skills: ['Metodologias Ativas', 'Gestão de Turmas Numerosas'],
      customSubject: '',
      customSkill: '',
      experienceYears: 2,
      workRegime: 'Tempo Inteiro',
      isGlobalApplication: true,
      selectedSchoolIds: [],
      bio: '',
      salaryExpectation: ''
    });
    setFormErrors([]);
    onClose();
  };

  // Manage / Consultation Handlers
  const handleSearchCandidate = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      setEditToast('Por favor, digite o número do protocolo, telefone ou e-mail.');
      setTimeout(() => setEditToast(''), 3000);
      return;
    }

    const found = allCandidates.find(c => 
      c.protocolNumber?.toLowerCase().includes(query) ||
      c.whatsapp?.toLowerCase().includes(query) ||
      c.email?.toLowerCase().includes(query) ||
      c.fullName?.toLowerCase().includes(query)
    );

    if (found) {
      setSelectedCandidate(found);
      setEditFormData({ ...found });
      setEditToast('');
    } else {
      setSelectedCandidate(null);
      setEditFormData(null);
      setEditToast('Nenhuma candidatura encontrada com os dados informados.');
      setTimeout(() => setEditToast(''), 4000);
    }
  };

  const handleSelectCandidateDirectly = (cand: TeacherCandidate) => {
    setSelectedCandidate(cand);
    setEditFormData({ ...cand });
    setEditToast('');
  };

  const handleSaveProfileEdits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editFormData || !selectedCandidate) return;

    setIsUpdating(true);
    try {
      const updatedData: Partial<TeacherCandidate> = {
        fullName: editFormData.fullName.trim(),
        whatsapp: editFormData.whatsapp.trim(),
        email: editFormData.email.trim(),
        gender: editFormData.gender,
        birthDate: editFormData.birthDate,
        province: editFormData.province,
        municipality: editFormData.municipality,
        address: editFormData.address,
        academicDegree: editFormData.academicDegree,
        institutionName: editFormData.institutionName.trim(),
        courseGraduated: editFormData.courseGraduated.trim(),
        graduationYear: editFormData.graduationYear,
        teachingLevels: editFormData.teachingLevels,
        subjects: editFormData.subjects,
        skills: editFormData.skills || [],
        experienceYears: Number(editFormData.experienceYears) || 0,
        workRegime: editFormData.workRegime,
        isGlobalApplication: editFormData.isGlobalApplication,
        targetSchoolIds: editFormData.isGlobalApplication ? [] : editFormData.targetSchoolIds,
        targetSchoolNames: editFormData.isGlobalApplication 
          ? ['Todas as Escolas do Sistema'] 
          : schools.filter(s => editFormData.targetSchoolIds?.includes(s.id)).map(s => s.name),
        bio: editFormData.bio.trim(),
        salaryExpectation: editFormData.salaryExpectation?.trim() || undefined,
        updatedAt: new Date().toISOString()
      };

      await updateTeacherCandidateInFirestore(selectedCandidate.id, updatedData);

      setSelectedCandidate({
        ...selectedCandidate,
        ...updatedData
      });

      setEditToast('✓ Perfil e candidatura atualizados com sucesso no Banco de Talentos!');
      setTimeout(() => setEditToast(''), 4500);
    } catch (err) {
      console.error('Erro ao atualizar candidatura:', err);
      setEditToast('Erro ao sincronizar atualização. As alterações foram salvas localmente.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteCandidateProfile = async () => {
    if (!selectedCandidate) return;
    const confirmDelete = window.confirm(`Tem a certeza que deseja cancelar e excluir a candidatura (${selectedCandidate.protocolNumber}) de ${selectedCandidate.fullName}?`);
    if (!confirmDelete) return;

    try {
      await deleteTeacherCandidateFromFirestore(selectedCandidate.id);
      setSelectedCandidate(null);
      setEditFormData(null);
      setEditToast('Candidatura removida com sucesso do Banco de Talentos.');
      setTimeout(() => setEditToast(''), 4000);
    } catch (err) {
      console.error('Erro ao excluir:', err);
      alert('Erro ao excluir candidatura.');
    }
  };

  const getStatusBadge = (status: TeacherCandidate['status']) => {
    switch (status) {
      case 'available':
        return <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-3 py-1 rounded-full border border-emerald-300">🟢 Disponível para Contratação</span>;
      case 'in_review':
        return <span className="bg-amber-100 text-amber-800 text-xs font-black px-3 py-1 rounded-full border border-amber-300">🟡 Em Análise Pedagógica</span>;
      case 'interview':
        return <span className="bg-blue-100 text-blue-800 text-xs font-black px-3 py-1 rounded-full border border-blue-300">🔵 Convocado para Entrevista</span>;
      case 'hired':
        return <span className="bg-purple-100 text-purple-800 text-xs font-black px-3 py-1 rounded-full border border-purple-300">🟣 Contratado por Colégio</span>;
      default:
        return <span className="bg-slate-100 text-slate-700 text-xs font-black px-3 py-1 rounded-full">Ativo</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="bg-white rounded-3xl sm:rounded-[2.5rem] shadow-2xl border border-slate-100 max-w-4xl w-full overflow-hidden text-slate-800 my-auto flex flex-col max-h-[92vh]">
        
        {/* TOP HEADER WITH TABS */}
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 p-6 sm:p-8 text-white relative shrink-0">
          <button 
            onClick={handleResetModal}
            className="absolute top-5 right-5 w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-2">
            <span className="text-xs font-black uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full backdrop-blur-xs flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-yellow-300 animate-pulse" />
              Banco de Talentos Docente Teu Futuro
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
            Portal de Candidaturas para Professores
          </h2>
          <p className="text-sm text-emerald-100 font-medium mt-1 max-w-xl">
            Inscreva o seu perfil profissional ou consulte e atualize as suas informações para os diretores pedagógicos dos colégios de Angola.
          </p>

          {/* MODE TABS */}
          <div className="flex items-center gap-2 mt-5 pt-4 border-t border-white/20">
            <button
              type="button"
              onClick={() => {
                setModalMode('create');
                setSubmittedCandidate(null);
              }}
              className={`px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
                modalMode === 'create'
                  ? 'bg-white text-emerald-900 shadow-lg scale-102'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>Nova Candidatura</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setModalMode('manage');
              }}
              className={`px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
                modalMode === 'manage'
                  ? 'bg-white text-emerald-900 shadow-lg scale-102'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              <Search className="w-4 h-4" />
              <span>Consultar & Editar Meu Perfil</span>
            </button>
          </div>

          {/* STEPPER PROGRESS FOR NEW CANDIDATE */}
          {modalMode === 'create' && !submittedCandidate && (
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/15 max-w-xl">
              {[
                { step: 1, label: 'Identificação' },
                { step: 2, label: 'Formação' },
                { step: 3, label: 'Especialidade' },
                { step: 4, label: 'Apresentação' }
              ].map((s) => (
                <div key={s.step} className="flex items-center gap-2">
                  <div 
                    className={`w-7 h-7 rounded-full flex items-center justify-center font-black text-xs transition-all ${
                      currentStep === s.step 
                        ? 'bg-white text-emerald-800 ring-4 ring-white/30 shadow-md' 
                        : currentStep > s.step 
                        ? 'bg-emerald-400 text-emerald-950 font-black' 
                        : 'bg-white/20 text-white/70'
                    }`}
                  >
                    {currentStep > s.step ? '✓' : s.step}
                  </div>
                  <span className={`text-xs font-bold hidden sm:inline ${currentStep === s.step ? 'text-white' : 'text-white/60'}`}>
                    {s.label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* MODAL BODY */}
        <div className="p-6 sm:p-8 overflow-y-auto flex-1 bg-slate-50/50">
          
          {/* ========================================================================= */}
          {/* TAB 1: NOVA CANDIDATURA                                                    */}
          {/* ========================================================================= */}
          {modalMode === 'create' && (
            <>
              {submittedCandidate ? (
                <div className="text-center py-6 sm:py-8 space-y-6 animate-scale-in">
                  <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                    <CheckCircle2 className="w-12 h-12 animate-bounce" />
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                      Candidatura Registada com Sucesso
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-black text-slate-800">
                      Parabéns, Professor(a) {submittedCandidate.fullName}!
                    </h3>
                    <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                      O seu perfil profissional já está ativo e visível para os Diretores e Coordenadores Pedagógicos dos colégios cadastrados.
                    </p>
                  </div>

                  {/* CANDIDATE DIGITAL BADGE */}
                  <div className="max-w-md mx-auto bg-white rounded-2xl p-6 border-2 border-emerald-200 shadow-xl text-left space-y-4 relative overflow-hidden">
                    <div className="absolute top-0 right-0 bg-emerald-600 text-white text-[10px] font-black uppercase px-3 py-1 rounded-bl-xl">
                      Perfil Ativo
                    </div>
                    
                    <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                      <div className="w-12 h-12 bg-emerald-50 text-emerald-700 rounded-xl flex items-center justify-center font-black text-lg border border-emerald-100">
                        👨‍🏫
                      </div>
                      <div>
                        <h4 className="font-black text-slate-800 text-base">{submittedCandidate.fullName}</h4>
                        <p className="text-xs text-slate-500 font-bold">{submittedCandidate.academicDegree} • {submittedCandidate.courseGraduated}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-slate-400 font-bold block">Protocolo de Acesso:</span>
                        <span className="font-mono font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          {submittedCandidate.protocolNumber}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">WhatsApp:</span>
                        <span className="font-bold text-slate-700">{submittedCandidate.whatsapp}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">Província:</span>
                        <span className="font-bold text-slate-700">{submittedCandidate.province}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">Experiência:</span>
                        <span className="font-bold text-slate-700">{submittedCandidate.experienceYears} anos</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100">
                      <span className="text-[11px] text-slate-400 font-bold block mb-1.5">Disciplinas:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {submittedCandidate.subjects.map((sub, i) => (
                          <span key={i} className="text-[10px] bg-slate-100 text-slate-700 font-bold px-2 py-0.5 rounded-md border border-slate-200">
                            {sub}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
                    <button
                      onClick={() => {
                        setSubmittedCandidate(null);
                        setModalMode('manage');
                        setSelectedCandidate(submittedCandidate);
                        setEditFormData({ ...submittedCandidate });
                      }}
                      className="px-6 py-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs rounded-2xl border border-emerald-200 transition cursor-pointer"
                    >
                      Ver Painel de Gestão do Perfil
                    </button>
                    <button
                      onClick={handleResetModal}
                      className="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-lg shadow-emerald-600/30 transition-all cursor-pointer"
                    >
                      Concluir e Fechar
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  
                  {/* ERROR ALERTS */}
                  {formErrors.length > 0 && (
                    <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-2xl flex items-start gap-3 animate-shake">
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                      <div className="text-xs font-bold space-y-0.5">
                        {formErrors.map((err, idx) => (
                          <p key={idx}>• {err}</p>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* STEP 1: IDENTIFICAÇÃO & CONTACTOS */}
                  {currentStep === 1 && (
                    <div className="space-y-5 animate-fade-in">
                      <div className="border-b border-slate-200 pb-3">
                        <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
                          <User className="w-5 h-5 text-emerald-600" />
                          1. Identificação e Contactos do Professor
                        </h3>
                        <p className="text-xs text-slate-500 font-medium">Preencha os seus dados pessoais para que as equipas escolares possam contactá-lo.</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                            Nome Completo *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Ex: Prof. Domingos André Sebastião"
                            value={formData.fullName}
                            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                            WhatsApp / Telefone Principal *
                          </label>
                          <input
                            type="tel"
                            required
                            placeholder="Ex: 923 000 000"
                            value={formData.whatsapp}
                            onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                            E-mail Oficial (Opcional)
                          </label>
                          <input
                            type="email"
                            placeholder="Ex: professor@exemplo.com"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-emerald-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                            Género
                          </label>
                          <select
                            value={formData.gender}
                            onChange={(e) => setFormData({ ...formData, gender: e.target.value as any })}
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-emerald-500"
                          >
                            <option value="Masculino">Masculino</option>
                            <option value="Feminino">Feminino</option>
                            <option value="Outro">Outro</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                            Data de Nascimento
                          </label>
                          <input
                            type="date"
                            value={formData.birthDate}
                            onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-emerald-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                            Província de Residência *
                          </label>
                          <select
                            value={formData.province}
                            onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-emerald-500"
                          >
                            {PROVINCES.map((prov) => (
                              <option key={prov} value={prov}>{prov}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                            Município / Bairro
                          </label>
                          <input
                            type="text"
                            placeholder="Ex: Viana / Zango"
                            value={formData.municipality}
                            onChange={(e) => setFormData({ ...formData, municipality: e.target.value })}
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-emerald-500"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 2: FORMAÇÃO ACADÉMICA */}
                  {currentStep === 2 && (
                    <div className="space-y-5 animate-fade-in">
                      <div className="border-b border-slate-200 pb-3">
                        <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
                          <GraduationCap className="w-5 h-5 text-emerald-600" />
                          2. Habilitações Literárias & Formação Académica
                        </h3>
                        <p className="text-xs text-slate-500 font-medium">Informe a sua graduação e as instituições formadoras.</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                            Grau Académico Máximo Concluído *
                          </label>
                          <select
                            value={formData.academicDegree}
                            onChange={(e) => setFormData({ ...formData, academicDegree: e.target.value as any })}
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-emerald-500"
                          >
                            {ACADEMIC_DEGREES.map((deg) => (
                              <option key={deg} value={deg}>{deg}</option>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                            Instituição de Ensino / Universidade *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Ex: ISCED Luanda / Universidade Agostinho Neto / IMEL"
                            value={formData.institutionName}
                            onChange={(e) => setFormData({ ...formData, institutionName: e.target.value })}
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-emerald-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                            Curso / Especialidade de Formação *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Ex: Licenciatura em Ensino da Matemática"
                            value={formData.courseGraduated}
                            onChange={(e) => setFormData({ ...formData, courseGraduated: e.target.value })}
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-emerald-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                            Ano de Conclusão
                          </label>
                          <input
                            type="number"
                            min="1980"
                            max="2030"
                            value={formData.graduationYear}
                            onChange={(e) => setFormData({ ...formData, graduationYear: e.target.value })}
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-emerald-500"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 3: DISCIPLINAS & COMPETÊNCIAS */}
                  {currentStep === 3 && (
                    <div className="space-y-5 animate-fade-in">
                      <div className="border-b border-slate-200 pb-3">
                        <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
                          <BookOpen className="w-5 h-5 text-emerald-600" />
                          3. Especialidades Pedagógicas & Disciplinas
                        </h3>
                        <p className="text-xs text-slate-500 font-medium">Selecione os ciclos de ensino e as matérias que você leciona.</p>
                      </div>

                      {/* NÍVEIS DE ENSINO */}
                      <div>
                        <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-2">
                          Níveis de Ensino em que Atua / Prefere Lecionar *
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {(['Iniciação', 'Ensino Primário', 'Ensino Secundário', 'Médio'] as EducationLevel[]).map((lvl) => {
                            const isSelected = formData.teachingLevels.includes(lvl);
                            return (
                              <button
                                key={lvl}
                                type="button"
                                onClick={() => handleToggleLevel(lvl)}
                                className={`p-3 rounded-2xl border text-xs font-bold transition flex items-center justify-between cursor-pointer ${
                                  isSelected 
                                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20' 
                                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                                }`}
                              >
                                <span>{lvl}</span>
                                {isSelected && <Check className="w-4 h-4" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* DISCIPLINAS */}
                      <div>
                        <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-2">
                          Disciplinas que Leciona * (Selecione uma ou mais)
                        </label>
                        <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-3 bg-white rounded-2xl border border-slate-200">
                          {AVAILABLE_SUBJECTS.map((sub) => {
                            const isSelected = formData.subjects.includes(sub);
                            return (
                              <button
                                key={sub}
                                type="button"
                                onClick={() => handleToggleSubject(sub)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                                  isSelected 
                                    ? 'bg-emerald-600 text-white shadow-sm' 
                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                }`}
                              >
                                {sub}
                              </button>
                            );
                          })}
                        </div>

                        {/* ADICIONAR DISCIPLINA PERSONALIZADA */}
                        <div className="flex gap-2 mt-2">
                          <input
                            type="text"
                            placeholder="Outra disciplina específica (ex: Estatística, Desenho Geométrico...)"
                            value={formData.customSubject}
                            onChange={(e) => setFormData({ ...formData, customSubject: e.target.value })}
                            className="flex-1 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-emerald-500"
                          />
                          <button
                            type="button"
                            onClick={handleAddCustomSubject}
                            className="px-4 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition cursor-pointer"
                          >
                            Adicionar
                          </button>
                        </div>
                      </div>

                      {/* COMPETÊNCIAS PEDAGÓGICAS */}
                      <div>
                        <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-2">
                          Competências Pedagógicas & Diferenciais
                        </label>
                        <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto p-3 bg-white rounded-2xl border border-slate-200">
                          {COMMON_SKILLS.map((sk) => {
                            const isSelected = formData.skills.includes(sk);
                            return (
                              <button
                                key={sk}
                                type="button"
                                onClick={() => handleToggleSkill(sk)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                                  isSelected 
                                    ? 'bg-teal-600 text-white shadow-sm' 
                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                }`}
                              >
                                {sk}
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex gap-2 mt-2">
                          <input
                            type="text"
                            placeholder="Outra competência (ex: Robótica Educacional, Oratória...)"
                            value={formData.customSkill}
                            onChange={(e) => setFormData({ ...formData, customSkill: e.target.value })}
                            className="flex-1 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-teal-500"
                          />
                          <button
                            type="button"
                            onClick={handleAddCustomSkill}
                            className="px-4 py-2.5 bg-teal-600 text-white rounded-xl text-xs font-bold hover:bg-teal-700 transition cursor-pointer"
                          >
                            Adicionar
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                            Anos de Experiência em Docência
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="50"
                            value={formData.experienceYears}
                            onChange={(e) => setFormData({ ...formData, experienceYears: Number(e.target.value) })}
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-emerald-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                            Disponibilidade / Regime de Trabalho
                          </label>
                          <select
                            value={formData.workRegime}
                            onChange={(e) => setFormData({ ...formData, workRegime: e.target.value as any })}
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-emerald-500"
                          >
                            <option value="Tempo Inteiro">Tempo Inteiro (Manhã e Tarde)</option>
                            <option value="Turno da Manhã">Apenas Turno da Manhã</option>
                            <option value="Turno da Tarde">Apenas Turno da Tarde</option>
                            <option value="Turno da Noite">Turno Noturno</option>
                            <option value="Tempo Parcial">Tempo Parcial / Horista</option>
                            <option value="Flexível">Flexível / A Combinar</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 4: ESCOLAS ALVO & APRESENTAÇÃO */}
                  {currentStep === 4 && (
                    <div className="space-y-5 animate-fade-in">
                      <div className="border-b border-slate-200 pb-3">
                        <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
                          <Briefcase className="w-5 h-5 text-emerald-600" />
                          4. Seleção de Colégios de Destino & Apresentação
                        </h3>
                        <p className="text-xs text-slate-500 font-medium">Defina para onde deseja enviar sua candidatura e apresente suas metodologias pedagógicas.</p>
                      </div>

                      {/* ESCOPO DA CANDIDATURA */}
                      <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-3">
                        <label className="flex items-center gap-3 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={formData.isGlobalApplication}
                            onChange={(e) => setFormData({ ...formData, isGlobalApplication: e.target.checked })}
                            className="w-5 h-5 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300"
                          />
                          <div className="text-xs">
                            <span className="font-black text-emerald-900 block">
                              Candidatura Aberta a Todos os Colégios da Rede Teu Futuro (Recomendado)
                            </span>
                            <span className="text-emerald-700 font-medium">
                              O seu perfil fica disponível para todos os diretores e recrutadores de colégios que pesquisam novos professores.
                            </span>
                          </div>
                        </label>

                        {!formData.isGlobalApplication && schools.length > 0 && (
                          <div className="pt-3 border-t border-emerald-200 space-y-2">
                            <label className="text-xs font-black text-slate-700 block">
                              Selecione os colégios específicos onde deseja submeter:
                            </label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 bg-white rounded-xl border border-slate-200">
                              {schools.map((s) => {
                                const isChecked = formData.selectedSchoolIds.includes(s.id);
                                return (
                                  <label key={s.id} className="flex items-center gap-2 text-xs font-bold text-slate-700 p-1.5 hover:bg-slate-50 rounded-lg cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={isChecked}
                                      onChange={() => handleToggleSchool(s.id)}
                                      className="rounded text-emerald-600"
                                    />
                                    <span className="truncate">{s.name} ({s.province || 'Luanda'})</span>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* RESUMO BIOGRÁFICO */}
                      <div>
                        <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                          Apresentação Profissional & Metodologia de Ensino *
                        </label>
                        <textarea
                          required
                          rows={4}
                          placeholder="Descreva brevemente sua paixão pelo ensino, metodologias pedagógicas que utiliza em sala de aula, realizações profissionais e o que você pode agregar ao colégio..."
                          value={formData.bio}
                          onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                          className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                        />
                      </div>

                      {/* PRETENSÃO SALARIAL */}
                      <div>
                        <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                          Pretensão Salarial Média / Hora-Aula (Opcional)
                        </label>
                        <input
                          type="text"
                          placeholder="Ex: 150.000 Kz - 220.000 Kz / mês ou A Combinar"
                          value={formData.salaryExpectation}
                          onChange={(e) => setFormData({ ...formData, salaryExpectation: e.target.value })}
                          className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-emerald-500"
                        />
                      </div>
                    </div>
                  )}

                  {/* FOOTER BUTTONS */}
                  <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                    {currentStep > 1 ? (
                      <button
                        type="button"
                        onClick={handlePrev}
                        className="px-5 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-black uppercase tracking-wider transition flex items-center gap-1.5 cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        Voltar
                      </button>
                    ) : (
                      <div></div>
                    )}

                    {currentStep < 4 ? (
                      <button
                        type="button"
                        onClick={handleNext}
                        className="px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider transition shadow-lg shadow-emerald-600/30 flex items-center gap-2 cursor-pointer"
                      >
                        Avançar
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-black uppercase tracking-wider transition shadow-xl shadow-emerald-600/40 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {isSubmitting ? (
                          <span>A Submeter Perfil...</span>
                        ) : (
                          <>
                            <Send className="w-4 h-4" />
                            <span>Publicar Perfil & Candidatar-se</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </form>
              )}
            </>
          )}

          {/* ========================================================================= */}
          {/* TAB 2: CONSULTAR & EDITAR CANDIDATURA EXISTENTE                           */}
          {/* ========================================================================= */}
          {modalMode === 'manage' && (
            <div className="space-y-6 animate-fade-in">
              
              {/* SEARCH BAR */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-center gap-2">
                  <Search className="w-5 h-5 text-emerald-600" />
                  <h3 className="text-sm font-black uppercase tracking-wider text-slate-800">
                    Consultar Minha Candidatura
                  </h3>
                </div>
                <p className="text-xs text-slate-500 font-medium">
                  Digite o seu Protocolo (ex: CAND-2026-9012), WhatsApp ou E-mail para visualizar e editar o seu perfil.
                </p>

                <form onSubmit={handleSearchCandidate} className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="Protocolo (CAND-XXXX), WhatsApp ou E-mail..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-emerald-500 focus:bg-white transition"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition cursor-pointer flex items-center gap-2"
                  >
                    <Search className="w-4 h-4" />
                    <span>Buscar</span>
                  </button>
                </form>

                {/* QUICK SUGGESTIONS OR CANDIDATES LIST */}
                {allCandidates.length > 0 && !selectedCandidate && (
                  <div className="pt-3 border-t border-slate-100">
                    <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 block mb-2">
                      Candidaturas Recentes no Banco de Talentos:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                      {allCandidates.slice(0, 6).map((c) => (
                        <div
                          key={c.id}
                          onClick={() => handleSelectCandidateDirectly(c)}
                          className="p-3 bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 rounded-xl transition cursor-pointer flex items-center justify-between"
                        >
                          <div>
                            <h4 className="text-xs font-black text-slate-800">{c.fullName}</h4>
                            <p className="text-[10px] text-slate-500 font-mono font-bold">{c.protocolNumber} • {c.whatsapp}</p>
                          </div>
                          <span className="text-[10px] font-black bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md">
                            Abrir Perfil
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* TOAST / STATUS FEEDBACK */}
              {editToast && (
                <div className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2 animate-fade-in ${
                  editToast.startsWith('✓') 
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' 
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}>
                  <Info className="w-4 h-4 shrink-0" />
                  <span>{editToast}</span>
                </div>
              )}

              {/* EDITABLE CANDIDATE DETAILS FORM */}
              {selectedCandidate && editFormData && (
                <form onSubmit={handleSaveProfileEdits} className="space-y-6">
                  
                  {/* SUMMARY & STATUS CARD */}
                  <div className="bg-gradient-to-br from-slate-900 to-emerald-950 p-6 rounded-3xl text-white shadow-xl space-y-4 border border-slate-800">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-white/10 pb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-3 py-1 rounded-full">
                            Protocolo: {selectedCandidate.protocolNumber}
                          </span>
                          {getStatusBadge(selectedCandidate.status)}
                        </div>
                        <h3 className="text-xl font-black mt-2">{selectedCandidate.fullName}</h3>
                        <p className="text-xs text-slate-300 font-medium">
                          Inscrito em: {new Date(selectedCandidate.createdAt).toLocaleDateString('pt-AO')} • Atualizado em: {new Date(selectedCandidate.updatedAt).toLocaleDateString('pt-AO')}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCandidate(null);
                            setEditFormData(null);
                          }}
                          className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition cursor-pointer"
                        >
                          Buscar Outro
                        </button>
                        <button
                          type="button"
                          onClick={handleDeleteCandidateProfile}
                          className="p-2 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 rounded-xl transition cursor-pointer"
                          title="Excluir Candidatura"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* METRICS / VIEWS */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">Colégios que Visualizaram</span>
                        <span className="text-lg font-black text-emerald-400">{selectedCandidate.schoolViews?.length || 0}</span>
                      </div>
                      <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">Notificações / Convites</span>
                        <span className="text-lg font-black text-blue-400">{selectedCandidate.notifications?.length || 0}</span>
                      </div>
                      <div className="bg-white/5 p-3 rounded-xl border border-white/10 col-span-2 sm:col-span-1">
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">Regime Atual</span>
                        <span className="text-xs font-black text-amber-300">{selectedCandidate.workRegime}</span>
                      </div>
                    </div>
                  </div>

                  {/* EDITABLE SECTION: DADOS PESSOAIS */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
                      <User className="w-4 h-4 text-emerald-600" />
                      1. Identificação & Contactos
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1">Nome Completo</label>
                        <input
                          type="text"
                          required
                          value={editFormData.fullName}
                          onChange={(e) => setEditFormData({ ...editFormData, fullName: e.target.value })}
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:border-emerald-500 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">WhatsApp / Contacto</label>
                        <input
                          type="tel"
                          required
                          value={editFormData.whatsapp}
                          onChange={(e) => setEditFormData({ ...editFormData, whatsapp: e.target.value })}
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:border-emerald-500 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">E-mail</label>
                        <input
                          type="email"
                          value={editFormData.email}
                          onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:border-emerald-500 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Província</label>
                        <select
                          value={editFormData.province}
                          onChange={(e) => setEditFormData({ ...editFormData, province: e.target.value })}
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:border-emerald-500 outline-none"
                        >
                          {PROVINCES.map((p) => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Município / Bairro</label>
                        <input
                          type="text"
                          value={editFormData.municipality || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, municipality: e.target.value })}
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:border-emerald-500 outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* EDITABLE SECTION: FORMAÇÃO ACADÉMICA */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
                      <GraduationCap className="w-4 h-4 text-emerald-600" />
                      2. Habilitações Literárias
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Grau Académico</label>
                        <select
                          value={editFormData.academicDegree}
                          onChange={(e) => setEditFormData({ ...editFormData, academicDegree: e.target.value as any })}
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:border-emerald-500 outline-none"
                        >
                          {ACADEMIC_DEGREES.map((d) => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Ano de Conclusão</label>
                        <input
                          type="number"
                          value={editFormData.graduationYear}
                          onChange={(e) => setEditFormData({ ...editFormData, graduationYear: e.target.value })}
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:border-emerald-500 outline-none"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1">Instituição de Ensino / Universidade</label>
                        <input
                          type="text"
                          value={editFormData.institutionName}
                          onChange={(e) => setEditFormData({ ...editFormData, institutionName: e.target.value })}
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:border-emerald-500 outline-none"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1">Curso / Especialidade</label>
                        <input
                          type="text"
                          value={editFormData.courseGraduated}
                          onChange={(e) => setEditFormData({ ...editFormData, courseGraduated: e.target.value })}
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:border-emerald-500 outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* EDITABLE SECTION: DISCIPLINAS & COMPETÊNCIAS */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
                      <BookOpen className="w-4 h-4 text-emerald-600" />
                      3. Disciplinas & Especialidades
                    </h4>

                    {/* DISCIPLINAS TAGS */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-2">Disciplinas Selecionadas:</label>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {editFormData.subjects.map((sub, idx) => (
                          <span key={idx} className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-xl flex items-center gap-1.5 border border-emerald-200">
                            {sub}
                            <button
                              type="button"
                              onClick={() => {
                                setEditFormData({
                                  ...editFormData,
                                  subjects: editFormData.subjects.filter((_, i) => i !== idx)
                                });
                              }}
                              className="hover:text-rose-600 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </span>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Adicionar disciplina..."
                          value={editCustomSubject}
                          onChange={(e) => setEditCustomSubject(e.target.value)}
                          className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-emerald-500"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (editCustomSubject.trim() && !editFormData.subjects.includes(editCustomSubject.trim())) {
                              setEditFormData({
                                ...editFormData,
                                subjects: [...editFormData.subjects, editCustomSubject.trim()]
                              });
                              setEditCustomSubject('');
                            }
                          }}
                          className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition cursor-pointer"
                        >
                          Adicionar
                        </button>
                      </div>
                    </div>

                    {/* COMPETÊNCIAS / SKILLS */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-2">Competências Pedagógicas:</label>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {(editFormData.skills || []).map((sk, idx) => (
                          <span key={idx} className="bg-teal-100 text-teal-800 text-xs font-bold px-3 py-1 rounded-xl flex items-center gap-1.5 border border-teal-200">
                            {sk}
                            <button
                              type="button"
                              onClick={() => {
                                setEditFormData({
                                  ...editFormData,
                                  skills: (editFormData.skills || []).filter((_, i) => i !== idx)
                                });
                              }}
                              className="hover:text-rose-600 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </span>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Adicionar competência..."
                          value={editCustomSkill}
                          onChange={(e) => setEditCustomSkill(e.target.value)}
                          className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-teal-500"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (editCustomSkill.trim() && !(editFormData.skills || []).includes(editCustomSkill.trim())) {
                              setEditFormData({
                                ...editFormData,
                                skills: [...(editFormData.skills || []), editCustomSkill.trim()]
                              });
                              setEditCustomSkill('');
                            }
                          }}
                          className="px-4 py-2 bg-teal-600 text-white rounded-xl text-xs font-bold hover:bg-teal-700 transition cursor-pointer"
                        >
                          Adicionar
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Anos de Experiência</label>
                        <input
                          type="number"
                          value={editFormData.experienceYears}
                          onChange={(e) => setEditFormData({ ...editFormData, experienceYears: Number(e.target.value) })}
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Regime de Trabalho</label>
                        <select
                          value={editFormData.workRegime}
                          onChange={(e) => setEditFormData({ ...editFormData, workRegime: e.target.value as any })}
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-emerald-500"
                        >
                          <option value="Tempo Inteiro">Tempo Inteiro</option>
                          <option value="Turno da Manhã">Turno da Manhã</option>
                          <option value="Turno da Tarde">Turno da Tarde</option>
                          <option value="Turno da Noite">Turno da Noite</option>
                          <option value="Tempo Parcial">Tempo Parcial</option>
                          <option value="Flexível">Flexível</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* EDITABLE SECTION: BIO & PRETENSÃO */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
                      <Briefcase className="w-4 h-4 text-emerald-600" />
                      4. Metodologia Pedagógica & Pretensão Salarial
                    </h4>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Resumo Profissional / Metodologia</label>
                      <textarea
                        rows={4}
                        value={editFormData.bio}
                        onChange={(e) => setEditFormData({ ...editFormData, bio: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-emerald-500 focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Pretensão Salarial</label>
                      <input
                        type="text"
                        value={editFormData.salaryExpectation || ''}
                        onChange={(e) => setEditFormData({ ...editFormData, salaryExpectation: e.target.value })}
                        placeholder="Ex: 180.000 Kz - 250.000 Kz"
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  {/* SAVE BUTTON */}
                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={isUpdating}
                      className="px-8 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-xl shadow-emerald-600/30 transition cursor-pointer flex items-center gap-2 disabled:opacity-50"
                    >
                      <Save className="w-4 h-4" />
                      <span>{isUpdating ? 'A Salvar...' : 'Salvar Alterações do Meu Perfil'}</span>
                    </button>
                  </div>
                </form>
              )}

            </div>
          )}

        </div>
      </div>
    </div>
  );
};
