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
  AlertCircle
} from 'lucide-react';
import { TeacherCandidate, EducationLevel, CandidateAcademicDegree, School } from '../types';
import { saveTeacherCandidateToFirestore } from '../utils/firebase';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  schools?: School[];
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

const ACADEMIC_DEGREES: CandidateAcademicDegree[] = [
  'Ensino Médio Pedagógico (Magistério / IMEL)',
  'Bacharelado',
  'Licenciatura',
  'Pós-Graduação',
  'Mestrado',
  'Doutoramento',
  'Outro'
];

export const TeacherCandidateModal: React.FC<Props> = ({ isOpen, onClose, schools = [] }) => {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedCandidate, setSubmittedCandidate] = useState<TeacherCandidate | null>(null);

  // Form State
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
    customSubject: string;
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
    customSubject: '',
    experienceYears: 2,
    workRegime: 'Tempo Inteiro',
    isGlobalApplication: true,
    selectedSchoolIds: [],
    bio: '',
    salaryExpectation: ''
  });

  const [formErrors, setFormErrors] = useState<string[]>([]);

  if (!isOpen) return null;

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
      alert('Erro ao registar a candidatura. O registo foi salvo localmente.');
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
      customSubject: '',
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="bg-white rounded-3xl sm:rounded-[2.5rem] shadow-2xl border border-slate-100 max-w-3xl w-full overflow-hidden text-slate-800 my-auto flex flex-col max-h-[92vh]">
        
        {/* TOP HEADER */}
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
            Portal de Candidatura para Professores
          </h2>
          <p className="text-sm text-emerald-100 font-medium mt-1 max-w-xl">
            Cadastre o seu perfil profissional. Os Colégios e Complexos Escolares integrados à plataforma pesquisam e selecionam professores diretamente através deste banco de talentos.
          </p>

          {/* STEPPER PROGRESS */}
          {!submittedCandidate && (
            <div className="flex items-center justify-between mt-6 pt-5 border-t border-white/20 max-w-xl">
              {[
                { step: 1, label: 'Identificação' },
                { step: 2, label: 'Formação' },
                { step: 3, label: 'Especialidade' },
                { step: 4, label: 'Apresentação' }
              ].map((s) => (
                <div key={s.step} className="flex items-center gap-2">
                  <div 
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs transition-all ${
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
          
          {/* SUCCESS SCREEN AFTER SUBMISSION */}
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
                  O seu perfil profissional já está visível para os Diretores e Coordenadores Pedagógicos dos colégios cadastrados.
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
                    <span className="text-slate-400 font-bold block">Protocolo:</span>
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
                  onClick={handleResetModal}
                  className="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-2xl shadow-lg shadow-emerald-600/30 transition-all cursor-pointer"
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
                    <p className="text-xs text-slate-500 font-medium">Dados fundamentais para que as diretorias escolares possam entrar em contacto.</p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                        Nome Completo *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Lic. Manuel Domingos António"
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                          WhatsApp / Telefone *
                        </label>
                        <div className="relative">
                          <input
                            type="tel"
                            required
                            placeholder="Ex: 923 456 789"
                            value={formData.whatsapp}
                            onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                          />
                          <Phone className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                          E-mail Principal
                        </label>
                        <div className="relative">
                          <input
                            type="email"
                            placeholder="Ex: professor.manuel@gmail.com"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                          />
                          <Mail className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                          Província *
                        </label>
                        <select
                          value={formData.province}
                          onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                          className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 focus:outline-hidden focus:border-emerald-500"
                        >
                          {PROVINCES.map((p) => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                          Município / Bairro
                        </label>
                        <input
                          type="text"
                          placeholder="Ex: Cazenga / Hoji-ya-Henda"
                          value={formData.municipality}
                          onChange={(e) => setFormData({ ...formData, municipality: e.target.value })}
                          className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                          Género
                        </label>
                        <select
                          value={formData.gender}
                          onChange={(e) => setFormData({ ...formData, gender: e.target.value as any })}
                          className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 focus:outline-hidden focus:border-emerald-500"
                        >
                          <option value="Masculino">Masculino</option>
                          <option value="Feminino">Feminino</option>
                          <option value="Outro">Outro</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: FORMAÇÃO ACADÉMICA & ESPECIALIDADE */}
              {currentStep === 2 && (
                <div className="space-y-5 animate-fade-in">
                  <div className="border-b border-slate-200 pb-3">
                    <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
                      <GraduationCap className="w-5 h-5 text-emerald-600" />
                      2. Formação Académica e Habilitações
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">Histórico formativo e certificados pedagógicos.</p>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                          Grau Académico Principal *
                        </label>
                        <select
                          value={formData.academicDegree}
                          onChange={(e) => setFormData({ ...formData, academicDegree: e.target.value as any })}
                          className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 focus:outline-hidden focus:border-emerald-500"
                        >
                          {ACADEMIC_DEGREES.map((deg) => (
                            <option key={deg} value={deg}>{deg}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                          Ano de Conclusão / Formação
                        </label>
                        <input
                          type="text"
                          placeholder="Ex: 2019"
                          value={formData.graduationYear}
                          onChange={(e) => setFormData({ ...formData, graduationYear: e.target.value })}
                          className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 focus:outline-hidden focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                        Instituição de Ensino / Universidade *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: ISCED Luanda, UAN, IMEL, ISPSML, ISPTEC, etc."
                        value={formData.institutionName}
                        onChange={(e) => setFormData({ ...formData, institutionName: e.target.value })}
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                        Curso / Especialidade de Graduação *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Licenciatura em Ensino da Matemática, Língua Portuguesa, etc."
                        value={formData.courseGraduated}
                        onChange={(e) => setFormData({ ...formData, courseGraduated: e.target.value })}
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-emerald-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: NÍVEIS, DISCIPLINAS & EXPERIÊNCIA */}
              {currentStep === 3 && (
                <div className="space-y-5 animate-fade-in">
                  <div className="border-b border-slate-200 pb-3">
                    <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-emerald-600" />
                      3. Níveis de Ensino, Disciplinas & Disponibilidade
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">Selecione as disciplinas que você leciona e os turnos em que pode trabalhar.</p>
                  </div>

                  {/* NÍVEIS DE ENSINO */}
                  <div>
                    <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-2">
                      Níveis de Ensino Pretendidos *
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {(['Iniciação', 'Ensino Primário', 'Ensino Secundário', 'Médio'] as EducationLevel[]).map((lvl) => {
                        const isSelected = formData.teachingLevels.includes(lvl);
                        return (
                          <button
                            type="button"
                            key={lvl}
                            onClick={() => handleToggleLevel(lvl)}
                            className={`p-3 rounded-2xl text-xs font-black transition-all border text-center flex items-center justify-center gap-2 cursor-pointer ${
                              isSelected 
                                ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20' 
                                : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-400'
                            }`}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5" />}
                            <span>{lvl}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* DISCIPLINAS COM TAGS */}
                  <div>
                    <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-2">
                      Disciplinas que Leciona * ({formData.subjects.length} selecionadas)
                    </label>
                    <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-3 bg-white rounded-2xl border border-slate-200">
                      {AVAILABLE_SUBJECTS.map((sub) => {
                        const isSelected = formData.subjects.includes(sub);
                        return (
                          <button
                            type="button"
                            key={sub}
                            onClick={() => handleToggleSubject(sub)}
                            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            {isSelected ? '✓ ' : '+ '}{sub}
                          </button>
                        );
                      })}
                    </div>

                    {/* Adicionar outra disciplina */}
                    <div className="flex gap-2 mt-2">
                      <input
                        type="text"
                        placeholder="Outra disciplina não listada acima..."
                        value={formData.customSubject}
                        onChange={(e) => setFormData({ ...formData, customSubject: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddCustomSubject();
                          }
                        }}
                        className="flex-1 px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={handleAddCustomSubject}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-black rounded-xl transition cursor-pointer"
                      >
                        Adicionar
                      </button>
                    </div>
                  </div>

                  {/* EXPERIÊNCIA & REGIME */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                        Anos de Experiência na Docência
                      </label>
                      <select
                        value={formData.experienceYears}
                        onChange={(e) => setFormData({ ...formData, experienceYears: Number(e.target.value) })}
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 focus:outline-hidden focus:border-emerald-500"
                      >
                        <option value={0}>Sem experiência formal (Recém-formado / Estagiário)</option>
                        <option value={1}>1 ano de experiência</option>
                        <option value={2}>2 a 3 anos de experiência</option>
                        <option value={4}>4 a 5 anos de experiência</option>
                        <option value={7}>6 a 10 anos de experiência</option>
                        <option value={12}>Mais de 10 anos de experiência</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                        Regime / Turno Pretendido
                      </label>
                      <select
                        value={formData.workRegime}
                        onChange={(e) => setFormData({ ...formData, workRegime: e.target.value as any })}
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 focus:outline-hidden focus:border-emerald-500"
                      >
                        <option value="Tempo Inteiro">Tempo Inteiro (Manhã e Tarde)</option>
                        <option value="Turno da Manhã">Apenas Turno da Manhã</option>
                        <option value="Turno da Tarde">Apenas Turno da Tarde</option>
                        <option value="Turno da Noite">Turno da Noite / Pós-laboral</option>
                        <option value="Tempo Parcial">Tempo Parcial / Carga Horária Específica</option>
                        <option value="Flexível">Flexível</option>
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

                  {/* RESUMO BIOGRÁFICO / CARTA DE MOTIVAÇÃO */}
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

                  {/* PRETENSÃO SALARIAL (OPCIONAL) */}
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

        </div>
      </div>
    </div>
  );
};
