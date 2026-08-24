import React, { useState, useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { saveScanLogToFirestore, listenToScanLogs } from '../utils/firebase';
import { Student, FinanceRecord, DepartmentMember } from '../types';
import { 
  Shield, 
  Search, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Database, 
  Users, 
  History, 
  UserCheck, 
  UserX, 
  RefreshCw,
  QrCode,
  AlertTriangle,
  Fingerprint,
  Bug,
  ShieldCheck,
  Activity,
  Terminal,
  ExternalLink,
  Cpu,
  Globe,
  Lock,
  AlertOctagon,
  CheckSquare
} from 'lucide-react';

interface SecurityConsoleProps {
  user: any;
  students: Student[];
  payments: FinanceRecord[];
  addAuditLog?: (category: string, action: string, description: string) => void;
}

interface ScanLog {
  id: string;
  studentId: string;
  studentName: string;
  cardId: string;
  grade: string;
  timestamp: string;
  status: 'allowed' | 'blocked';
  reason: string;
}

export const SecurityConsole: React.FC<SecurityConsoleProps> = ({ 
  user, 
  students, 
  payments,
  addAuditLog 
}) => {
  // Navigation Tabs
  const [activeSubTab, setActiveSubTab] = useState<'scan' | 'database' | 'attendance' | 'staff' | 'fingerprint' | 'bugcrowd'>('scan');

  // Search/Filters
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState<string>('Julho'); // Current month in the mock scenario (July 2026)
  
  // Scanning State
  const [selectedStudentToScan, setSelectedStudentToScan] = useState<string>('');
  const [manualCardId, setManualCardId] = useState<string>('');
  const [scanResult, setScanResult] = useState<{
    status: 'success' | 'error' | null;
    message: string;
    student?: Student;
    timestamp?: string;
  }>({ status: null, message: '' });
  
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  
  // Local persistence states
  const [scanLogs, setScanLogs] = useState<ScanLog[]>([]);
  const [studentFrequency, setStudentFrequency] = useState<Record<string, 'active' | 'inactive'>>({});
  
  // Security staff registration states
  const [securityMembers, setSecurityMembers] = useState<DepartmentMember[]>([]);
  const [newMemberForm, setNewMemberForm] = useState<Partial<DepartmentMember>>({
    name: '',
    role: 'Chefe de Segurança',
    email: '',
    phone: '',
    password: ''
  });
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);

  // FingerprintJS Pro State
  const [fraudLoading, setFraudLoading] = useState<boolean>(false);
  const [fraudResult, setFraudResult] = useState<any>(null);
  const [fraudLogs, setFraudLogs] = useState<any[]>(() => {
    const saved = localStorage.getItem(`tf_fraud_logs_${user?.schoolId || 'demo'}`);
    return saved ? JSON.parse(saved) : [];
  });
  const [visitorInput, setVisitorInput] = useState<string>('');
  const [fraudContext, setFraudContext] = useState<string>('school_portal_login');

  // Bugcrowd State
  const [bugcrowdLoading, setBugcrowdLoading] = useState<boolean>(false);
  const [bugcrowdData, setBugcrowdData] = useState<any>(null);
  const [bugcrowdFilter, setBugcrowdFilter] = useState<string>('ALL');

  const sId = user?.schoolId || 'demo';
  const isRegularSecurity = !!(user?.isMember && user?.departmentId === 'seguranca');

  // Fetch initial Bugcrowd data on component mount
  useEffect(() => {
    fetchBugcrowdIssues();
  }, []);

  const handleRunFraudDetection = async (customVisitorId?: string) => {
    setFraudLoading(true);
    try {
      const payload = {
        visitorId: customVisitorId || visitorInput || undefined,
        requestId: `req_${Date.now()}`,
        context: fraudContext,
        userAgent: navigator.userAgent
      };

      const res = await fetch('/api/security/fraud-detection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      setFraudResult(data);

      const newLog = {
        id: `fraud-${Date.now()}`,
        timestamp: new Date().toISOString(),
        context: fraudContext,
        visitorId: data?.data?.visitorId || payload.visitorId || 'vis_auto_detected',
        verdict: data?.data?.verdict || 'SAFE',
        suspectScore: data?.data?.suspectScore || 8,
        source: data?.source || 'api'
      };

      const updatedLogs = [newLog, ...fraudLogs.slice(0, 19)];
      setFraudLogs(updatedLogs);
      localStorage.setItem(`tf_fraud_logs_${sId}`, JSON.stringify(updatedLogs));

      if (addAuditLog) {
        addAuditLog('Segurança', 'Análise Antifraude FingerprintJS', `Executou verificação de risco para contexto: ${fraudContext}`);
      }
    } catch (err) {
      console.error('Error running fraud detection:', err);
    } finally {
      setFraudLoading(false);
    }
  };

  const fetchBugcrowdIssues = async () => {
    setBugcrowdLoading(true);
    try {
      const res = await fetch('/api/security/bugcrowd-issues');
      const data = await res.json();
      setBugcrowdData(data);
    } catch (err) {
      console.error('Error fetching Bugcrowd issues:', err);
    } finally {
      setBugcrowdLoading(false);
    }
  };

  // Camera QR Scanner Initializer
  useEffect(() => {
    let scanner: Html5QrcodeScanner | null = null;
    if (isCameraActive) {
      try {
        scanner = new Html5QrcodeScanner(
          "camera-reader",
          { 
            fps: 10, 
            qrbox: { width: 180, height: 180 },
            aspectRatio: 1.0
          },
          /* verbose= */ false
        );
        scanner.render(
          (decodedText) => {
            handlePerformScan(decodedText);
            setIsCameraActive(false);
          },
          (error) => {
            // Keep silent for continuous scanning loops
          }
        );
      } catch (err) {
        console.error("Erro ao iniciar câmara QR:", err);
      }
    }

    return () => {
      if (scanner) {
        scanner.clear().catch(err => console.error("Erro ao desativar scanner:", err));
      }
    };
  }, [isCameraActive]);

  // Load and Save Local States & Listen to Firestore Real-Time Logs
  useEffect(() => {
    // Listen to scan logs on Firestore in real-time!
    const unsubscribeLogs = listenToScanLogs(sId, (firestoreLogs) => {
      if (firestoreLogs && firestoreLogs.length > 0) {
        setScanLogs(firestoreLogs);
        localStorage.setItem(`tf_security_scan_logs_${sId}`, JSON.stringify(firestoreLogs));
      }
    });

    // Load Student Frequency Statuses (Frequentam vs Não Frequentam)
    const loadedFreq = localStorage.getItem(`tf_student_frequency_${sId}`);
    if (loadedFreq) {
      try {
        setStudentFrequency(JSON.parse(loadedFreq));
      } catch (e) {
        console.error("Error loading frequency", e);
      }
    } else {
      // Default all active students in system to 'active' (frequentam) initially
      const initialFreq: Record<string, 'active' | 'inactive'> = {};
      students.forEach(s => {
        initialFreq[s.id] = s.status === 'inactive' ? 'inactive' : 'active';
      });
      setStudentFrequency(initialFreq);
      localStorage.setItem(`tf_student_frequency_${sId}`, JSON.stringify(initialFreq));
    }

    // Load Security Department Members
    const loadedMembers = localStorage.getItem(`tf_dep_members_${sId}`);
    if (loadedMembers) {
      try {
        const parsed = JSON.parse(loadedMembers) as DepartmentMember[];
        setSecurityMembers(parsed.filter(m => m.departmentId === 'seguranca'));
      } catch (e) {
        console.error("Error loading security members", e);
      }
    }

    return () => {
      unsubscribeLogs();
    };
  }, [students, sId]);

  const saveLogs = (logs: ScanLog[]) => {
    setScanLogs(logs);
    localStorage.setItem(`tf_security_scan_logs_${sId}`, JSON.stringify(logs));
    if (logs.length > 0) {
      saveScanLogToFirestore(sId, logs[0]);
    }
  };

  const updateFrequency = (studentId: string, status: 'active' | 'inactive') => {
    const updated = { ...studentFrequency, [studentId]: status };
    setStudentFrequency(updated);
    localStorage.setItem(`tf_student_frequency_${sId}`, JSON.stringify(updated));

    if (addAuditLog) {
      const student = students.find(s => s.id === studentId);
      addAuditLog(
        'Segurança', 
        'FREQUENCY_UPDATE', 
        `Segurança alterou status de frequência do aluno ${student?.name || studentId} para: ${status === 'active' ? 'Frequenta (Ativo)' : 'Não Frequenta (Suspenso)'}`
      );
    }
  };

  const handleSecurityMemberSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberForm.name || !newMemberForm.role) {
      alert("Por favor, preencha o nome e o cargo do segurança.");
      return;
    }
    
    const finalPassword = newMemberForm.password?.trim() || '123456';
    const allMembersJson = localStorage.getItem(`tf_dep_members_${sId}`);
    let allMembers: DepartmentMember[] = [];
    if (allMembersJson) {
      try {
        allMembers = JSON.parse(allMembersJson) as DepartmentMember[];
      } catch (err) {
        console.error("Error parsing all department members", err);
      }
    }

    if (editingMemberId) {
      // Edit mode
      const updatedAll = allMembers.map(m => m.id === editingMemberId ? { ...m, ...newMemberForm, password: finalPassword, departmentId: 'seguranca' } as DepartmentMember : m);
      localStorage.setItem(`tf_dep_members_${sId}`, JSON.stringify(updatedAll));
      
      setSecurityMembers(updatedAll.filter(m => m.departmentId === 'seguranca'));
      alert("Segurança atualizado com sucesso!");
      setEditingMemberId(null);
    } else {
      // Add mode
      const newMember: DepartmentMember = {
        id: `depm-${Date.now()}`,
        departmentId: 'seguranca',
        name: newMemberForm.name || '',
        role: newMemberForm.role || 'Chefe de Segurança',
        email: newMemberForm.email || `${newMemberForm.name?.toLowerCase().replace(/\s+/g, '') || 'seg'}@escola.ao`,
        phone: newMemberForm.phone || '',
        password: finalPassword
      };
      
      const updatedAll = [...allMembers, newMember];
      localStorage.setItem(`tf_dep_members_${sId}`, JSON.stringify(updatedAll));
      
      setSecurityMembers(updatedAll.filter(m => m.departmentId === 'seguranca'));
      alert("Segurança cadastrado com sucesso!");
    }

    // Reset form
    setNewMemberForm({
      name: '',
      role: 'Segurança Portaria',
      email: '',
      phone: '',
      password: ''
    });
  };

  const handleEditSecurityMember = (member: DepartmentMember) => {
    setEditingMemberId(member.id);
    setNewMemberForm(member);
  };

  const handleDeleteSecurityMember = (id: string) => {
    if (!confirm("Tem a certeza que deseja remover este membro da equipa de segurança?")) return;
    
    const allMembersJson = localStorage.getItem(`tf_dep_members_${sId}`);
    let allMembers: DepartmentMember[] = [];
    if (allMembersJson) {
      try {
        allMembers = JSON.parse(allMembersJson) as DepartmentMember[];
      } catch (err) {
        console.error("Error parsing all department members", err);
      }
    }

    const updatedAll = allMembers.filter(m => m.id !== id);
    localStorage.setItem(`tf_dep_members_${sId}`, JSON.stringify(updatedAll));
    
    setSecurityMembers(updatedAll.filter(m => m.departmentId === 'seguranca'));
    alert("Segurança removido com sucesso!");
  };

  // Synthesized audio alert beep
  const triggerAudioBeep = (isSuccess: boolean) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      if (isSuccess) {
        // High, short pleasant beep
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime); // A5 note
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        osc.start();
        osc.stop(ctx.currentTime + 0.12);
      } else {
        // Low, slightly buzzer warning beep
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(180, ctx.currentTime);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      }
    } catch (e) {
      console.warn("Audio Context playback prevented or unsupported:", e);
    }
  };

  // Check if tuition fee is paid for the student
  const checkTuitionPaid = (studentName: string, month: string): boolean => {
    return payments.some(p => 
      p.type === 'Propina' && 
      p.studentName?.toLowerCase().includes(studentName.toLowerCase()) && 
      p.studentName?.toLowerCase().includes(month.toLowerCase())
    );
  };

  // Execute Simulated Scan
  const handlePerformScan = (cardIdentifier: string) => {
    const trimmedId = cardIdentifier.trim();
    if (!trimmedId) {
      setScanResult({ status: 'error', message: 'Nenhum código de cartão fornecido para leitura.' });
      triggerAudioBeep(false);
      return;
    }

    // Find student matching cardId (or processNumber, or biNumber)
    const matchedStudent = students.find(s => 
      s.cardId.toLowerCase() === trimmedId.toLowerCase() || 
      (s.processNumber && s.processNumber.toLowerCase() === trimmedId.toLowerCase())
    );

    if (!matchedStudent) {
      setScanResult({
        status: 'error',
        message: `Cartão de Acesso "${trimmedId}" não encontrado ou não registado na escola!`
      });
      triggerAudioBeep(false);
      return;
    }

    // Check tuition status for this month
    const isPaid = checkTuitionPaid(matchedStudent.name, selectedMonth);
    const dateStr = new Date().toISOString();

    if (isPaid) {
      setScanResult({
        status: 'success',
        message: `Acesso AUTORIZADO! Propina do mês de ${selectedMonth} regularizada.`,
        student: matchedStudent,
        timestamp: dateStr
      });
      triggerAudioBeep(true);

      // Save Log
      const newLog: ScanLog = {
        id: `log-${Date.now()}`,
        studentId: matchedStudent.id,
        studentName: matchedStudent.name,
        cardId: matchedStudent.cardId,
        grade: matchedStudent.grade,
        timestamp: dateStr,
        status: 'allowed',
        reason: `Propina de ${selectedMonth} paga`
      };
      saveLogs([newLog, ...scanLogs]);

      // Automatically ensure frequency is active on scan entry if they are attending
      if (studentFrequency[matchedStudent.id] !== 'active') {
        updateFrequency(matchedStudent.id, 'active');
      }
    } else {
      setScanResult({
        status: 'error',
        message: `Acesso BLOQUEADO! Propina do mês de ${selectedMonth} em atraso na Secretaria.`,
        student: matchedStudent,
        timestamp: dateStr
      });
      triggerAudioBeep(false);

      // Save Log
      const newLog: ScanLog = {
        id: `log-${Date.now()}`,
        studentId: matchedStudent.id,
        studentName: matchedStudent.name,
        cardId: matchedStudent.cardId,
        grade: matchedStudent.grade,
        timestamp: dateStr,
        status: 'blocked',
        reason: `Propina de ${selectedMonth} não paga (Atraso)`
      };
      saveLogs([newLog, ...scanLogs]);
    }
  };

  const handleClearLogs = () => {
    if (window.confirm("Deseja mesmo limpar todo o histórico de acessos da portaria?")) {
      saveLogs([]);
    }
  };

  // Get Tuition Payment Status Summary
  const paidStudentsCount = students.filter(s => checkTuitionPaid(s.name, selectedMonth)).length;
  const unpaidStudentsCount = students.length - paidStudentsCount;

  // Filter students for the database/attendance list views
  const filteredStudents = students.filter(s => {
    const query = searchTerm.toLowerCase().trim();
    if (!query) return true;
    const nameMatches = s.name.toLowerCase().includes(query);
    const cardMatches = s.cardId.toLowerCase().includes(query);
    const procMatches = s.processNumber ? s.processNumber.toLowerCase().includes(query) : false;
    return nameMatches || cardMatches || procMatches;
  });

  return (
    <div className="space-y-8 animate-fade-in">
      {/* SHIELD BRANDING HEADER */}
      <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-xl border border-slate-800 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 bg-slate-800 rounded-3xl flex items-center justify-center text-3xl border border-slate-700 shadow-inner">
            🛡️
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black uppercase tracking-wider">Departamento de Segurança</h2>
              <span className="bg-emerald-500/20 text-emerald-400 text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                Portaria Online
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium mt-1 leading-relaxed">
              Verificação de acesso por código QR / cartão, controlo de frequência de alunos e consulta direta da base de dados de propinas.
            </p>
          </div>
        </div>

        {/* Dynamic Sync Status Indicator */}
        <div className="flex items-center gap-3 bg-slate-800/60 py-3 px-5 rounded-2xl border border-slate-700/50">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-[10px] font-black uppercase text-slate-300 tracking-wider">
            Sincronizado com a Secretaria
          </span>
        </div>
      </div>

      {/* METRIC CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-xl text-gray-500">
            <Users className="w-5 h-5 text-gray-600" />
          </div>
          <div>
            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Total de Alunos</p>
            <p className="text-2xl font-black text-gray-900 mt-0.5">{students.length}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center text-xl text-green-500">
            <CheckCircle className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Propinas Pagas ({selectedMonth})</p>
            <p className="text-2xl font-black text-green-600 mt-0.5">{paidStudentsCount}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center text-xl text-red-500">
            <XCircle className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Propinas em Atraso</p>
            <p className="text-2xl font-black text-red-600 mt-0.5">{unpaidStudentsCount}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-xl text-indigo-500">
            <History className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Registos de Entrada Hoje</p>
            <p className="text-2xl font-black text-indigo-600 mt-0.5">{scanLogs.length}</p>
          </div>
        </div>
      </div>

      {/* SUB-TABS NAVIGATION */}
      <div className="flex flex-wrap border border-gray-100 bg-white p-2 rounded-[2rem] shadow-sm gap-2">
        <button
          onClick={() => setActiveSubTab('scan')}
          className={`flex-1 min-w-[140px] py-3.5 px-4 rounded-[1.5rem] text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
            activeSubTab === 'scan'
              ? 'bg-gray-900 text-white shadow-md'
              : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
          }`}
        >
          <QrCode className="w-4 h-4" /> Portaria & QR
        </button>
        {!isRegularSecurity && (
          <button
            onClick={() => setActiveSubTab('database')}
            className={`flex-1 min-w-[140px] py-3.5 px-4 rounded-[1.5rem] text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
              activeSubTab === 'database'
                ? 'bg-gray-900 text-white shadow-md'
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <Database className="w-4 h-4" /> Base de Propinas
          </button>
        )}
        <button
          onClick={() => setActiveSubTab('attendance')}
          className={`flex-1 min-w-[140px] py-3.5 px-4 rounded-[1.5rem] text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
            activeSubTab === 'attendance'
              ? 'bg-gray-900 text-white shadow-md'
              : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
          }`}
        >
          <Users className="w-4 h-4" /> Frequência
        </button>
        {!isRegularSecurity && (
          <button
            onClick={() => setActiveSubTab('staff')}
            className={`flex-1 min-w-[140px] py-3.5 px-4 rounded-[1.5rem] text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
              activeSubTab === 'staff'
                ? 'bg-gray-900 text-white shadow-md'
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <Shield className="w-4 h-4" /> Agentes
          </button>
        )}
        <button
          onClick={() => setActiveSubTab('fingerprint')}
          className={`flex-1 min-w-[150px] py-3.5 px-4 rounded-[1.5rem] text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
            activeSubTab === 'fingerprint'
              ? 'bg-emerald-700 text-white shadow-md'
              : 'text-gray-600 hover:bg-emerald-50 hover:text-emerald-800'
          }`}
        >
          <Fingerprint className="w-4 h-4" /> Antifraude (FingerprintJS)
        </button>
        <button
          onClick={() => setActiveSubTab('bugcrowd')}
          className={`flex-1 min-w-[150px] py-3.5 px-4 rounded-[1.5rem] text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
            activeSubTab === 'bugcrowd'
              ? 'bg-indigo-700 text-white shadow-md'
              : 'text-gray-600 hover:bg-indigo-50 hover:text-indigo-800'
          }`}
        >
          <Bug className="w-4 h-4" /> Vulnerabilidades (Bugcrowd)
        </button>
      </div>

      {/* SUB-TAB CONTENTS: 1. QR CODE SCANNING */}
      {activeSubTab === 'scan' && (
        <div className="grid lg:grid-cols-12 gap-8">
          {/* SIMULATOR INTERFACE */}
          <div className="lg:col-span-5 bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 flex flex-col items-center text-center justify-between min-h-[480px]">
            <div className="w-full">
              <div className="flex justify-between items-center mb-6">
                <span className="text-xs font-black text-gray-400 uppercase tracking-wider text-left block">
                  Câmara de Leitura QR (Simulador)
                </span>
                <div className="flex items-center gap-2">
                  <label className="text-[10px] font-black uppercase text-gray-500">Mês Alvo:</label>
                  <select 
                    value={selectedMonth} 
                    onChange={e => setSelectedMonth(e.target.value)}
                    className="p-1 bg-gray-50 border rounded text-[10px] font-black outline-none"
                  >
                    {['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'].map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* CAMERA FRAME */}
              <div className="relative w-full aspect-square max-w-[280px] mx-auto bg-slate-950 rounded-3xl overflow-hidden border-4 border-slate-900 shadow-2xl flex flex-col items-center justify-center">
                {isCameraActive ? (
                  <div className="w-full h-full relative flex flex-col justify-between">
                    <div id="camera-reader" className="w-full h-full bg-black"></div>
                    <button
                      onClick={() => setIsCameraActive(false)}
                      className="absolute bottom-2 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white font-black text-[9px] uppercase rounded-full shadow-lg z-20 tracking-wider transition-all"
                    >
                      Desativar Câmara 🛑
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Scanner laser effect */}
                    <div className="absolute top-0 left-0 w-full h-1.5 bg-red-500 animate-bounce opacity-80 z-10"></div>
                    <div className="absolute inset-4 border border-dashed border-white/20 rounded-2xl pointer-events-none"></div>
                    
                    {/* Glowing target box in center */}
                    <div className="absolute w-36 h-36 border-2 border-emerald-500/60 rounded-xl flex flex-col items-center justify-center gap-2 animate-pulse">
                      <QrCode className="w-12 h-12 text-emerald-400/50" />
                    </div>

                    <div className="absolute bottom-4 left-0 right-0 flex flex-col items-center gap-2">
                      <span className="text-[8px] tracking-widest font-mono text-emerald-400/80 uppercase">
                        Pronto para Escanear
                      </span>
                      <button
                        onClick={() => setIsCameraActive(true)}
                        className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-955 font-black text-[9px] uppercase rounded-xl shadow-lg tracking-wider transition-all"
                      >
                        Ativar Câmara 📷
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* SCANNING ACTIONS */}
            <div className="w-full space-y-4 pt-6">
              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-150 space-y-3">
                <p className="text-[10px] text-gray-500 font-bold uppercase">Formas Rápidas de Simular Leitura:</p>
                
                <div className="space-y-2">
                  {/* Select Student Card */}
                  <select
                    className="w-full p-3 bg-white border rounded-xl text-xs font-bold outline-none text-gray-800"
                    value={selectedStudentToScan}
                    onChange={e => {
                      setSelectedStudentToScan(e.target.value);
                      if (e.target.value) {
                        handlePerformScan(e.target.value);
                      }
                    }}
                  >
                    <option value="">-- Selecionar Cartão de Estudante --</option>
                    {students.map(s => {
                      const paid = checkTuitionPaid(s.name, selectedMonth);
                      return (
                        <option key={s.id} value={s.cardId}>
                          {s.name} ({s.cardId}) - {paid ? '🟢 Pago' : '🔴 Em atraso'}
                        </option>
                      );
                    })}
                  </select>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Código do cartão (ID)"
                      value={manualCardId}
                      onChange={e => setManualCardId(e.target.value)}
                      className="flex-1 p-2 bg-white border rounded-xl text-xs font-bold outline-none text-center font-mono"
                    />
                    <button
                      onClick={() => handlePerformScan(manualCardId)}
                      className="px-4 py-2 bg-slate-900 hover:bg-black text-white text-[10px] font-black uppercase rounded-xl transition"
                    >
                      Escanear ID
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SCREEN HUD RESULT AND PORTARIA LOG */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* SCANNING HUD RESULT CARD */}
            <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 min-h-[160px] flex items-center justify-center relative overflow-hidden">
              {scanResult.status === 'success' && (
                <div className="text-center space-y-4 animate-scale-up w-full">
                  <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center text-3xl mx-auto border border-emerald-100">
                    <CheckCircle className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-lg font-black text-emerald-600 uppercase tracking-tight">Acesso Autorizado</h3>
                    <p className="text-sm font-bold text-gray-800">{scanResult.student?.name}</p>
                    <p className="text-[10px] text-gray-400 font-mono">
                      ID: {scanResult.student?.cardId} | Proc: {scanResult.student?.processNumber || 'Sem Registo'}
                    </p>
                  </div>
                  <div className="inline-block bg-emerald-100 text-emerald-800 text-[9px] font-black px-4 py-1.5 rounded-full uppercase">
                    Propina de {selectedMonth} paga com sucesso
                  </div>
                </div>
              )}

              {scanResult.status === 'error' && (
                <div className="text-center space-y-4 animate-scale-up w-full">
                  <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center text-3xl mx-auto border border-red-100 animate-shake">
                    <XCircle className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-lg font-black text-red-600 uppercase tracking-tight">Bloqueado / Atenção</h3>
                    {scanResult.student ? (
                      <>
                        <p className="text-sm font-bold text-gray-800">{scanResult.student.name}</p>
                        <p className="text-[10px] text-gray-400 font-mono">
                          ID: {scanResult.student.cardId} | Classe: {scanResult.student.grade}
                        </p>
                      </>
                    ) : null}
                    <p className="text-xs text-gray-500 font-medium max-w-sm mx-auto leading-relaxed mt-1">
                      {scanResult.message}
                    </p>
                  </div>
                  <div className="inline-block bg-red-100 text-red-800 text-[9px] font-black px-4 py-1.5 rounded-full uppercase">
                    Encaminhar ao Departamento da Secretaria
                  </div>
                </div>
              )}

              {scanResult.status === null && (
                <div className="text-center space-y-3">
                  <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 mx-auto border border-gray-100">
                    <QrCode className="w-6 h-6 animate-pulse" />
                  </div>
                  <h3 className="text-xs font-black text-gray-400 uppercase tracking-wider">Aguardando Primeira Leitura...</h3>
                  <p className="text-[10px] text-gray-400 max-w-xs leading-relaxed">
                    Aproxime o cartão de acesso do aluno do scanner ou selecione-o no simulador à esquerda.
                  </p>
                </div>
              )}
            </div>

            {/* LIVE PORTARIA ACCESS LOGS */}
            <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 flex-1 flex flex-col">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-sm font-black text-gray-800 uppercase tracking-tight">Histórico de Acessos Recentes</h3>
                  <p className="text-[9px] text-gray-400 font-bold uppercase mt-0.5">Controlo em tempo real da portaria escolar</p>
                </div>
                {scanLogs.length > 0 && (
                  <button 
                    onClick={handleClearLogs}
                    className="text-[9px] font-black text-red-500 uppercase hover:underline"
                  >
                    Limpar Logs
                  </button>
                )}
              </div>

              <div className="overflow-y-auto max-h-[220px] flex-1">
                {scanLogs.length === 0 ? (
                  <div className="text-center py-10 space-y-2">
                    <span className="text-2xl block text-gray-300">📋</span>
                    <p className="text-[10px] text-gray-400 font-black uppercase">Nenhum registo de acesso hoje</p>
                  </div>
                ) : (
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 text-[8px] font-black uppercase text-gray-400 border-y">
                      <tr>
                        <th className="p-2">Hora</th>
                        <th className="p-2">Aluno</th>
                        <th className="p-2">Classe</th>
                        <th className="p-2">ID Cartão</th>
                        <th className="p-2 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {scanLogs.map(log => (
                        <tr key={log.id} className="text-xs hover:bg-gray-50/50">
                          <td className="p-2 font-mono text-[10px] text-gray-400">
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </td>
                          <td className="p-2 font-bold text-gray-800">{log.studentName}</td>
                          <td className="p-2 font-medium text-gray-500">{log.grade}</td>
                          <td className="p-2 font-mono text-[10px] text-indigo-600 font-bold">{log.cardId}</td>
                          <td className="p-2 text-right">
                            <span className={`inline-block text-[8px] font-black px-2.5 py-0.5 rounded-full uppercase ${
                              log.status === 'allowed' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {log.status === 'allowed' ? 'PERMITIDO' : 'BLOQUEADO'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB CONTENTS: 2. TUITION FEES DATABASE */}
      {activeSubTab === 'database' && !isRegularSecurity && (
        <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-4 border-b">
            <div>
              <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">Base de Dados de Propinas</h3>
              <p className="text-xs text-gray-400 font-medium mt-1">
                Consulta direta de pagamentos e liquidações sincronizadas imediatamente a partir do departamento da Secretaria.
              </p>
            </div>

            {/* Search filter input */}
            <div className="relative w-full md:w-80">
              <input
                type="text"
                placeholder="Pesquisar por nome ou ID..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full p-3 pl-10 bg-gray-50 border rounded-2xl text-xs font-bold outline-none focus:bg-white focus:ring-2 focus:ring-slate-900 transition-all shadow-inner"
              />
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-[10px] font-black uppercase text-gray-400 border-y">
                <tr>
                  <th className="px-6 py-4">Estudante</th>
                  <th className="px-6 py-4">Mês de Referência</th>
                  <th className="px-6 py-4 text-right">Valor Pago</th>
                  <th className="px-6 py-4 text-right">Data de Pagamento</th>
                  <th className="px-6 py-4 text-center">Status Portaria</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredStudents.map(s => {
                  const hasPaid = checkTuitionPaid(s.name, selectedMonth);
                  
                  // Find exact payment record for this student/month
                  const exactPayment = payments.find(p => 
                    p.type === 'Propina' && 
                    p.studentName?.toLowerCase().includes(s.name.toLowerCase()) && 
                    p.studentName?.toLowerCase().includes(selectedMonth.toLowerCase())
                  );

                  return (
                    <tr key={s.id} className="hover:bg-gray-50/40 text-sm">
                      <td className="px-6 py-4">
                        <div className="font-bold text-gray-900">{s.name}</div>
                        <div className="flex gap-2 text-[10px] text-gray-400 font-mono mt-0.5">
                          <span>ID: {s.cardId}</span>
                          {s.processNumber && <span>• Proc: {s.processNumber}</span>}
                          <span>• Classe: {s.grade}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-bold text-gray-500">{selectedMonth}</td>
                      <td className="px-6 py-4 text-right font-black text-gray-800 font-mono">
                        {exactPayment ? `${exactPayment.amount.toLocaleString()} Kz` : '—'}
                      </td>
                      <td className="px-6 py-4 text-right text-xs text-gray-500 font-medium">
                        {exactPayment ? new Date(exactPayment.date).toLocaleDateString('pt-AO', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        }) : 'Sem pagamento registado'}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-block text-[9px] font-black px-3 py-1 rounded-full uppercase ${
                          hasPaid ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-red-100 text-red-800 border border-red-200'
                        }`}>
                          {hasPaid ? 'Propina regularizada' : 'não liquidada'}
                        </span>
                      </td>
                    </tr>
                  );
                })}

                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-12">
                      <span className="text-3xl block text-gray-300">🕵️</span>
                      <p className="text-xs text-gray-400 font-black uppercase mt-2">Nenhum estudante encontrado com o filtro aplicado</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB CONTENTS: 3. ATTENDANCE & FREQUENCY */}
      {activeSubTab === 'attendance' && (
        <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-4 border-b">
            <div>
              <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">🎒 Registo de Frequência & Aulas</h3>
              <p className="text-xs text-gray-400 font-medium mt-1">
                Controlo diário dos alunos que frequentam ativamente a escola e suspensão preventiva daqueles que estão inativos ou suspensos.
              </p>
            </div>

            {/* Search filter input */}
            <div className="relative w-full md:w-80">
              <input
                type="text"
                placeholder="Filtrar alunos por nome..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full p-3 pl-10 bg-gray-50 border rounded-2xl text-xs font-bold outline-none focus:bg-white focus:ring-2 focus:ring-slate-900 transition-all shadow-inner"
              />
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-[10px] font-black uppercase text-gray-400 border-y">
                <tr>
                  <th className="px-6 py-4">Estudante</th>
                  <th className="px-6 py-4">ID de Acesso</th>
                  <th className="px-6 py-4">Situação da Propina ({selectedMonth})</th>
                  <th className="px-6 py-4">Frequenta a Escola?</th>
                  <th className="px-6 py-4 text-center">Acções</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredStudents.map(s => {
                  const isPaid = checkTuitionPaid(s.name, selectedMonth);
                  const currentFreqStatus = studentFrequency[s.id] || 'active';

                  return (
                    <tr key={s.id} className="hover:bg-gray-50/40 text-sm">
                      <td className="px-6 py-4">
                        <div className="font-bold text-gray-900">{s.name}</div>
                        <div className="text-[10px] text-gray-400 font-medium mt-0.5">
                          Classe: {s.grade} | Proc: {s.processNumber || 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 font-mono text-xs font-bold text-indigo-600">{s.cardId}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                          isPaid ? 'text-green-600' : 'text-red-600'
                        }`}>
                          <span className={`w-2 h-2 rounded-full ${isPaid ? 'bg-green-500' : 'bg-red-500'}`}></span>
                          {isPaid ? 'Em dia' : 'Em atraso'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {currentFreqStatus === 'active' ? (
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-3 py-1 rounded-full uppercase flex items-center gap-1 w-fit">
                            <UserCheck className="w-3.5 h-3.5" /> Frequenta
                          </span>
                        ) : (
                          <span className="bg-red-100 text-red-800 text-[10px] font-black px-3 py-1 rounded-full uppercase flex items-center gap-1 w-fit">
                            <UserX className="w-3.5 h-3.5" /> Não Frequenta / Inativo
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => {
                            const newStatus = currentFreqStatus === 'active' ? 'inactive' : 'active';
                            updateFrequency(s.id, newStatus);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-tight transition-all ${
                            currentFreqStatus === 'active' 
                              ? 'bg-red-50 text-red-600 hover:bg-red-100' 
                              : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                          }`}
                        >
                          {currentFreqStatus === 'active' ? 'Marcar como Inativo' : 'Marcar como Frequenta'}
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-12">
                      <span className="text-3xl block text-gray-300">🕵️</span>
                      <p className="text-xs text-gray-400 font-black uppercase mt-2">Nenhum estudante encontrado com o filtro aplicado</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB CONTENTS: 4. SECURITY TEAM / STAFF MANAGEMENT */}
      {activeSubTab === 'staff' && !isRegularSecurity && (
        <div className="grid lg:grid-cols-12 gap-8">
          {/* FORM TO REGISTER / EDIT SECURITY GUARDS */}
          <div className="lg:col-span-5 bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-6">
                <span className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-base">🛡️</span>
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">
                  {editingMemberId ? 'Editar Segurança' : 'Novo Segurança'}
                </h3>
              </div>

              <form onSubmit={handleSecurityMemberSubmit} className="space-y-4">
                <div className="w-full text-left">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">
                    Nome Completo
                  </label>
                  <input
                    type="text"
                    required
                    value={newMemberForm.name || ''}
                    onChange={e => setNewMemberForm({ ...newMemberForm, name: e.target.value })}
                    placeholder="Ex: João Baptista"
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800 focus:bg-white focus:ring-2 focus:ring-slate-900 transition-all shadow-inner text-sm"
                  />
                </div>

                <div className="w-full text-left">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">
                    Cargo / Função
                  </label>
                  <select
                    value={newMemberForm.role || ''}
                    onChange={e => setNewMemberForm({ ...newMemberForm, role: e.target.value })}
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800 focus:bg-white focus:ring-2 focus:ring-slate-900 transition-all cursor-pointer text-sm"
                  >
                    <option value="Chefe de Segurança">Chefe de Segurança</option>
                    <option value="Supervisor de Portaria">Supervisor de Portaria</option>
                    <option value="Segurança Portaria">Segurança Portaria</option>
                    <option value="Guarda de Turno">Guarda de Turno</option>
                    <option value="Guarda Nocturno">Guarda Nocturno</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="w-full text-left">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">
                      Telemóvel
                    </label>
                    <input
                      type="text"
                      value={newMemberForm.phone || ''}
                      onChange={e => setNewMemberForm({ ...newMemberForm, phone: e.target.value })}
                      placeholder="Ex: 923000000"
                      className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800 focus:bg-white focus:ring-2 focus:ring-slate-900 transition-all shadow-inner text-sm"
                    />
                  </div>

                  <div className="w-full text-left">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">
                      Passe de Acesso
                    </label>
                    <input
                      type="password"
                      value={newMemberForm.password || ''}
                      onChange={e => setNewMemberForm({ ...newMemberForm, password: e.target.value })}
                      placeholder="Padrão: 123456"
                      className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800 focus:bg-white focus:ring-2 focus:ring-slate-900 transition-all shadow-inner text-sm"
                    />
                  </div>
                </div>

                <div className="w-full text-left">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">
                    Email de Acesso (Opcional)
                  </label>
                  <input
                    type="email"
                    value={newMemberForm.email || ''}
                    onChange={e => setNewMemberForm({ ...newMemberForm, email: e.target.value })}
                    placeholder="Deixe vazio para auto-gerar"
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800 focus:bg-white focus:ring-2 focus:ring-slate-900 transition-all shadow-inner text-sm"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    className="flex-1 py-4 bg-gray-900 hover:bg-black text-white rounded-2xl font-black text-xs uppercase tracking-wider transition-all active:scale-95 shadow-md"
                  >
                    {editingMemberId ? 'Salvar Alterações 💾' : 'Cadastrar Segurança 👮'}
                  </button>
                  {editingMemberId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMemberId(null);
                        setNewMemberForm({
                          name: '',
                          role: 'Segurança Portaria',
                          email: '',
                          phone: '',
                          password: ''
                        });
                      }}
                      className="px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-2xl font-black text-xs uppercase transition-all"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>

          {/* LIST OF REGISTERED SECURITY TEAM MEMBERS */}
          <div className="lg:col-span-7 bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100">
            <div className="flex justify-between items-center mb-6 border-b pb-4">
              <div>
                <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest">Agentes Cadastrados</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Lista ativa de segurança do Departamento</p>
              </div>
              <span className="text-xs bg-slate-100 text-slate-800 px-3 py-1.5 rounded-full font-black uppercase">
                {securityMembers.length} Operacionais
              </span>
            </div>

            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
              {securityMembers.length === 0 ? (
                <div className="p-12 text-center text-gray-400 space-y-3">
                  <span className="text-5xl block">👥</span>
                  <p className="text-sm font-bold">Nenhum segurança cadastrado neste departamento.</p>
                  <p className="text-xs text-gray-400">Use o formulário ao lado para registar novos agentes e permitir que eles exerçam as suas funções de portaria.</p>
                </div>
              ) : (
                securityMembers.map(m => (
                  <div key={m.id} className="p-5 rounded-2xl border border-gray-100 bg-slate-50/50 hover:bg-slate-50 transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                        <h4 className="font-bold text-gray-900 text-base">{m.name}</h4>
                      </div>
                      <p className="text-[10px] font-black text-indigo-600 uppercase tracking-wider">
                        {m.role}
                      </p>
                      <div className="flex flex-wrap gap-4 text-xs text-gray-400 pt-1">
                        {m.email && <span className="flex items-center gap-1">✉️ {m.email}</span>}
                        {m.phone && <span className="flex items-center gap-1">📞 {m.phone}</span>}
                      </div>
                    </div>

                    <div className="flex gap-2 self-end sm:self-auto">
                      <button
                        onClick={() => handleEditSecurityMember(m)}
                        className="px-3 py-1.5 bg-white hover:bg-indigo-50 hover:text-indigo-600 text-gray-600 border border-gray-200 rounded-xl text-[10px] font-black uppercase transition-all"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDeleteSecurityMember(m.id)}
                        className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-[10px] font-black uppercase transition-all"
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB CONTENTS: 5. FINGERPRINTJS PRO (FRAUD DETECTION) */}
      {activeSubTab === 'fingerprint' && (
        <div className="space-y-8">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-950 text-white p-8 rounded-[2.5rem] shadow-xl border border-emerald-800/30 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 bg-emerald-900/40 rounded-3xl flex items-center justify-center text-3xl border border-emerald-700/50 shadow-inner">
                <Fingerprint className="w-8 h-8 text-emerald-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-black uppercase tracking-wider">FingerprintJS Pro — Antifraude & Identificação</h3>
                  <span className="bg-emerald-500/20 text-emerald-300 text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full border border-emerald-500/40">
                    Smart Fraud Shield
                  </span>
                </div>
                <p className="text-xs text-slate-300 font-medium mt-1 leading-relaxed max-w-2xl">
                  Análise preditiva de dispositivos, deteção avançada de bots, mitigação de spoofing de identidade e verificação de integridade no portal escolar.
                </p>
              </div>
            </div>

            <button
              onClick={() => handleRunFraudDetection()}
              disabled={fraudLoading}
              className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-2xl font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 shadow-lg shadow-emerald-900/40 active:scale-95"
            >
              <RefreshCw className={`w-4 h-4 ${fraudLoading ? 'animate-spin' : ''}`} />
              {fraudLoading ? 'A Analisar Dispositivo...' : 'Verificar Dispositivo Atual 🛡️'}
            </button>
          </div>

          <div className="grid lg:grid-cols-12 gap-8">
            {/* Action Card & Diagnostic Request */}
            <div className="lg:col-span-5 bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 space-y-6">
              <div>
                <h4 className="text-sm font-black text-gray-900 uppercase tracking-wider flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-emerald-600" /> Teste de Integridade de Sessão
                </h4>
                <p className="text-xs text-gray-400 font-medium mt-1">
                  Envie parâmetros para análise em tempo real pelo endpoint seguro <code className="bg-gray-100 px-1 py-0.5 rounded text-[11px] font-mono text-gray-700">/api/security/fraud-detection</code>.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">
                    Contexto da Operação
                  </label>
                  <select
                    value={fraudContext}
                    onChange={(e) => setFraudContext(e.target.value)}
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800 text-xs focus:bg-white focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="school_portal_login">Autenticação no Portal (Login)</option>
                    <option value="payment_checkout">Processamento de Pagamento de Propinas</option>
                    <option value="grade_modification">Lançamento de Pauta de Avaliação</option>
                    <option value="qr_scan_entry">Entrada por QR Code na Portaria</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">
                    Visitor ID Customizado (Opcional)
                  </label>
                  <input
                    type="text"
                    value={visitorInput}
                    onChange={(e) => setVisitorInput(e.target.value)}
                    placeholder="Ex: vis_9f82ab31c4..."
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none font-bold text-gray-800 text-xs focus:bg-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-100 text-xs text-emerald-900 space-y-1">
                  <div className="font-black flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" /> Proteção de Chaves no Servidor
                  </div>
                  <p className="text-[11px] text-emerald-700 leading-relaxed">
                    A chave <code className="font-mono bg-emerald-100/80 px-1 rounded">FINGERPRINT_API_KEY</code> reside exclusivamente no servidor backend Express e nunca é exposta no browser.
                  </p>
                </div>

                <button
                  onClick={() => handleRunFraudDetection()}
                  disabled={fraudLoading}
                  className="w-full py-4 bg-gray-900 hover:bg-black disabled:opacity-50 text-white rounded-2xl font-black text-xs uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2"
                >
                  <Activity className="w-4 h-4 text-emerald-400" />
                  {fraudLoading ? 'A Executar...' : 'Disparar Análise Antifraude'}
                </button>
              </div>
            </div>

            {/* Diagnostic Result Display */}
            <div className="lg:col-span-7 bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 space-y-6">
              <div className="flex justify-between items-center border-b pb-4">
                <div>
                  <h4 className="text-sm font-black text-gray-900 uppercase tracking-wider flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-slate-700" /> Veredito de Segurança & Risco
                  </h4>
                  <p className="text-xs text-gray-400 font-medium mt-0.5">Diagnóstico gerado pelo FingerprintJS Pro</p>
                </div>
                {fraudResult && (
                  <span className={`px-3 py-1 rounded-full text-xs font-black uppercase ${
                    fraudResult?.data?.verdict === 'SAFE'
                      ? 'bg-emerald-100 text-emerald-800'
                      : fraudResult?.data?.verdict === 'SUSPICIOUS'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {fraudResult?.data?.verdict || 'SAFE'}
                  </span>
                )}
              </div>

              {fraudResult ? (
                <div className="space-y-6">
                  {/* Metric Chips */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-4 bg-slate-50 rounded-2xl border border-gray-100">
                      <p className="text-[10px] font-bold text-gray-400 uppercase">Índice de Suspeita</p>
                      <p className="text-xl font-black text-emerald-600 mt-1">{fraudResult?.data?.suspectScore ?? 5}%</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl border border-gray-100">
                      <p className="text-[10px] font-bold text-gray-400 uppercase">Deteção de Bot</p>
                      <p className="text-sm font-black text-gray-800 mt-1">{fraudResult?.data?.bot?.result === 'not_detected' ? 'Não Detetado ✅' : 'Alerta ⚠️'}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl border border-gray-100">
                      <p className="text-[10px] font-bold text-gray-400 uppercase">VPN / Proxy</p>
                      <p className="text-sm font-black text-gray-800 mt-1">{fraudResult?.data?.vpn?.result ? 'VPN Ativa ⚠️' : 'IP Direto ✅'}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl border border-gray-100">
                      <p className="text-[10px] font-bold text-gray-400 uppercase">Adulteração</p>
                      <p className="text-sm font-black text-gray-800 mt-1">{fraudResult?.data?.tampering?.result ? 'Detetada ❌' : 'Limpo ✅'}</p>
                    </div>
                  </div>

                  {/* Summary Box */}
                  <div className="p-5 bg-slate-900 text-slate-100 rounded-2xl font-mono text-xs space-y-2 overflow-x-auto">
                    <div className="text-emerald-400 font-bold flex items-center justify-between">
                      <span>// RESUMO DO DISPOSITIVO</span>
                      <span className="text-[10px] text-slate-400">{fraudResult?.data?.timestamp || new Date().toISOString()}</span>
                    </div>
                    <div><span className="text-slate-400">VisitorId:</span> {fraudResult?.data?.visitorId}</div>
                    <div><span className="text-slate-400">RequestId:</span> {fraudResult?.data?.requestId}</div>
                    <div><span className="text-slate-400">IP Origem:</span> {fraudResult?.data?.ip}</div>
                    <div><span className="text-slate-400">UserAgent:</span> <span className="text-slate-300 text-[11px] truncate block">{fraudResult?.data?.userAgent}</span></div>
                    <div><span className="text-slate-400">Diagnóstico:</span> <span className="text-emerald-300 font-sans font-bold">{fraudResult?.data?.summary || 'Sessão validada com sucesso.'}</span></div>
                  </div>
                </div>
              ) : (
                <div className="p-12 text-center text-gray-400 space-y-3 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
                  <Fingerprint className="w-12 h-12 text-gray-300 mx-auto" />
                  <p className="text-sm font-bold text-gray-600">Nenhuma verificação recente executada nesta sessão.</p>
                  <p className="text-xs text-gray-400 max-w-md mx-auto">
                    Clique no botão "Verificar Dispositivo Atual" para realizar uma análise de integridade via FingerprintJS Pro.
                  </p>
                </div>
              )}

              {/* History Table */}
              <div className="space-y-3 pt-2">
                <h5 className="text-xs font-black text-gray-400 uppercase tracking-widest">Histórico de Verificações Antifraude</h5>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {fraudLogs.length === 0 ? (
                    <p className="text-xs text-gray-400 py-2">Sem registos anteriores de auditoria de fraude.</p>
                  ) : (
                    fraudLogs.map((log) => (
                      <div key={log.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                          <span className="font-bold text-gray-800">{log.context}</span>
                          <span className="text-[10px] text-gray-400 font-mono">({log.visitorId.substring(0, 10)}...)</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-emerald-600">Risco: {log.suspectScore}%</span>
                          <span className="text-[10px] text-gray-400">{new Date(log.timestamp).toLocaleTimeString()}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB CONTENTS: 6. BUGCROWD (VULNERABILITY MANAGEMENT) */}
      {activeSubTab === 'bugcrowd' && (
        <div className="space-y-8">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-950 text-white p-8 rounded-[2.5rem] shadow-xl border border-indigo-800/30 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 bg-indigo-900/40 rounded-3xl flex items-center justify-center text-3xl border border-indigo-700/50 shadow-inner">
                <Bug className="w-8 h-8 text-indigo-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-black uppercase tracking-wider">Bugcrowd — Gestão de Vulnerabilidades & Bug Bounty</h3>
                  <span className="bg-indigo-500/20 text-indigo-300 text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full border border-indigo-500/40">
                    Security Operations
                  </span>
                </div>
                <p className="text-xs text-slate-300 font-medium mt-1 leading-relaxed max-w-2xl">
                  Monitoramento contínuo de relatórios de segurança, triagem de CVEs, recompensas a pesquisadores éticos e conformidade de SLA.
                </p>
              </div>
            </div>

            <button
              onClick={() => fetchBugcrowdIssues()}
              disabled={bugcrowdLoading}
              className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-2xl font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 shadow-lg shadow-indigo-900/40 active:scale-95"
            >
              <RefreshCw className={`w-4 h-4 ${bugcrowdLoading ? 'animate-spin' : ''}`} />
              {bugcrowdLoading ? 'A Sincronizar...' : 'Sincronizar Bugcrowd 🔄'}
            </button>
          </div>

          {/* Metric KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Recompensas Pagas</p>
                <p className="text-xl font-black text-gray-900 mt-0.5">
                  {bugcrowdData?.summary?.totalBountiesPaid ? `${bugcrowdData.summary.totalBountiesPaid.toLocaleString()} AOA` : '1.250.000 AOA'}
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600">
                <AlertOctagon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Submissões Abertas</p>
                <p className="text-xl font-black text-amber-600 mt-0.5">
                  {bugcrowdData?.summary?.openSubmissions ?? 3} Relatórios
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
                <CheckSquare className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Vulnerabilidades Corrigidas</p>
                <p className="text-xl font-black text-emerald-600 mt-0.5">
                  {bugcrowdData?.summary?.resolvedSubmissions ?? 28} CVEs
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Conformidade de SLA</p>
                <p className="text-xl font-black text-blue-600 mt-0.5">
                  {bugcrowdData?.summary?.slaComplianceRate ?? '99.4%'}
                </p>
              </div>
            </div>
          </div>

          {/* Issues List Container */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4">
              <div>
                <h4 className="text-sm font-black text-gray-900 uppercase tracking-wider flex items-center gap-2">
                  <Bug className="w-4 h-4 text-indigo-600" /> Relatórios de Segurança & Vulnerabilidades Ativas
                </h4>
                <p className="text-xs text-gray-400 font-medium mt-0.5">Triagem sincronizada através do endpoint seguro <code className="bg-gray-100 px-1 py-0.5 rounded text-[11px] font-mono text-gray-700">/api/security/bugcrowd-issues</code></p>
              </div>

              {/* Severity Filter */}
              <div className="flex items-center gap-2">
                {['ALL', 'Critical', 'High', 'Medium', 'Low'].map((sev) => (
                  <button
                    key={sev}
                    onClick={() => setBugcrowdFilter(sev)}
                    className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase transition-all ${
                      bugcrowdFilter === sev
                        ? 'bg-gray-900 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {sev === 'ALL' ? 'Todos' : sev}
                  </button>
                ))}
              </div>
            </div>

            {/* List */}
            <div className="space-y-4">
              {bugcrowdLoading ? (
                <div className="p-12 text-center text-gray-400 space-y-3">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto text-indigo-600" />
                  <p className="text-xs font-bold">A carregar dados do programa Bugcrowd...</p>
                </div>
              ) : (
                (bugcrowdData?.issues || [])
                  .filter((issue: any) => bugcrowdFilter === 'ALL' || issue.severity === bugcrowdFilter)
                  .map((issue: any) => (
                    <div
                      key={issue.id}
                      className="p-6 rounded-2xl border border-gray-100 bg-slate-50/50 hover:bg-slate-50 transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                    >
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase ${
                            issue.severity === 'Critical'
                              ? 'bg-red-100 text-red-800 border border-red-200'
                              : issue.severity === 'High'
                              ? 'bg-orange-100 text-orange-800 border border-orange-200'
                              : issue.severity === 'Medium'
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : 'bg-blue-100 text-blue-800 border border-blue-200'
                          }`}>
                            {issue.severity} (CVSS {issue.cvss})
                          </span>
                          <span className="font-mono text-xs font-bold text-gray-500">{issue.id}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                            issue.status === 'resolved'
                              ? 'bg-emerald-100 text-emerald-700'
                              : issue.status === 'in_progress'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-purple-100 text-purple-700'
                          }`}>
                            {issue.status === 'resolved' ? 'Resolvido ✅' : issue.status === 'in_progress' ? 'Em Correção 🛠️' : 'Em Triagem 🔍'}
                          </span>
                        </div>

                        <h5 className="font-black text-gray-900 text-sm">{issue.title}</h5>

                        <div className="flex flex-wrap gap-4 text-xs text-gray-400">
                          <span>📦 Componente: <strong className="text-gray-700">{issue.component}</strong></span>
                          <span>👤 Pesquisador: <strong className="text-gray-700">{issue.researcher}</strong></span>
                          <span>📅 Reportado: {issue.reportedDate}</span>
                        </div>
                      </div>

                      <div className="text-right flex flex-col items-end gap-1">
                        <span className="text-[10px] font-bold text-gray-400 uppercase">Recompensa</span>
                        <span className="text-sm font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-100">
                          {issue.bounty}
                        </span>
                      </div>
                    </div>
                  ))
              )}
            </div>

            {/* Front-end Telemetry & User Reports Stream */}
            <div className="mt-8 pt-6 border-t border-gray-100 space-y-3">
              <div className="flex items-center justify-between">
                <h5 className="text-xs font-black text-gray-900 uppercase tracking-wider flex items-center gap-2">
                  <Activity className="w-4 h-4 text-indigo-600" /> Relatórios Enviados pelo Front-end (Botão Rodapé)
                </h5>
                <span className="text-[10px] font-bold text-gray-400">Canal Ativo via Bugcrowd API</span>
              </div>
              <p className="text-xs text-gray-500">
                Os relatórios enviados pelos utilizadores através do botão "Reportar Problema" no rodapé são despachados com os metadados do navegador e logs técnicos capturados.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

