import React, { useState } from 'react';
import { 
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell
} from 'recharts';
import { 
  X, 
  Printer, 
  Download, 
  Copy, 
  Check, 
  CheckCircle2, 
  FileText, 
  Sparkles, 
  ShieldCheck, 
  QrCode, 
  Phone, 
  Building2, 
  Receipt,
  Eye,
  CheckCircle,
  Camera,
  ScanLine
} from 'lucide-react';
import { 
  User, 
  Student, 
  FinanceRecord, 
  EducationLevel, 
  UserRole,
  Message,
  SchoolDocument,
  SYSTEM_CLASSES_BY_CATEGORY,
  SYSTEM_COURSES_BY_CATEGORY
} from '../types';
import { 
  CURSOS_MEDIO, 
  getGrades, 
  DEPARTMENTS 
} from '../pages/SchoolDashboard';

import { savePaymentToFirestore, saveStudentToFirestore } from '../utils/firebase';
import { AcademicConfigConsole } from './AcademicConfigConsole';
import { DocumentCameraScanner } from './DocumentCameraScanner';
import { DocumentCameraScannerModal } from './DocumentCameraScannerModal';

const saveToStorage = (key: string, data: any) => {
  localStorage.setItem(key, JSON.stringify(data));
  try {
    const match = key.match(/tf_(finances|students)_(.+)/);
    if (match) {
      const type = match[1];
      const sId = match[2];
      if (type === 'finances' && Array.isArray(data)) {
        data.forEach(pay => savePaymentToFirestore(sId, pay));
      } else if (type === 'students' && Array.isArray(data)) {
        data.forEach(std => saveStudentToFirestore(sId, std));
      }
    }
  } catch (e) {
    console.error("Erro na sincronização Firestore da Secretaria:", e);
  }
};

// Export Helpers for Secretariat Reports (Excel CSV & PDF Print View)
const exportReportToCSV = (title: string, headers: string[], rows: (string | number)[][]) => {
  const csvContent = "data:text/csv;charset=utf-8,\uFEFF" 
    + [headers.join(','), ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `Relatorio_${title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

const exportReportToPDF = (title: string, headers: string[], rows: (string | number)[][]) => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert("Por favor, permita os pop-ups para gerar o documento PDF.");
    return;
  }
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>${title} - Teu Futuro</title>
        <style>
          body { font-family: system-ui, -apple-system, sans-serif; padding: 25px; color: #0f172a; }
          .header { display: flex; justify-content: space-between; border-bottom: 2px solid #0284c7; padding-bottom: 12px; margin-bottom: 20px; }
          h1 { margin: 0; font-size: 18px; text-transform: uppercase; color: #0f172a; }
          p { margin: 2px 0; font-size: 10px; color: #64748b; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 11px; }
          th { background-color: #0f172a; color: white; padding: 8px; text-align: left; text-transform: uppercase; font-size: 9px; }
          td { padding: 8px; border-bottom: 1px solid #e2e8f0; }
          tr:nth-child(even) { background-color: #f8fafc; }
          .footer { margin-top: 30px; font-size: 9px; text-align: center; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 10px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1>Teu Futuro • Relatório da Secretaria</h1>
            <p><strong>${title}</strong></p>
          </div>
          <div style="text-align: right;">
            <p><strong>Data de Emissão:</strong> ${new Date().toLocaleDateString('pt-AO')}</p>
            <p><strong>Responsável:</strong> Secretaria da Instituição</p>
          </div>
        </div>
        <table>
          <thead>
            <tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>
        <div class="footer">
          Documento gerado digitalmente pela Plataforma Teu Futuro — Panda Goods © ${new Date().getFullYear()}
        </div>
        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
    </html>
  `;
  printWindow.document.write(html);
  printWindow.document.close();
};

export const exportStudentReceiptToPDF = (receiptData: {
  receiptNumber: string;
  studentName: string;
  studentCode: string;
  level: string;
  grade: string;
  course?: string;
  parentPhone?: string;
  biNumber?: string;
  amount: number;
  paymentType: string;
  date: string;
  schoolName?: string;
}) => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert("Por favor, permita os pop-ups no navegador para visualizar e descarregar o recibo em PDF.");
    return;
  }
  const schoolTitle = receiptData.schoolName || 'INSTITUIÇÃO DE ENSINO — TEU FUTURO';
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
    `RECIBO:${receiptData.receiptNumber}|ALUNO:${receiptData.studentName}|COD:${receiptData.studentCode}|VALOR:${receiptData.amount}Kz|DATA:${receiptData.date}`
  )}`;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Recibo Oficial ${receiptData.receiptNumber} - ${receiptData.studentName}</title>
        <style>
          @page { size: A4 portrait; margin: 12mm; }
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; padding: 20px; color: #0f172a; background: #fff; }
          .receipt-container { border: 2px solid #0f172a; border-radius: 18px; padding: 28px; max-width: 780px; margin: 0 auto; background: #ffffff; }
          .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #4f46e5; padding-bottom: 16px; margin-bottom: 22px; }
          .school-brand { font-size: 17px; font-weight: 900; text-transform: uppercase; color: #1e1b4b; letter-spacing: 0.5px; }
          .sub-brand { font-size: 11px; font-weight: 700; color: #4f46e5; text-transform: uppercase; margin-top: 3px; }
          .receipt-badge { background: #ecfdf5; border: 1.5px solid #059669; color: #047857; font-size: 11px; font-weight: 900; padding: 8px 16px; border-radius: 20px; text-transform: uppercase; letter-spacing: 0.5px; }
          .grid-data { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 18px; margin-bottom: 22px; }
          .data-box { display: flex; flex-direction: column; }
          .data-label { font-size: 9px; font-weight: 800; color: #64748b; text-transform: uppercase; margin-bottom: 3px; }
          .data-val { font-size: 13px; font-weight: 800; color: #0f172a; }
          .code-val { font-family: monospace; font-size: 15px; font-weight: 900; color: #4338ca; }
          .payment-banner { background: linear-gradient(135deg, #eef2ff, #f0fdf4); border: 1.5px dashed #6366f1; border-radius: 14px; padding: 18px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 22px; }
          .pay-title { font-size: 11px; font-weight: 900; color: #3730a3; text-transform: uppercase; }
          .pay-desc { font-size: 13px; font-weight: 800; color: #1e1b4b; margin-top: 2px; }
          .amount-tag { font-size: 24px; font-weight: 900; color: #047857; font-family: monospace; }
          .footer-section { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #e2e8f0; padding-top: 18px; margin-top: 20px; }
          .qr-img { width: 95px; height: 95px; border: 1px solid #cbd5e1; border-radius: 10px; padding: 4px; background: white; }
          .signatures { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-top: 45px; text-align: center; }
          .sig-line { border-top: 1px solid #94a3b8; padding-top: 8px; font-size: 10px; font-weight: 800; color: #475569; text-transform: uppercase; }
        </style>
      </head>
      <body>
        <div class="receipt-container">
          <div class="header">
            <div>
              <div class="school-brand">🏫 ${schoolTitle}</div>
              <div class="sub-brand">Comprovativo Oficial de Matrícula & Pagamento • Secretaria Digital</div>
            </div>
            <div class="receipt-badge">RECIBO Nº ${receiptData.receiptNumber}</div>
          </div>

          <div class="grid-data">
            <div class="data-box">
              <span class="data-label">Nome Completo do Estudante</span>
              <span class="data-val">${receiptData.studentName}</span>
            </div>
            <div class="data-box">
              <span class="data-label">Código de Acesso do Estudante</span>
              <span class="code-val">${receiptData.studentCode}</span>
            </div>
            <div class="data-box">
              <span class="data-label">Classe / Nível Educacional</span>
              <span class="data-val">${receiptData.grade} (${receiptData.level})</span>
            </div>
            <div class="data-box">
              <span class="data-label">Curso / Faculdade / Especialidade</span>
              <span class="data-val">${receiptData.course || 'Ensino Geral'}</span>
            </div>
            <div class="data-box">
              <span class="data-label">Telefone do Encarregado</span>
              <span class="data-val">${receiptData.parentPhone || 'Não especificado'}</span>
            </div>
            <div class="data-box">
              <span class="data-label">BI / NIF / Cédula do Estudante</span>
              <span class="data-val">${receiptData.biNumber || 'Regularizado'}</span>
            </div>
          </div>

          <div class="payment-banner">
            <div>
              <div class="pay-title">Emolumento Liquidado</div>
              <div class="pay-desc">${receiptData.paymentType}</div>
            </div>
            <div style="text-align: right;">
              <div class="pay-title">Total Pago</div>
              <div class="amount-tag">${receiptData.amount.toLocaleString('pt-AO')},00 Kz</div>
            </div>
          </div>

          <div class="footer-section">
            <div>
              <div style="font-size: 11px; font-weight: 900; color: #0f172a; text-transform: uppercase;">Autenticação Digital por Código QR</div>
              <div style="font-size: 9px; color: #64748b; margin-top: 3px; max-width: 480px;">Este recibo é um documento digital autêntico emitido pela plataforma Teu Futuro para comprovação imediata de matrícula e verificação de propinas.</div>
              <div style="font-size: 9px; font-weight: 700; color: #4338ca; margin-top: 6px;">Data de Emissão: ${receiptData.date}</div>
            </div>
            <img class="qr-img" src="${qrUrl}" alt="QR Code Recibo" />
          </div>

          <div class="signatures">
            <div class="sig-line">Assinatura do Aluno / Encarregado</div>
            <div class="sig-line">Carimbo & Assinatura da Secretaria</div>
          </div>

          <div style="text-align: center; margin-top: 25px; font-size: 9px; color: #94a3b8; font-weight: 600;">
            Teu Futuro Digital — Sistema de Gestão Escolar & Académica © ${new Date().getFullYear()}
          </div>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() { window.print(); }, 500);
          }
        </script>
      </body>
    </html>
  `;
  printWindow.document.write(html);
  printWindow.document.close();
};

export const downloadStudentQRCode = (student: Student) => {
  const qrData = `STUDENT_ID:${student.cardId}|NAME:${student.name}|GRADE:${student.grade}|COURSE:${student.course || 'Geral'}|STATUS:Ativo`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(qrData)}`;
  
  const link = document.createElement('a');
  link.href = qrUrl;
  link.target = '_blank';
  link.download = `QRCode_${student.name.replace(/\s+/g, '_')}_${student.cardId}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const printStudentCards = (studentList: Student[], title: string = 'Cartões de Estudantes') => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert("Por favor, permita os pop-ups para imprimir os cartões de estudantes.");
    return;
  }
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>${title} - Teu Futuro</title>
        <style>
          @page { size: A4 portrait; margin: 10mm; }
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f8fafc; padding: 15px; color: #0f172a; }
          h2 { text-align: center; font-size: 16px; font-weight: 900; text-transform: uppercase; color: #1e1b4b; margin-bottom: 20px; }
          .cards-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
          .student-card { background: white; border: 2px solid #1e293b; border-radius: 14px; padding: 16px; display: flex; justify-content: space-between; align-items: center; page-break-inside: avoid; box-shadow: 0 4px 6px rgba(0,0,0,0.04); position: relative; }
          .card-header-bar { position: absolute; top: 0; left: 0; right: 0; height: 6px; background: linear-gradient(90deg, #4f46e5, #06b6d4); border-top-left-radius: 12px; border-top-right-radius: 12px; }
          .info { flex: 1; padding-right: 12px; }
          .school-name { font-size: 9px; font-weight: 900; color: #4338ca; text-transform: uppercase; margin-bottom: 4px; }
          .name { font-size: 13px; font-weight: 900; color: #0f172a; margin-bottom: 5px; line-height: 1.2; }
          .detail { font-size: 10px; font-weight: 700; color: #475569; margin-bottom: 2px; }
          .code { font-family: monospace; font-size: 11px; font-weight: 900; color: #047857; margin-top: 6px; background: #ecfdf5; padding: 3px 8px; border-radius: 6px; display: inline-block; border: 1px solid #a7f3d0; }
          .qr-box { text-align: center; width: 95px; }
          .qr-img { width: 90px; height: 90px; border: 1px solid #cbd5e1; border-radius: 8px; padding: 3px; background: white; }
          .qr-label { font-size: 7px; font-weight: 900; color: #64748b; text-transform: uppercase; margin-top: 4px; }
        </style>
      </head>
      <body>
        <h2>🪪 Cartões de Estudantes com Código QR — Verificação de Propinas</h2>
        <div class="cards-grid">
          ${studentList.map(s => {
            const qrData = `STUDENT_ID:${s.cardId}|NAME:${s.name}|GRADE:${s.grade}|COURSE:${s.course || 'Geral'}`;
            const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrData)}`;
            return `
              <div class="student-card">
                <div class="card-header-bar"></div>
                <div class="info">
                  <div class="school-name">CARTÃO ESTUDANTIL DE IDENTIFICAÇÃO</div>
                  <div class="name">${s.name}</div>
                  <div class="detail"><strong>Classe:</strong> ${s.grade}</div>
                  <div class="detail"><strong>Curso:</strong> ${s.course || 'Ensino Geral'}</div>
                  <div class="detail"><strong>Encarregado:</strong> ${s.parentPhone || 'Sem número'}</div>
                  <div class="code">ID: ${s.cardId}</div>
                </div>
                <div class="qr-box">
                  <img class="qr-img" src="${qrUrl}" alt="QR" />
                  <div class="qr-label">Verificação de Propinas</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
        <script>
          window.onload = function() { setTimeout(function() { window.print(); }, 600); }
        </script>
      </body>
    </html>
  `;
  printWindow.document.write(html);
  printWindow.document.close();
};

interface SecretariatConsoleProps {
  user: User | null;
  students: Student[];
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
  confirmedStudentIds: string[];
  setConfirmedStudentIds: React.Dispatch<React.SetStateAction<string[]>>;
  payments: FinanceRecord[];
  setPayments: React.Dispatch<React.SetStateAction<FinanceRecord[]>>;
  docRequests: any[];
  setDocRequests: React.Dispatch<React.SetStateAction<any[]>>;
  absenceJustifications: any[];
  setAbsenceJustifications: React.Dispatch<React.SetStateAction<any[]>>;
  studentBenefits: Record<string, { scholarship: string; discount: number; devedorAntigo: boolean }>;
  setStudentBenefits: React.Dispatch<React.SetStateAction<Record<string, { scholarship: string; discount: number; devedorAntigo: boolean }>>>;
  depMembers: any[];
  setDepMembers: React.Dispatch<React.SetStateAction<any[]>>;
  activeDepartmentId: string;
  setActiveDepartmentId: (id: string) => void;
  feesConfig: {
    propina_iniciacao: number;
    propina_primario: number;
    propina_secundario: number;
    propina_medio: number;
    folha_prova_preco: number;
    gradeFees: Record<string, number>;
    courseFees: Record<string, number>;
    folhasProvaConfig: Record<string, number>;
  };
  schoolSettings?: {
    name?: string;
    email?: string;
    whatsapp?: string;
    iban?: string;
    paymentMethods?: string;
  };
  addAuditLog?: (category: 'Propinas' | 'Documentos' | 'Registos Académicos', action: string, description: string) => void;
  setFeesConfig?: React.Dispatch<React.SetStateAction<any>>;
}

export const SecretariatConsole: React.FC<SecretariatConsoleProps> = ({
  user,
  students,
  setStudents,
  confirmedStudentIds,
  setConfirmedStudentIds,
  payments,
  setPayments,
  docRequests,
  setDocRequests,
  absenceJustifications,
  setAbsenceJustifications,
  studentBenefits,
  setStudentBenefits,
  depMembers,
  setDepMembers,
  activeDepartmentId,
  setActiveDepartmentId,
  feesConfig,
  schoolSettings,
  addAuditLog,
  setFeesConfig
}) => {
  // Navigation State
  const [secMenuKey, setSecMenuKey] = useState<string>('atendimento-matricula');
  
  // Sub-tabs
  const [financeSubTab, setFinanceSubTab] = useState<'propina' | 'anual' | 'geral'>('propina');
  const [studentsSubTab, setStudentsSubTab] = useState<'lista' | 'devedores' | 'turmas' | 'bolsistas' | 'desconto'>('lista');
  const [propinasSubTab, setPropinasSubTab] = useState<'pagar' | 'estatistica' | 'relatorio' | 'atraso' | 'regulares'>('pagar');
  const [docSubTab, setDocSubTab] = useState<'escola' | 'casa'>('escola');
  const [confirmSubTab, setConfirmSubTab] = useState<'matriculas' | 'pagamentos' | 'documentos' | 'folhas_prova' | 'pautas'>('matriculas');

  // Academic Configuration States
  const [propinasConfigs, setPropinasConfigs] = useState<any[]>(() => {
    const saved = localStorage.getItem('tf_propinas_configs');
    return saved ? JSON.parse(saved) : [
      { id: 'cfg-1', year: '2026', grade: '10ª Classe', course: 'Ensino Geral', matricula: 5000, propina: 15000, boletim: 1000, certificado: 3000, diaLimite: 10, multaPercent: 10, descontoBolsa: 50 },
      { id: 'cfg-2', year: '2026', grade: '11ª Classe', course: 'Ciências Físicas e Biológicas', matricula: 6000, propina: 18000, boletim: 1200, certificado: 3500, diaLimite: 10, multaPercent: 10, descontoBolsa: 50 }
    ];
  });

  const [folhasConfigs, setFolhasConfigs] = useState<any[]>(() => {
    const saved = localStorage.getItem('tf_folhas_configs');
    return saved ? JSON.parse(saved) : [
      { id: 'folha-1', year: '2026', grade: '10ª Classe', course: 'Ensino Geral', subject: 'Matemática', preco: 200, trimestre: '1º Trimestre', avaliacao: 'Prova', fileName: 'Folha_Exemplo_Matematica_10a.pdf' },
      { id: 'folha-2', year: '2026', grade: '11ª Classe', course: 'Ciências Físicas e Biológicas', subject: 'Física', preco: 200, trimestre: '1º Trimestre', avaliacao: 'Teste', fileName: 'Folha_Exemplo_Fisica_11a.pdf' }
    ];
  });

  const [matriculasConfig, setMatriculasConfig] = useState<any>(() => {
    const saved = localStorage.getItem('tf_matriculas_config');
    return saved ? JSON.parse(saved) : {
      year: '2026',
      startDate: '2026-01-05',
      endDate: '2026-02-28',
      vagasPerClass: 40,
      valorMatricula: 5000,
      docsRequired: { bi: true, certidao: true, fotos: true, vacinacao: true, certificado: true }
    };
  });

  // Search/Filters State
  const [confirmSearch, setConfirmSearch] = useState<string>('');
  const [parentSearch, setParentSearch] = useState<string>('');
  const [studentListSearch, setStudentListSearch] = useState<string>('');
  const [selectedFilterGrade, setSelectedFilterGrade] = useState<string>('');
  const [selectedFilterCourse, setSelectedFilterCourse] = useState<string>('');
  const [studentViewMode, setStudentViewMode] = useState<'table' | 'cards'>('table');
  const [selectedClassRoster, setSelectedClassRoster] = useState<string>('');
  const [selectedPropinaMonth, setSelectedPropinaMonth] = useState<string>('Junho');

  // Scanner modal state
  const [isScannerModalOpen, setIsScannerModalOpen] = useState<boolean>(false);
  const [scannerModalCategory, setScannerModalCategory] = useState<any>('bi_identidade');
  const [scannerModalStudent, setScannerModalStudent] = useState<{ id: string; name: string; grade?: string } | undefined>(undefined);
  const [scannedDocFeedback, setScannedDocFeedback] = useState<string>('');

  // Forms State
  const [secMatriculaForm, setSecMatriculaForm] = useState({
    name: '',
    level: 'Ensino Primário' as EducationLevel,
    grade: '',
    course: '',
    academicYear: '2026',
    parentPhone: '',
    fatherName: '',
    motherName: '',
    
    // New fields
    gender: 'Masculino' as 'Masculino' | 'Feminino',
    birthDate: '',
    nationality: 'Angolana',
    birthPlace: '',
    province: 'Luanda',
    biNumber: '',
    biIssueDate: '',
    biExpiryDate: '',
    biIssuedBy: 'Luanda',
    address: '',
    disability: 'Nenhuma',
    profession: '',
    email: '',
    religiousBelief: 'Não',
    religionChurch: '',
    
    // Guardian details
    guardianType: '',
    guardianRelationship: '',
    noGuardian: false,
    guardianTypeSecondary: '',
    guardianRelationshipSecondary: '',
    noGuardianSecondary: false,
    
    studentPhone: '',
    nif: '',
    processNumber: '',
    originSchool: '',
    entryYear: '2026',
    observations: '',
    isReenrollment: false,
    existingStudentId: ''
  });

  const [newCredentials, setNewCredentials] = useState<{
    studentName: string;
    studentCode: string;
    studentPass: string;
    parentPhone: string;
    parentPass: string;
    level: string;
    grade: string;
    course?: string;
    biNumber?: string;
    receiptNumber?: string;
    amountPaid?: number;
    paymentDate?: string;
  } | null>(null);

  // Dedicated Student Receipt Modal State
  const [previewReceiptData, setPreviewReceiptData] = useState<{
    receiptNumber: string;
    studentName: string;
    studentCode: string;
    level: string;
    grade: string;
    course?: string;
    parentPhone?: string;
    biNumber?: string;
    amount: number;
    paymentType: string;
    date: string;
    schoolName?: string;
  } | null>(null);
  const [copiedReceiptText, setCopiedReceiptText] = useState<boolean>(false);

  const handleOpenReceiptModal = (data: {
    receiptNumber?: string;
    studentName: string;
    studentCode: string;
    level?: string;
    grade?: string;
    course?: string;
    parentPhone?: string;
    biNumber?: string;
    amount?: number;
    paymentType?: string;
    date?: string;
    schoolName?: string;
  }) => {
    setPreviewReceiptData({
      receiptNumber: data.receiptNumber || `REC-2026-${data.studentCode || Math.floor(100000 + Math.random() * 900000)}`,
      studentName: data.studentName,
      studentCode: data.studentCode,
      level: data.level || 'Ensino Médio',
      grade: data.grade || '10ª Classe',
      course: data.course || 'Ensino Geral',
      parentPhone: data.parentPhone || 'Não especificado',
      biNumber: data.biNumber || 'Regularizado',
      amount: data.amount || 5000,
      paymentType: data.paymentType || 'Comprovativo de Matrícula & Inscrição Escolar',
      date: data.date || new Date().toLocaleDateString('pt-AO'),
      schoolName: data.schoolName || user?.schoolName || 'Instituição de Ensino — Teu Futuro'
    });
  };

  const handleCopyReceiptDetails = () => {
    if (!previewReceiptData) return;
    const txt = `INSTITUIÇÃO DE ENSINO: ${previewReceiptData.schoolName || 'Teu Futuro'}\nRECIBO OFICIAL: ${previewReceiptData.receiptNumber}\n------------------------------------\nEstudante: ${previewReceiptData.studentName}\nCódigo Aluno: ${previewReceiptData.studentCode}\nClasse / Nível: ${previewReceiptData.grade} (${previewReceiptData.level})\nCurso: ${previewReceiptData.course || 'Ensino Geral'}\nBI / NIF: ${previewReceiptData.biNumber}\nContacto Encarregado: ${previewReceiptData.parentPhone}\n------------------------------------\nEmolumento: ${previewReceiptData.paymentType}\nValor Liquidado: ${previewReceiptData.amount.toLocaleString('pt-AO')},00 Kz\nData de Liquidação: ${previewReceiptData.date}\nStatus: PAGO & DIGITALMENTE AUTENTICADO 🟢`;
    navigator.clipboard.writeText(txt);
    setCopiedReceiptText(true);
    setTimeout(() => setCopiedReceiptText(false), 2000);
  };

  const [secJustifyForm, setSecJustifyForm] = useState({
    studentId: '',
    date: new Date().toISOString().split('T')[0],
    reason: ''
  });

  const [secDocForm, setSecDocForm] = useState({
    studentId: '',
    docType: 'Declaração de Estudo',
    origin: 'escola' as 'escola' | 'casa',
    cost: 1500
  });

  const [secPayPropinaForm, setSecPayPropinaForm] = useState({
    studentId: '',
    month: 'Janeiro',
    paymentMethod: 'Dinheiro',
    additionalNotes: ''
  });

  const [secSellMaterialForm, setSecSellMaterialForm] = useState({
    studentId: '',
    quantity: 1,
    notes: ''
  });

  const [secMatriculaCustomCourse, setSecMatriculaCustomCourse] = useState<string>('');

  // Confirmation Modal & Student Data Editing State
  const [confirmModalStudent, setConfirmModalStudent] = useState<Student | null>(null);
  const [confirmNewGrade, setConfirmNewGrade] = useState<string>('');
  const [confirmNewCourse, setConfirmNewCourse] = useState<string>('');
  const [confirmCustomCourse, setConfirmCustomCourse] = useState<string>('');
  const [confirmNewLevel, setConfirmNewLevel] = useState<string>('Ensino Médio');
  const [confirmAcademicYear, setConfirmAcademicYear] = useState<string>('2026');
  const [confirmToastMessage, setConfirmToastMessage] = useState<string>('');

  const openConfirmationModal = (s: Student) => {
    setConfirmModalStudent(s);
    let nextGrade = s.grade;
    if (s.grade === '7ª Classe') nextGrade = '8ª Classe';
    else if (s.grade === '8ª Classe') nextGrade = '9ª Classe';
    else if (s.grade === '9ª Classe') nextGrade = '10ª Classe';
    else if (s.grade === '10ª Classe') nextGrade = '11ª Classe';
    else if (s.grade === '11ª Classe') nextGrade = '12ª Classe';
    else if (s.grade === '12ª Classe') nextGrade = '13ª Classe';
    else if (s.grade === 'Iniciação') nextGrade = '1ª Classe';
    else if (s.grade === '1ª Classe') nextGrade = '2ª Classe';
    else if (s.grade === '2ª Classe') nextGrade = '3ª Classe';
    else if (s.grade === '3ª Classe') nextGrade = '4ª Classe';
    else if (s.grade === '4ª Classe') nextGrade = '5ª Classe';
    else if (s.grade === '5ª Classe') nextGrade = '6ª Classe';
    else if (s.grade === '6ª Classe') nextGrade = '7ª Classe';

    setConfirmNewGrade(nextGrade);

    const standardCourses = [
      'Ensino Geral', 'Ciências Físicas e Biológicas', 'Ciências Económicas e Jurídicas',
      'Informática', 'Análises Clínicas', 'Gestão de Empresas', 'Contabilidade e Gestão',
      'Contabilidade', 'Gestão', 'Enfermagem', 'Construção Civil', 'Eletricidade',
      'Mecânica', 'Telecomunicações', 'Agropecuária', 'Turismo'
    ];

    if (s.course && standardCourses.includes(s.course)) {
      setConfirmNewCourse(s.course);
      setConfirmCustomCourse('');
    } else if (s.course) {
      setConfirmNewCourse('Outro');
      setConfirmCustomCourse(s.course);
    } else {
      setConfirmNewCourse('Ensino Geral');
      setConfirmCustomCourse('');
    }

    setConfirmNewLevel(s.level || 'Ensino Médio');
    setConfirmAcademicYear('2026');
  };

  const handleSaveStudentPromotion = () => {
    if (!confirmModalStudent) return;

    const finalCourse = confirmNewCourse === 'Outro' && confirmCustomCourse.trim()
      ? confirmCustomCourse.trim()
      : (confirmNewCourse || 'Ensino Geral');

    const sId = user?.schoolId || 'demo';

    const updatedStudentsList = students.map(st => st.id === confirmModalStudent.id ? {
      ...st,
      grade: confirmNewGrade || st.grade,
      course: finalCourse,
      level: confirmNewLevel || st.level,
      academicYear: confirmAcademicYear || st.academicYear || '2026',
      updatedAt: new Date().toISOString()
    } : st);

    setStudents(updatedStudentsList);
    localStorage.setItem(`tf_students_${sId}`, JSON.stringify(updatedStudentsList));
    localStorage.setItem('tf_students', JSON.stringify(updatedStudentsList));

    if (!confirmedStudentIds.includes(confirmModalStudent.id)) {
      const nextConfirmed = [...confirmedStudentIds, confirmModalStudent.id];
      setConfirmedStudentIds(nextConfirmed);
      localStorage.setItem(`tf_confirmed_students_${sId}`, JSON.stringify(nextConfirmed));
      localStorage.setItem('tf_confirmed_students', JSON.stringify(nextConfirmed));
    }

    if (addAuditLog) {
      addAuditLog('Registos Académicos', 'ACADEMIC_PROMOTION', `Estudante ${confirmModalStudent.name} confirmado para a ${confirmNewGrade} (${finalCourse})`);
    }

    setConfirmToastMessage(`Estudante ${confirmModalStudent.name} confirmado com sucesso para a ${confirmNewGrade} (${finalCourse})!`);
    setConfirmModalStudent(null);
    setTimeout(() => setConfirmToastMessage(''), 5000);
  };

  // Handlers
  const handleSecretariatMatricula = (e: React.FormEvent) => {
    e.preventDefault();
    const sId = user?.schoolId || 'demo';

    let targetStudentId = '';
    let accessCode = '';
    let stdPass = '';
    let pntPass = '';
    let studentName = '';

    const availableGrades = getGrades(secMatriculaForm.level);
    const selectedGrade = secMatriculaForm.grade || (availableGrades.length > 0 ? availableGrades[0] : '');
    const selectedCourse = (secMatriculaForm.level === 'Médio' && secMatriculaForm.course === 'Outro' && secMatriculaCustomCourse.trim())
      ? secMatriculaCustomCourse.trim()
      : secMatriculaForm.course;

    let updatedStudentsList: Student[] = [];

    if (secMatriculaForm.isReenrollment) {
      if (!secMatriculaForm.existingStudentId) {
        alert("Por favor, selecione um estudante existente para rematricular.");
        return;
      }
      const existing = students.find(s => s.id === secMatriculaForm.existingStudentId);
      if (!existing) {
        alert("Estudante selecionado não encontrado no sistema.");
        return;
      }

      studentName = existing.name;
      accessCode = existing.cardId;
      stdPass = existing.password || 'N/A';
      pntPass = existing.parentPassword || 'N/A';
      targetStudentId = existing.id;

      const updatedStd: Student = {
        ...existing,
        level: secMatriculaForm.level,
        grade: selectedGrade,
        course: selectedCourse,
        academicYear: secMatriculaForm.academicYear,
        status: 'active',
        
        // update other fields if provided
        fatherName: secMatriculaForm.fatherName || existing.fatherName,
        motherName: secMatriculaForm.motherName || existing.motherName,
        parentPhone: secMatriculaForm.parentPhone || existing.parentPhone,
        gender: secMatriculaForm.gender || existing.gender,
        birthDate: secMatriculaForm.birthDate || existing.birthDate,
        nationality: secMatriculaForm.nationality || existing.nationality,
        birthPlace: secMatriculaForm.birthPlace || existing.birthPlace,
        province: secMatriculaForm.province || existing.province,
        biNumber: secMatriculaForm.biNumber || existing.biNumber,
        biIssueDate: secMatriculaForm.biIssueDate || existing.biIssueDate,
        biExpiryDate: secMatriculaForm.biExpiryDate || existing.biExpiryDate,
        biIssuedBy: secMatriculaForm.biIssuedBy || existing.biIssuedBy,
        address: secMatriculaForm.address || existing.address,
        disability: secMatriculaForm.disability || existing.disability,
        profession: secMatriculaForm.profession || existing.profession,
        email: secMatriculaForm.email || existing.email,
        religiousBelief: secMatriculaForm.religiousBelief || existing.religiousBelief,
        religionChurch: secMatriculaForm.religionChurch || existing.religionChurch,
        guardianType: secMatriculaForm.guardianType || existing.guardianType,
        guardianRelationship: secMatriculaForm.guardianRelationship || existing.guardianRelationship,
        noGuardian: secMatriculaForm.noGuardian !== undefined ? secMatriculaForm.noGuardian : existing.noGuardian,
        guardianTypeSecondary: secMatriculaForm.guardianTypeSecondary || existing.guardianTypeSecondary,
        guardianRelationshipSecondary: secMatriculaForm.guardianRelationshipSecondary || existing.guardianRelationshipSecondary,
        noGuardianSecondary: secMatriculaForm.noGuardianSecondary !== undefined ? secMatriculaForm.noGuardianSecondary : existing.noGuardianSecondary,
        studentPhone: secMatriculaForm.studentPhone || existing.studentPhone,
        nif: secMatriculaForm.nif || existing.nif,
        processNumber: secMatriculaForm.processNumber || existing.processNumber,
        originSchool: secMatriculaForm.originSchool || existing.originSchool,
        entryYear: secMatriculaForm.entryYear || existing.entryYear,
        observations: secMatriculaForm.observations || existing.observations,
        isReenrollment: true
      };

      updatedStudentsList = students.map(s => s.id === existing.id ? updatedStd : s);
      setStudents(updatedStudentsList);
      saveToStorage(`tf_students_${sId}`, updatedStudentsList);
    } else {
      if (!secMatriculaForm.name.trim()) {
        alert("Por favor, introduza o nome do aluno.");
        return;
      }
      studentName = secMatriculaForm.name;
      accessCode = `TF${Date.now().toString().slice(-6)}`;
      stdPass = Math.random().toString(36).slice(-8).toUpperCase();
      pntPass = Math.random().toString(36).slice(-8).toUpperCase();
      targetStudentId = `std-${Date.now()}`;

      const newStd: Student = {
        id: targetStudentId,
        schoolId: sId,
        name: studentName,
        level: secMatriculaForm.level,
        grade: selectedGrade,
        course: selectedCourse,
        academicYear: secMatriculaForm.academicYear,
        cardId: accessCode,
        password: stdPass,
        parentPassword: pntPass,
        fatherName: secMatriculaForm.fatherName,
        motherName: secMatriculaForm.motherName,
        parentPhone: secMatriculaForm.parentPhone,
        progress: 0,
        status: 'active',
        
        // New fields
        gender: secMatriculaForm.gender,
        birthDate: secMatriculaForm.birthDate,
        nationality: secMatriculaForm.nationality,
        birthPlace: secMatriculaForm.birthPlace,
        province: secMatriculaForm.province,
        biNumber: secMatriculaForm.biNumber,
        biIssueDate: secMatriculaForm.biIssueDate,
        biExpiryDate: secMatriculaForm.biExpiryDate,
        biIssuedBy: secMatriculaForm.biIssuedBy,
        address: secMatriculaForm.address,
        disability: secMatriculaForm.disability,
        profession: secMatriculaForm.profession,
        email: secMatriculaForm.email,
        religiousBelief: secMatriculaForm.religiousBelief,
        religionChurch: secMatriculaForm.religionChurch,
        guardianType: secMatriculaForm.guardianType,
        guardianRelationship: secMatriculaForm.guardianRelationship,
        noGuardian: secMatriculaForm.noGuardian,
        guardianTypeSecondary: secMatriculaForm.guardianTypeSecondary,
        guardianRelationshipSecondary: secMatriculaForm.guardianRelationshipSecondary,
        noGuardianSecondary: secMatriculaForm.noGuardianSecondary,
        studentPhone: secMatriculaForm.studentPhone,
        nif: secMatriculaForm.nif,
        processNumber: secMatriculaForm.processNumber,
        originSchool: secMatriculaForm.originSchool,
        entryYear: secMatriculaForm.entryYear,
        observations: secMatriculaForm.observations,
        isReenrollment: false
      };

      updatedStudentsList = [...students, newStd];
      setStudents(updatedStudentsList);
      saveToStorage(`tf_students_${sId}`, updatedStudentsList);
    }

    // Auto confirm enrollment
    const newConfirmed = confirmedStudentIds.includes(targetStudentId) 
      ? confirmedStudentIds 
      : [...confirmedStudentIds, targetStudentId];
    setConfirmedStudentIds(newConfirmed);
    saveToStorage(`tf_confirmed_students_${sId}`, newConfirmed);

    // Record matrícula transaction
    const newRecord: FinanceRecord = {
      id: `fin-${Date.now()}`,
      schoolId: sId,
      type: 'Configuração',
      category: 'Configuração de Pagamento',
      amount: 5000, 
      date: new Date().toISOString(),
      studentName: `${studentName} (${secMatriculaForm.isReenrollment ? 'Taxa de Re-matrícula' : 'Taxa de Matrícula'})`,
      status: 'pago'
    };
    const updatedPayments = [...payments, newRecord];
    setPayments(updatedPayments);
    saveToStorage(`tf_finances_${sId}`, updatedPayments);

    if (addAuditLog) {
      addAuditLog(
        'Registos Académicos', 
        'ACADEMIC_RECORD_UPDATE', 
        `${secMatriculaForm.isReenrollment ? 'Re-matrícula' : 'Matrícula'} efetuada para o aluno: ${studentName} (${selectedGrade}, Código: ${accessCode})`
      );
    }

    // Add real-time notification about student registration
    try {
      const existingMsgs: Message[] = JSON.parse(localStorage.getItem('teu_futuro_messages') || '[]');
      const newNotif: Message = {
        id: `reg_notif_${Date.now()}`,
        fromId: user?.id || 'secretaria',
        toId: '',
        senderName: 'Secretaria do Colégio',
        content: `🆕 Novo aluno cadastrado: ${studentName} foi ${secMatriculaForm.isReenrollment ? 'rematriculado(a)' : 'matriculado(a)'} na classe ${selectedGrade}${secMatriculaForm.course ? ` (Curso: ${secMatriculaForm.course})` : ''}.`,
        date: new Date().toISOString(),
        read: false,
        type: 'announcement',
        targetAudience: 'All',
        schoolId: sId
      };
      localStorage.setItem('teu_futuro_messages', JSON.stringify([...existingMsgs, newNotif]));
    } catch (e) {
      console.error("Erro ao criar notificação de matrícula:", e);
    }

    // Save newly generated credentials & receipt details
    const generatedReceiptNum = `REC-2026-${Math.floor(100000 + Math.random() * 900000)}`;
    const todayStr = new Date().toLocaleDateString('pt-AO');

    const receiptPayload = {
      receiptNumber: generatedReceiptNum,
      studentName,
      studentCode: accessCode,
      level: secMatriculaForm.level,
      grade: selectedGrade,
      course: secMatriculaForm.course,
      parentPhone: secMatriculaForm.parentPhone || '(Sem Encarregado)',
      biNumber: secMatriculaForm.biNumber || 'Regularizado',
      amount: 5000,
      paymentType: secMatriculaForm.isReenrollment ? 'Taxa de Re-Matrícula Escolar' : 'Taxa de Inscrição & Matrícula Escolar',
      date: todayStr,
      schoolName: user?.schoolName || 'Instituição de Ensino — Teu Futuro'
    };

    setNewCredentials({
      studentName,
      studentCode: accessCode,
      studentPass: stdPass,
      parentPhone: secMatriculaForm.parentPhone || '(Sem Encarregado)',
      parentPass: pntPass,
      level: secMatriculaForm.level,
      grade: selectedGrade,
      course: secMatriculaForm.course,
      biNumber: secMatriculaForm.biNumber || 'Regularizado',
      receiptNumber: generatedReceiptNum,
      amountPaid: 5000,
      paymentDate: todayStr
    });

    // Automatically trigger PDF receipt window generation for immediate print or download
    try {
      exportStudentReceiptToPDF(receiptPayload);
    } catch (e) {
      console.error("Erro ao gerar recibo automático:", e);
    }

    // Reset form
    setSecMatriculaForm({
      name: '',
      level: 'Ensino Primário',
      grade: '',
      course: '',
      academicYear: '2026',
      parentPhone: '',
      fatherName: '',
      motherName: '',
      
      gender: 'Masculino',
      birthDate: '',
      nationality: 'Angolana',
      birthPlace: '',
      province: 'Luanda',
      biNumber: '',
      biIssueDate: '',
      biExpiryDate: '',
      biIssuedBy: 'Luanda',
      address: '',
      disability: 'Nenhuma',
      profession: '',
      email: '',
      religiousBelief: 'Não',
      religionChurch: '',
      
      guardianType: '',
      guardianRelationship: '',
      noGuardian: false,
      guardianTypeSecondary: '',
      guardianRelationshipSecondary: '',
      noGuardianSecondary: false,
      
      studentPhone: '',
      nif: '',
      processNumber: '',
      originSchool: '',
      entryYear: '2026',
      observations: '',
      isReenrollment: false,
      existingStudentId: ''
    });
  };

  const handleSecretariatJustifyFalta = (e: React.FormEvent) => {
    e.preventDefault();
    if (!secJustifyForm.studentId) {
      alert("Selecione o aluno para justificar a falta.");
      return;
    }
    const targetStudent = students.find(s => s.id === secJustifyForm.studentId);
    if (!targetStudent) return;
    const sId = user?.schoolId || 'demo';
    const newJustification = {
      id: `just-${Date.now()}`,
      studentId: secJustifyForm.studentId,
      studentName: targetStudent.name,
      date: secJustifyForm.date,
      reason: secJustifyForm.reason || 'Motivo de Força Maior',
      approvedBy: user?.name || 'Secretária'
    };
    const updated = [...absenceJustifications, newJustification];
    setAbsenceJustifications(updated);
    saveToStorage(`tf_justifications_${sId}`, updated);

    if (addAuditLog) {
      addAuditLog('Registos Académicos', 'ACADEMIC_RECORD_UPDATE', `Falta justificada: Aluno ${targetStudent.name} (Data: ${secJustifyForm.date}, Motivo: ${secJustifyForm.reason || 'Motivo de Força Maior'})`);
    }

    alert(`Falta do dia ${secJustifyForm.date} de ${targetStudent.name} justificada com sucesso.`);
    setSecJustifyForm({ studentId: '', date: new Date().toISOString().split('T')[0], reason: '' });
  };

  const handleSecretariatDocRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!secDocForm.studentId) {
      alert("Selecione o aluno para solicitar o documento.");
      return;
    }
    const targetStudent = students.find(s => s.id === secDocForm.studentId);
    if (!targetStudent) return;
    const sId = user?.schoolId || 'demo';
    const newReq = {
      id: `dreq-${Date.now()}`,
      studentId: secDocForm.studentId,
      studentName: targetStudent.name,
      docType: secDocForm.docType,
      origin: secDocForm.origin,
      date: new Date().toISOString().split('T')[0],
      status: 'Pronto' as const,
      cost: secDocForm.cost
    };
    const updated = [...docRequests, newReq];
    setDocRequests(updated);
    saveToStorage(`tf_doc_requests_${sId}`, updated);

    const newRecord: FinanceRecord = {
      id: `fin-${Date.now()}`,
      schoolId: sId,
      type: 'Boletim',
      category: 'Pagamento de Boletim de Notas',
      amount: secDocForm.cost,
      date: new Date().toISOString(),
      studentName: `${targetStudent.name} (${secDocForm.docType})`,
      status: 'pago'
    };
    const updatedPayments = [...payments, newRecord];
    setPayments(updatedPayments);
    saveToStorage(`tf_finances_${sId}`, updatedPayments);

    if (addAuditLog) {
      addAuditLog('Documentos', 'DOC_PRICE_UPDATE', `Documento emitido: ${secDocForm.docType} para o aluno ${targetStudent.name}. Preço/Custo: ${secDocForm.cost} Kz`);
    }

    alert(`Documento (${secDocForm.docType}) emitido e pago com sucesso!`);
    setSecDocForm({ studentId: '', docType: 'Declaração de Estudo', origin: 'escola', cost: 1500 });
  };

  const handleSecretariatPayPropina = (e: React.FormEvent) => {
    e.preventDefault();
    if (!secPayPropinaForm.studentId) {
      alert("Selecione o aluno.");
      return;
    }
    const targetStudent = students.find(s => s.id === secPayPropinaForm.studentId);
    if (!targetStudent) return;

    let normalCost = feesConfig.propina_primario;
    if (targetStudent.level === 'Iniciação') normalCost = feesConfig.propina_iniciacao;
    else if (targetStudent.level === 'Ensino Secundário') normalCost = feesConfig.propina_secundario;
    else if (targetStudent.level === 'Médio') normalCost = feesConfig.propina_medio;

    if (feesConfig.gradeFees && feesConfig.gradeFees[targetStudent.grade] !== undefined) {
      normalCost = feesConfig.gradeFees[targetStudent.grade];
    }
    if (targetStudent.level === 'Médio' && targetStudent.course && feesConfig.courseFees && feesConfig.courseFees[targetStudent.course] !== undefined) {
      normalCost = feesConfig.courseFees[targetStudent.course];
    }

    const benefit = studentBenefits[targetStudent.id] || { scholarship: 'Sem Bolsa', discount: 0 };
    let scholarshipDeduction = 0;
    if (benefit.scholarship === 'Bolsa Integral 100%') scholarshipDeduction = normalCost;
    else if (benefit.scholarship === 'Bolsa Parcial 50%') scholarshipDeduction = normalCost * 0.5;

    let discountDeduction = (normalCost - scholarshipDeduction) * ((benefit.discount || 0) / 100);
    const finalCost = Math.max(0, normalCost - scholarshipDeduction - discountDeduction);

    const sId = user?.schoolId || 'demo';
    const newRecord: FinanceRecord = {
      id: `fin-${Date.now()}`,
      schoolId: sId,
      type: 'Propina',
      category: 'Pagamento de Propinas',
      amount: finalCost,
      date: new Date().toISOString(),
      studentName: `${targetStudent.name} (${secPayPropinaForm.month}) [${secPayPropinaForm.paymentMethod}]`,
      status: 'pago'
    };

    const updatedPayments = [...payments, newRecord];
    setPayments(updatedPayments);
    saveToStorage(`tf_finances_${sId}`, updatedPayments);

    // Add real-time notification about student payment
    try {
      const existingMsgs: Message[] = JSON.parse(localStorage.getItem('teu_futuro_messages') || '[]');
      const newNotif: Message = {
        id: `pay_notif_${Date.now()}`,
        fromId: user?.id || 'secretaria',
        toId: '',
        senderName: 'Secretaria do Colégio',
        content: `💰 Mensalidade Paga: ${targetStudent.name} efetuou o pagamento da propina do mês de ${secPayPropinaForm.month}. Valor: ${finalCost.toLocaleString()} Kz.`,
        date: new Date().toISOString(),
        read: false,
        type: 'announcement',
        targetAudience: 'All',
        schoolId: sId
      };
      localStorage.setItem('teu_futuro_messages', JSON.stringify([...existingMsgs, newNotif]));
    } catch (e) {
      console.error("Erro ao criar notificação de pagamento:", e);
    }

    if (addAuditLog) {
      addAuditLog('Propinas', 'FEES_UPDATE', `Pagamento de Propina processado: Aluno ${targetStudent.name} (${secPayPropinaForm.month}). Valor cobrado: ${finalCost.toLocaleString()} Kz (Forma: ${secPayPropinaForm.paymentMethod})`);
    }

    alert(`Mensalidade de ${secPayPropinaForm.month} de ${targetStudent.name} paga com sucesso! Método: ${secPayPropinaForm.paymentMethod}. Valor cobrado: ${finalCost.toLocaleString()} Kz`);
    setSecPayPropinaForm({ studentId: '', month: 'Janeiro', paymentMethod: 'Dinheiro', additionalNotes: '' });
  };

  const handleSecretariatSellMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    if (secSellMaterialForm.quantity <= 0) {
      alert("A quantidade deve ser maior do que 0.");
      return;
    }
    const targetStudent = students.find(s => s.id === secSellMaterialForm.studentId);
    let unitPrice = feesConfig.folha_prova_preco;
    if (targetStudent && feesConfig.folhasProvaConfig && feesConfig.folhasProvaConfig[targetStudent.grade] !== undefined) {
      unitPrice = feesConfig.folhasProvaConfig[targetStudent.grade];
    } else if (targetStudent && feesConfig.folhasProvaConfig && feesConfig.folhasProvaConfig[targetStudent.level] !== undefined) {
      unitPrice = feesConfig.folhasProvaConfig[targetStudent.level];
    }

    const totalCost = secSellMaterialForm.quantity * unitPrice;
    const sId = user?.schoolId || 'demo';
    const buyerName = targetStudent ? targetStudent.name : 'Venda Avulsa / Geral';

    const newRecord: FinanceRecord = {
      id: `fin-${Date.now()}`,
      schoolId: sId,
      type: 'Folha de Prova',
      category: 'Pagamento de Folha de Provas',
      amount: totalCost,
      date: new Date().toISOString(),
      studentName: `${buyerName} (Folhas de Prova x${secSellMaterialForm.quantity})`,
      status: 'pago'
    };

    const updatedPayments = [...payments, newRecord];
    setPayments(updatedPayments);
    saveToStorage(`tf_finances_${sId}`, updatedPayments);

    if (addAuditLog) {
      addAuditLog('Documentos', 'DOC_PRICE_UPDATE', `Venda de folhas de prova efetuada: Qtd ${secSellMaterialForm.quantity} para ${buyerName}. Preço Unitário: ${unitPrice} Kz, Total: ${totalCost.toLocaleString()} Kz`);
    }

    alert(`Venda de ${secSellMaterialForm.quantity} folhas de prova registada com sucesso! Total: ${totalCost.toLocaleString()} Kz (Preço Unitário: ${unitPrice} Kz)`);
    setSecSellMaterialForm({ studentId: '', quantity: 1, notes: '' });
  };

  return (
    <div className="grid lg:grid-cols-12 gap-8">
      {/* COLUNA ESQUERDA (3 COLS): NAVEGADOR DE DEPARTAMENTOS & QUADRO RAPIDO */}
      {!user?.isMember && (
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white p-6 rounded-[2rem] shadow-xl border border-gray-100">
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Departamentos</h3>
            <div className="space-y-2">
              {DEPARTMENTS.map(dept => {
                const count = depMembers.filter(m => m.departmentId === dept.id).length;
                const isActive = activeDepartmentId === dept.id;
                return (
                  <button
                    key={dept.id}
                    onClick={() => {
                      setActiveDepartmentId(dept.id);
                    }}
                    className={`w-full flex items-center justify-between p-3.5 rounded-xl text-left transition-all ${
                      isActive 
                        ? 'bg-gray-900 text-white shadow-lg' 
                        : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <span className="text-xs font-black uppercase tracking-tight">{dept.name}</span>
                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${isActive ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600'}`}>{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* MEMBROS DA SECRETARIA CARD RAPIDO */}
          <div className="bg-white p-6 rounded-[2rem] shadow-xl border border-gray-100">
            <div className="flex justify-between items-center mb-4 border-b pb-2">
              <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Equipa Secretaria</h3>
              <button 
                onClick={() => {
                  const name = prompt("Nome do Membro:");
                  const role = prompt("Cargo (Ex: Atendente, Secretária Geral):");
                  if (name && role) {
                    const sId = user?.schoolId || 'demo';
                    const newM = { id: `depm-${Date.now()}`, schoolId: sId, departmentId: 'secretaria', name, role, email: `${name.toLowerCase().replace(/\s+/g, '')}@escola.ao`, phone: '' };
                    const updated = [...depMembers, newM];
                    setDepMembers(updated);
                    saveToStorage(`tf_dep_members_${sId}`, updated);
                  }
                }} 
                className="text-[9px] font-black text-green-600 uppercase hover:underline"
              >
                + Adicionar
              </button>
            </div>
            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              {depMembers.filter(m => m.departmentId === 'secretaria').length === 0 ? (
                <p className="text-[10px] italic text-gray-400">Nenhum membro registado.</p>
              ) : (
                depMembers.filter(m => m.departmentId === 'secretaria').map(m => (
                  <div key={m.id} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-100">
                    <div>
                      <p className="text-xs font-black text-gray-900 leading-tight">{m.name}</p>
                      <p className="text-[9px] text-indigo-600 font-bold uppercase">{m.role}</p>
                    </div>
                    <button 
                      onClick={() => {
                        if (confirm("Remover este membro?")) {
                          const sId = user?.schoolId || 'demo';
                          const updated = depMembers.filter(x => x.id !== m.id);
                          setDepMembers(updated);
                          saveToStorage(`tf_dep_members_${sId}`, updated);
                        }
                      }}
                      className="text-red-500 text-xs hover:text-red-700 p-1"
                    >
                      ×
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* COLUNA DIREITA: CONSOLA OPERACIONAL INTEGRADA */}
      <div className={`${user?.isMember ? 'lg:col-span-12' : 'lg:col-span-9'} bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden flex flex-col min-h-[720px]`}>
        {/* CABEÇALHO DA SECRETARIA */}
        <div className="p-6 bg-gradient-to-r from-gray-900 to-indigo-950 text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">🏛️</span>
              <h2 className="text-lg font-black tracking-tight uppercase">Consola de Serviços da Secretaria</h2>
            </div>
            <p className="text-[10px] font-bold text-gray-300 uppercase mt-1 tracking-wider">
              {user?.isMember ? `Membro: ${user.name} • Departamento da Secretaria` : 'Gestão e Controlo Geral de Atendimento'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-black bg-white/10 px-3 py-1 rounded-full uppercase tracking-wider text-[9px] text-green-300 font-mono">● Online</span>
          </div>
        </div>

        {/* CONTEÚDO DA CONSOLA INTEGRADO EM GRELHA LATERAL */}
        <div className="grid md:grid-cols-12 flex-1">
          {/* MENU LATERAL VERTICAL DA SECRETARIA */}
          <div className="md:col-span-3 bg-gray-50/50 border-r border-gray-100 p-4 space-y-5">
            <div>
              <h4 className="text-[9px] font-black uppercase text-gray-400 tracking-widest mb-2.5 px-2">Interface Atendimento</h4>
              <div className="space-y-1">
                {[
                  { key: 'atendimento-matricula', label: 'Matrícula', icon: '🛎️' },
                  { key: 'atendimento-confirmacao', label: 'Confirmação', icon: '✅' },
                  { key: 'atendimento-scanner', label: 'Scanner de Documentos HD', icon: '📸' },
                  { key: 'atendimento-tratar_doc', label: 'Tratar Documento', icon: '📄' },
                  { key: 'atendimento-justificar_falta', label: 'Justificar Falta', icon: '📝' }
                ].map(item => (
                  <button
                    key={item.key}
                    onClick={() => setSecMenuKey(item.key)}
                    className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-left text-xs font-black transition-all ${
                      secMenuKey === item.key 
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' 
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <span className="text-sm">{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-[9px] font-black uppercase text-gray-400 tracking-widest mb-2.5 px-2">Controlo Operacional</h4>
              <div className="space-y-1">
                {[
                  { key: 'controlo-financeiro', label: 'Relatório Financeiro', icon: '📈' },
                  { key: 'controlo-estudantes', label: 'Estudantes', icon: '🎓' },
                  { key: 'controlo-encarregados', label: 'Encarregados', icon: '👥' },
                  { key: 'controlo-propinas', label: 'Propinas', icon: '💰' },
                  { key: 'controlo-documentos', label: 'Pedido de Documentos', icon: '📋' },
                  { key: 'controlo-material', label: 'Material Escolar', icon: '✏️' }
                ].map(item => (
                  <button
                    key={item.key}
                    onClick={() => setSecMenuKey(item.key)}
                    className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-left text-xs font-black transition-all ${
                      secMenuKey === item.key 
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' 
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <span className="text-sm">{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>


          </div>

          {/* ÁREA DE TRABALHO ATIVA (9 COLS) */}
          <div className="md:col-span-9 p-6 overflow-y-auto max-h-[680px]">
            
            {/* 1. ATENDIMENTO: MATRÍCULA */}
            {secMenuKey === 'atendimento-matricula' && (
              <form onSubmit={handleSecretariatMatricula} className="space-y-8 max-w-4xl bg-white rounded-3xl border border-gray-100 p-8 shadow-sm">
                <div className="border-b pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div>
                    <h3 className="font-black text-base uppercase text-gray-900 tracking-tight">Registo de Matrícula & Re-Matrícula</h3>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-0.5">Controlo de Admissões do Ano Lectivo 2026</p>
                  </div>
                  <span className="text-[10px] bg-indigo-50 text-indigo-600 font-black px-4 py-2 rounded-full uppercase border border-indigo-100 shadow-sm">
                    Taxa Única: 5.000 Kz
                  </span>
                </div>

                {/* OPÇÃO DE REMATRÍCULA */}
                <div className="bg-slate-50 border border-slate-100 p-5 rounded-2xl space-y-4">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="isReenrollment"
                      checked={secMatriculaForm.isReenrollment}
                      onChange={e => setSecMatriculaForm({ ...secMatriculaForm, isReenrollment: e.target.checked })}
                      className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 cursor-pointer"
                    />
                    <label htmlFor="isReenrollment" className="text-xs font-black text-slate-700 uppercase tracking-wide cursor-pointer select-none">
                      🔄 Rematricular aluno que já está no sistema
                    </label>
                  </div>

                  {secMatriculaForm.isReenrollment && (
                    <div className="space-y-1 bg-white border border-slate-200/80 p-4 rounded-xl animate-fade-in shadow-sm">
                      <label className="text-[10px] font-black text-indigo-600 uppercase block ml-1 mb-1">Selecione o Aluno Existente</label>
                      <select
                        className="w-full p-3.5 bg-gray-50 border rounded-xl font-bold text-xs outline-none cursor-pointer hover:bg-gray-100 transition"
                        value={secMatriculaForm.existingStudentId}
                        onChange={e => {
                          const estId = e.target.value;
                          const found = students.find(s => s.id === estId);
                          if (found) {
                            setSecMatriculaForm({
                              ...secMatriculaForm,
                              existingStudentId: estId,
                              name: found.name,
                              fatherName: found.fatherName || '',
                              motherName: found.motherName || '',
                              parentPhone: found.parentPhone || '',
                              level: found.level,
                              grade: found.grade,
                              course: found.course || '',
                              gender: found.gender || 'Masculino',
                              birthDate: found.birthDate || '',
                              nationality: found.nationality || 'Angolana',
                              birthPlace: found.birthPlace || '',
                              province: found.province || 'Luanda',
                              biNumber: found.biNumber || '',
                              biIssueDate: found.biIssueDate || '',
                              biExpiryDate: found.biExpiryDate || '',
                              biIssuedBy: found.biIssuedBy || 'Luanda',
                              address: found.address || '',
                              disability: found.disability || 'Nenhuma',
                              profession: found.profession || '',
                              email: found.email || '',
                              religiousBelief: found.religiousBelief || 'Não',
                              religionChurch: found.religionChurch || '',
                              guardianType: found.guardianType || '',
                              guardianRelationship: found.guardianRelationship || '',
                              noGuardian: found.noGuardian || false,
                              guardianTypeSecondary: found.guardianTypeSecondary || '',
                              guardianRelationshipSecondary: found.guardianRelationshipSecondary || '',
                              noGuardianSecondary: found.noGuardianSecondary || false,
                              studentPhone: found.studentPhone || '',
                              nif: found.nif || '',
                              processNumber: found.processNumber || '',
                              originSchool: found.originSchool || '',
                              entryYear: found.entryYear || '2026',
                              observations: found.observations || '',
                              isReenrollment: true
                            });
                          } else {
                            setSecMatriculaForm(prev => ({ ...prev, existingStudentId: estId }));
                          }
                        }}
                      >
                        <option value="">Selecione...</option>
                        {students.map(s => (
                          <option key={s.id} value={s.id}>{s.name} ({s.grade} - {s.cardId})</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* SECÇÃO 1: DADOS PESSOAIS */}
                <div className="space-y-4">
                  <div className="border-b pb-1">
                    <h4 className="text-xs font-black text-indigo-600 uppercase tracking-wider">👤 Dados Pessoais do Aluno</h4>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    
                    {/* Nome do aluno */}
                    <div className="md:col-span-2 space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Nome Completo do Aluno</label>
                      <input 
                        type="text" 
                        required
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                        value={secMatriculaForm.name}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, name: e.target.value })}
                        placeholder="Nome completo do Aluno"
                        disabled={secMatriculaForm.isReenrollment}
                      />
                    </div>

                    {/* Género */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1 block">Género</label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setSecMatriculaForm({ ...secMatriculaForm, gender: 'Masculino' })}
                          className={`py-3 rounded-xl text-xs font-black uppercase border transition-all ${
                            secMatriculaForm.gender === 'Masculino' 
                              ? 'bg-slate-900 border-slate-900 text-white shadow-md' 
                              : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          Masculino
                        </button>
                        <button
                          type="button"
                          onClick={() => setSecMatriculaForm({ ...secMatriculaForm, gender: 'Feminino' })}
                          className={`py-3 rounded-xl text-xs font-black uppercase border transition-all ${
                            secMatriculaForm.gender === 'Feminino' 
                              ? 'bg-slate-900 border-slate-900 text-white shadow-md' 
                              : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          Feminino
                        </button>
                      </div>
                    </div>

                    {/* Nome do Pai */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Nome Completo do Pai</label>
                      <input 
                        type="text" 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                        value={secMatriculaForm.fatherName}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, fatherName: e.target.value })}
                        placeholder="Digite o nome completo do Pai"
                      />
                    </div>

                    {/* Nome da Mãe */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Nome Completo da Mãe</label>
                      <input 
                        type="text" 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                        value={secMatriculaForm.motherName}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, motherName: e.target.value })}
                        placeholder="Nome da Mãe"
                      />
                    </div>

                    {/* Data de Nascimento */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Data de Nascimento</label>
                      <input 
                        type="date" 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                        value={secMatriculaForm.birthDate}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, birthDate: e.target.value })}
                      />
                    </div>

                    {/* Nacionalidade */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Nacionalidade</label>
                      <input 
                        type="text" 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                        value={secMatriculaForm.nationality}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, nationality: e.target.value })}
                        placeholder="Ex: Angolana"
                      />
                    </div>

                    {/* Naturalidade */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Naturalidade</label>
                      <input 
                        type="text" 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                        value={secMatriculaForm.birthPlace}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, birthPlace: e.target.value })}
                        placeholder="Naturalidade"
                      />
                    </div>

                    {/* Província */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Província de Nascimento</label>
                      <input 
                        type="text" 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                        value={secMatriculaForm.province}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, province: e.target.value })}
                        placeholder="Ex: Luanda"
                      />
                    </div>

                    {/* Número do BI ou Cédula */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Número do BI ou Cédula</label>
                        <button
                          type="button"
                          onClick={() => {
                            setScannerModalCategory('bi_identidade');
                            setScannerModalStudent(secMatriculaForm.name ? { id: 'temp-student', name: secMatriculaForm.name, grade: secMatriculaForm.grade } : undefined);
                            setIsScannerModalOpen(true);
                          }}
                          className="text-[9px] font-black uppercase text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-2 py-0.5 rounded-lg flex items-center gap-1 transition"
                        >
                          <Camera className="w-3 h-3" /> Scan BI 📸
                        </button>
                      </div>
                      <input 
                        type="text" 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                        value={secMatriculaForm.biNumber}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, biNumber: e.target.value })}
                        placeholder="Nº do BI ou Cédula"
                      />
                    </div>

                    {/* Data de Emissão do BI */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Data de Emissão do BI</label>
                      <input 
                        type="date" 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                        value={secMatriculaForm.biIssueDate}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, biIssueDate: e.target.value })}
                      />
                    </div>

                    {/* Data de Expiração do BI */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Data de Expiração do BI</label>
                      <input 
                        type="date" 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                        value={secMatriculaForm.biExpiryDate}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, biExpiryDate: e.target.value })}
                      />
                    </div>

                    {/* Passado pelo arquivo de identificação de */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Passado pelo Arquivo de Identificação de</label>
                      <input 
                        type="text" 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                        value={secMatriculaForm.biIssuedBy}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, biIssuedBy: e.target.value })}
                        placeholder="Ex: Luanda"
                      />
                    </div>

                    {/* Morada */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Morada / Endereço</label>
                      <input 
                        type="text" 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                        value={secMatriculaForm.address}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, address: e.target.value })}
                        placeholder="Rua, Bairro, Município"
                      />
                    </div>

                    {/* Deficiência */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Deficiência / Necessidade Especial</label>
                      <input 
                        type="text" 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                        value={secMatriculaForm.disability}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, disability: e.target.value })}
                        placeholder="Ex: Nenhuma ou Visual, Auditiva, etc"
                      />
                    </div>

                    {/* Profissão */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Profissão (Se aplicável)</label>
                      <input 
                        type="text" 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                        value={secMatriculaForm.profession}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, profession: e.target.value })}
                        placeholder="Estudante ou Trabalho"
                      />
                    </div>

                    {/* Email */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Endereço de Email (Aluno/Pais)</label>
                      <input 
                        type="email" 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                        value={secMatriculaForm.email}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, email: e.target.value })}
                        placeholder="exemplo@mail.com"
                      />
                    </div>

                    {/* Crença Religiosa */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Crença Religiosa</label>
                      <select 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                        value={secMatriculaForm.religiousBelief}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, religiousBelief: e.target.value })}
                      >
                        <option value="Não">Não</option>
                        <option value="Sim">Sim</option>
                      </select>
                    </div>

                    {/* Religião / Igreja */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Religião / Igreja</label>
                      <input 
                        type="text" 
                        disabled={secMatriculaForm.religiousBelief !== 'Sim'}
                        className={`w-full p-3 border rounded-xl font-bold text-xs outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
                          secMatriculaForm.religiousBelief === 'Sim' ? 'bg-gray-50 focus:bg-white' : 'bg-gray-200 cursor-not-allowed text-gray-400'
                        }`}
                        value={secMatriculaForm.religionChurch}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, religionChurch: e.target.value })}
                        placeholder="Se sim, qual a Igreja?"
                      />
                    </div>
                  </div>
                </div>

                {/* SECÇÃO 2: DADOS LECTIVOS & ENCARREGADOS */}
                <div className="space-y-4">
                  <div className="border-b pb-1">
                    <h4 className="text-xs font-black text-indigo-600 uppercase tracking-wider">📚 Dados Lectivos & Encarregados de Educação</h4>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    
                    {/* Nível de Ensino */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Nível de Ensino</label>
                      <select 
                        className="w-full p-3.5 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                        value={secMatriculaForm.level}
                        onChange={e => {
                          const lvl = e.target.value as EducationLevel;
                          setSecMatriculaForm({ ...secMatriculaForm, level: lvl, grade: getGrades(lvl)[0] || '', course: '' });
                        }}
                      >
                        <option value="Iniciação">Ensino de Iniciação</option>
                        <option value="Ensino Primário">Ensino Primário (1ª - 6ª)</option>
                        <option value="Ensino Secundário">Ensino Iº Ciclo (7ª - 9ª)</option>
                        <option value="Médio">Ensino Médio Técnico (10ª - 13ª)</option>
                      </select>
                    </div>

                    {/* Classe */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Classe</label>
                      <select 
                        className="w-full p-3.5 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                        value={secMatriculaForm.grade}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, grade: e.target.value })}
                      >
                        {getGrades(secMatriculaForm.level).map(g => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                    </div>

                    {/* Curso Técnico */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Curso Técnico</label>
                      {secMatriculaForm.level === 'Médio' ? (
                        <>
                          <select 
                            className="w-full p-3.5 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                            value={secMatriculaForm.course}
                            onChange={e => setSecMatriculaForm({ ...secMatriculaForm, course: e.target.value })}
                          >
                            <option value="">Selecione o Curso...</option>
                            {Object.keys(CURSOS_MEDIO).map(c => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                          </select>
                          {secMatriculaForm.course === 'Outro' && (
                            <div className="mt-2 space-y-1">
                              <label className="text-[10px] font-black text-amber-800 uppercase ml-1">Nome do Novo Curso</label>
                              <input
                                type="text"
                                required
                                value={secMatriculaCustomCourse}
                                onChange={e => setSecMatriculaCustomCourse(e.target.value)}
                                className="w-full p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500 outline-none"
                                placeholder="Digite o nome do novo curso..."
                              />
                            </div>
                          )}
                        </>
                      ) : (
                        <input 
                          type="text" 
                          disabled
                          className="w-full p-3.5 bg-gray-200 border rounded-xl font-bold text-xs outline-none cursor-not-allowed text-gray-400"
                          value="Ensino Geral"
                        />
                      )}
                    </div>

                    {/* Encarregado de Educação Opção 1 */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Encarregado de Educação</label>
                      <input 
                        type="text" 
                        required={!secMatriculaForm.noGuardian}
                        disabled={secMatriculaForm.noGuardian}
                        className={`w-full p-3 border rounded-xl font-bold text-xs outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
                          secMatriculaForm.noGuardian ? 'bg-gray-200 cursor-not-allowed text-gray-400' : 'bg-gray-50 focus:bg-white'
                        }`}
                        value={secMatriculaForm.guardianType}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, guardianType: e.target.value })}
                        placeholder="Nome do Encarregado"
                      />
                    </div>

                    {/* Parentesco Opção 1 */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Grau de Parentesco</label>
                      <select 
                        disabled={secMatriculaForm.noGuardian}
                        className={`w-full p-3 border rounded-xl font-bold text-xs outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
                          secMatriculaForm.noGuardian ? 'bg-gray-200 cursor-not-allowed text-gray-400' : 'bg-gray-50 focus:bg-white'
                        }`}
                        value={secMatriculaForm.guardianRelationship}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, guardianRelationship: e.target.value })}
                      >
                        <option value="">Selecione...</option>
                        <option value="Pai">Pai</option>
                        <option value="Mãe">Mãe</option>
                        <option value="Tio/Tia">Tio/Tia</option>
                        <option value="Avô/Avó">Avô/Avó</option>
                        <option value="Irmão/Irmã">Irmão/Irmã</option>
                        <option value="Outro">Outro</option>
                      </select>
                    </div>

                    {/* Sem Encarregado Opção 1 checkbox */}
                    <div className="flex items-center gap-2 pt-6 pl-2">
                      <input 
                        type="checkbox"
                        id="noGuardian"
                        checked={secMatriculaForm.noGuardian}
                        onChange={e => {
                          const val = e.target.checked;
                          setSecMatriculaForm({ 
                            ...secMatriculaForm, 
                            noGuardian: val, 
                            guardianType: val ? 'Sem Encarregado' : '', 
                            guardianRelationship: val ? 'Nenhum' : '' 
                          });
                        }}
                        className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 cursor-pointer"
                      />
                      <label htmlFor="noGuardian" className="text-[10px] font-black text-slate-500 uppercase tracking-wider cursor-pointer select-none">
                        Sem Encarregado de Educação
                      </label>
                    </div>

                    {/* Encarregado de Educação Opção 2 */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Encarregado Opção 2</label>
                      <input 
                        type="text" 
                        disabled={secMatriculaForm.noGuardianSecondary}
                        className={`w-full p-3 border rounded-xl font-bold text-xs outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
                          secMatriculaForm.noGuardianSecondary ? 'bg-gray-200 cursor-not-allowed text-gray-400' : 'bg-gray-50 focus:bg-white'
                        }`}
                        value={secMatriculaForm.guardianTypeSecondary}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, guardianTypeSecondary: e.target.value })}
                        placeholder="Encarregado Alternativo"
                      />
                    </div>

                    {/* Parentesco Opção 2 */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Grau de Parentesco Opção 2</label>
                      <select 
                        disabled={secMatriculaForm.noGuardianSecondary}
                        className={`w-full p-3 border rounded-xl font-bold text-xs outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
                          secMatriculaForm.noGuardianSecondary ? 'bg-gray-200 cursor-not-allowed text-gray-400' : 'bg-gray-50 focus:bg-white'
                        }`}
                        value={secMatriculaForm.guardianRelationshipSecondary}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, guardianRelationshipSecondary: e.target.value })}
                      >
                        <option value="">Selecione...</option>
                        <option value="Pai">Pai</option>
                        <option value="Mãe">Mãe</option>
                        <option value="Tio/Tia">Tio/Tia</option>
                        <option value="Avô/Avó">Avô/Avó</option>
                        <option value="Irmão/Irmã">Irmão/Irmã</option>
                        <option value="Outro">Outro</option>
                      </select>
                    </div>

                    {/* Sem Encarregado Opção 2 checkbox */}
                    <div className="flex items-center gap-2 pt-6 pl-2">
                      <input 
                        type="checkbox"
                        id="noGuardianSecondary"
                        checked={secMatriculaForm.noGuardianSecondary}
                        onChange={e => {
                          const val = e.target.checked;
                          setSecMatriculaForm({ 
                            ...secMatriculaForm, 
                            noGuardianSecondary: val, 
                            guardianTypeSecondary: val ? 'Sem Encarregado' : '', 
                            guardianRelationshipSecondary: val ? 'Nenhum' : '' 
                          });
                        }}
                        className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 cursor-pointer"
                      />
                      <label htmlFor="noGuardianSecondary" className="text-[10px] font-black text-slate-500 uppercase tracking-wider cursor-pointer select-none">
                        Sem Encarregado Opção 2
                      </label>
                    </div>

                    {/* Telemóvel do Encarregado */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Telemóvel do Encarregado (Início de Sessão)</label>
                      <input 
                        type="text" 
                        required
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                        value={secMatriculaForm.parentPhone}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, parentPhone: e.target.value })}
                        placeholder="Ex: 923456789"
                      />
                    </div>

                    {/* Nº de telefone do aluno */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Nº de Telefone do Aluno</label>
                      <input 
                        type="text" 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                        value={secMatriculaForm.studentPhone}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, studentPhone: e.target.value })}
                        placeholder="Ex: 912345678"
                      />
                    </div>

                    {/* NIF (opcional) */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">NIF (Opcional)</label>
                      <input 
                        type="text" 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                        value={secMatriculaForm.nif}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, nif: e.target.value })}
                        placeholder="Número de Identificação Fiscal"
                      />
                    </div>

                    {/* Número de processo do aluno */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Número de Processo do Aluno</label>
                      <input 
                        type="text" 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                        value={secMatriculaForm.processNumber}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, processNumber: e.target.value })}
                        placeholder="Ex: Proc 15204"
                      />
                    </div>

                    {/* Escola de Origem */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Escola de Origem</label>
                      <input 
                        type="text" 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                        value={secMatriculaForm.originSchool}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, originSchool: e.target.value })}
                        placeholder="Instituição anterior"
                      />
                    </div>

                    {/* Ano de Entrada na instituição */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Ano de Entrada na Instituição</label>
                      <input 
                        type="text" 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                        value={secMatriculaForm.entryYear}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, entryYear: e.target.value })}
                        placeholder="2026"
                      />
                    </div>

                    {/* Ano Letivo */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Ano Letivo Corrente</label>
                      <input 
                        type="text" 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                        value={secMatriculaForm.academicYear}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, academicYear: e.target.value })}
                        placeholder="2026"
                      />
                    </div>

                    {/* Observações sobre o aluno */}
                    <div className="md:col-span-3 space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Observações sobre o Aluno</label>
                      <textarea 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all h-24 resize-none"
                        value={secMatriculaForm.observations}
                        onChange={e => setSecMatriculaForm({ ...secMatriculaForm, observations: e.target.value })}
                        placeholder="Conduta, observações médicas, restrições ou notas importantes sobre o estudante."
                      />
                    </div>
                  </div>
                </div>

                {/* BOTÃO SUBMIT */}
                <button 
                  type="submit" 
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase py-4 rounded-xl shadow-md transition-all hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                >
                  🚀 Cadastrar Aluno & Gerar Credenciais de Acesso
                </button>
              </form>
            )}

            {/* 2. ATENDIMENTO: CONFIRMAÇÃO */}
            {secMenuKey === 'atendimento-confirmacao' && (
              <div className="space-y-6 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                <div className="border-b pb-2 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div>
                    <h3 className="font-black text-sm uppercase text-gray-800">Confirmação de Matrículas</h3>
                    <p className="text-[10px] text-gray-400 font-medium">Confirme a frequência regularizada para o novo ano letivo.</p>
                  </div>
                  <input
                    type="text"
                    className="p-2 bg-gray-50 border rounded-lg text-xs font-bold outline-none w-48"
                    placeholder="🔍 Pesquisar aluno..."
                    value={confirmSearch}
                    onChange={e => setConfirmSearch(e.target.value)}
                  />
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="text-[9px] font-black uppercase text-gray-400 border-b">
                      <tr>
                        <th className="p-3">Aluno / Código</th>
                        <th className="p-3">Classe e Curso</th>
                        <th className="p-3 text-center">Status</th>
                        <th className="p-3 text-right">Ação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-xs">
                      {students
                        .filter(s => s.name.toLowerCase().includes(confirmSearch.toLowerCase()) || s.cardId.toLowerCase().includes(confirmSearch.toLowerCase()))
                        .map(s => {
                          const isConfirmed = confirmedStudentIds.includes(s.id);
                          return (
                            <tr key={s.id} className="hover:bg-gray-50/50">
                              <td className="p-3">
                                <div className="font-black text-gray-900">{s.name}</div>
                                <div className="text-[9px] text-gray-400 font-mono">Código: {s.cardId}</div>
                              </td>
                              <td className="p-3">
                                <div className="font-bold text-gray-700">{s.grade}</div>
                                <div className="text-[9px] text-indigo-600 font-bold uppercase">{s.course || 'Ensino Geral'}</div>
                              </td>
                              <td className="p-3 text-center">
                                <span className={`text-[9px] font-black px-2.5 py-1 rounded-full uppercase ${
                                  isConfirmed ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                                }`}>
                                  {isConfirmed ? 'Confirmado' : 'Pendente'}
                                </span>
                              </td>
                              <td className="p-3 text-right">
                                <div className="flex justify-end gap-1.5">
                                  <button 
                                    onClick={() => openConfirmationModal(s)}
                                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[9px] font-black uppercase shadow-xs transition-all cursor-pointer"
                                  >
                                    {isConfirmed ? 'Editar Confirmação' : 'Confirmar Aluno'}
                                  </button>
                                  {isConfirmed && (
                                    <button 
                                      onClick={() => {
                                        const sId = user?.schoolId || 'demo';
                                        const nextConfirmed = confirmedStudentIds.filter(id => id !== s.id);
                                        setConfirmedStudentIds(nextConfirmed);
                                        localStorage.setItem(`tf_confirmed_students_${sId}`, JSON.stringify(nextConfirmed));
                                        localStorage.setItem('tf_confirmed_students', JSON.stringify(nextConfirmed));
                                      }}
                                      className="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-[9px] font-bold uppercase transition-all cursor-pointer"
                                    >
                                      Desconfirmar
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 3. ATENDIMENTO: SCANNER DE DOCUMENTOS HD */}
            {secMenuKey === 'atendimento-scanner' && (
              <div className="space-y-6">
                <DocumentCameraScanner
                  schoolId={user?.schoolId || 'demo'}
                  currentUser={{
                    id: user?.id || 'sec-admin',
                    name: user?.name || 'Secretaria',
                    role: user?.role || UserRole.ADMIN,
                  }}
                  studentsList={students.map(s => ({
                    id: s.id,
                    name: s.name,
                    grade: s.grade
                  }))}
                  initialCategory="bi_identidade"
                  onDocumentSaved={(doc) => {
                    setScannedDocFeedback(`Documento "${doc.title}" gravado e adicionado à fila de sincronização com sucesso!`);
                    setTimeout(() => setScannedDocFeedback(''), 5000);
                  }}
                />
              </div>
            )}

            {/* 4. ATENDIMENTO: TRATAR DOCUMENTO */}
            {secMenuKey === 'atendimento-tratar_doc' && (
              <div className="space-y-6">
                <form onSubmit={handleSecretariatDocRequest} className="space-y-4 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                  <div className="border-b pb-2 flex justify-between items-center">
                    <h3 className="font-black text-sm uppercase text-gray-800">Tratar e Emitir Documentos</h3>
                    <span className="text-[10px] text-gray-400 font-bold">Com função de alterar preço</span>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Aluno Alvo</label>
                      <select 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none"
                        value={secDocForm.studentId}
                        onChange={e => setSecDocForm({ ...secDocForm, studentId: e.target.value })}
                      >
                        <option value="">Selecione...</option>
                        {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.grade})</option>)}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Tipo de Documento</label>
                      <select 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none"
                        value={secDocForm.docType}
                        onChange={e => setSecDocForm({ ...secDocForm, docType: e.target.value })}
                      >
                        <option value="Declaração de Estudo">Declaração de Estudo</option>
                        <option value="Declaração com Notas">Declaração com Notas</option>
                        <option value="Certificado de Habilitações">Certificado de Habilitações</option>
                        <option value="Boletim de Notas">Boletim de Notas</option>
                        <option value="Histórico de Mensalidades">Histórico de Frequência</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Emolumento (Kz) - EDITÁVEL</label>
                      <input 
                        type="number" 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none font-mono text-green-600"
                        value={secDocForm.cost}
                        onChange={e => setSecDocForm({ ...secDocForm, cost: Math.max(0, Number(e.target.value)) })}
                      />
                    </div>
                  </div>

                  <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase py-3 rounded-xl shadow-md transition-all">Registar Pedido & Emitir Documento</button>
                </form>

                {/* Histórico Recente de Documentos */}
                <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                  <h4 className="font-black text-xs uppercase text-gray-400 mb-3 border-b pb-1">Pedidos e Emissões Realizadas</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="text-[9px] font-black uppercase text-gray-400 border-b">
                        <tr>
                          <th className="p-2">Aluno</th>
                          <th className="p-2">Documento</th>
                          <th className="p-2 text-right">Valor Pago</th>
                          <th className="p-2 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {docRequests.map(r => (
                          <tr key={r.id} className="hover:bg-gray-50/50 border-b border-gray-50">
                            <td className="p-2 font-bold text-gray-900">{r.studentName}</td>
                            <td className="p-2 text-gray-600">{r.docType}</td>
                            <td className="p-2 text-right font-bold text-green-600 font-mono">{r.cost.toLocaleString()} Kz</td>
                            <td className="p-2 text-center">
                              <span className="text-[8px] font-black bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded uppercase">Emitido</span>
                            </td>
                          </tr>
                        ))}
                        {docRequests.length === 0 && (
                          <tr><td colSpan={4} className="p-4 text-center italic text-gray-400 text-xs">Nenhum documento solicitado ainda.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 4. ATENDIMENTO: JUSTIFICAR FALTA */}
            {secMenuKey === 'atendimento-justificar_falta' && (
              <div className="space-y-6">
                <form onSubmit={handleSecretariatJustifyFalta} className="space-y-4 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                  <h3 className="font-black text-sm uppercase text-gray-800 border-b pb-2">Justificar Faltas de Aluno</h3>
                  
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Aluno Beneficiário</label>
                      <select 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none"
                        value={secJustifyForm.studentId}
                        onChange={e => setSecJustifyForm({ ...secJustifyForm, studentId: e.target.value })}
                      >
                        <option value="">Selecione...</option>
                        {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.grade})</option>)}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Data da Falta</label>
                      <input 
                        type="date" 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none"
                        value={secJustifyForm.date}
                        onChange={e => setSecJustifyForm({ ...secJustifyForm, date: e.target.value })}
                      />
                    </div>

                    <div className="sm:col-span-2 space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Motivo / Justificação Técnica</label>
                      <textarea 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none h-20 resize-none"
                        value={secJustifyForm.reason}
                        onChange={e => setSecJustifyForm({ ...secJustifyForm, reason: e.target.value })}
                        placeholder="Ex: Apresentou atestado médico oficial de repouso por gripe."
                      />
                    </div>
                  </div>

                  <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase py-3 rounded-xl shadow-md transition-all">Gravar Justificativo de Falta</button>
                </form>

                {/* Lista de Faltas Justificadas */}
                <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                  <h4 className="font-black text-xs uppercase text-gray-400 mb-3 border-b pb-1">Histórico de Faltas Justificadas</h4>
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                    {absenceJustifications.map(j => (
                      <div key={j.id} className="p-3 bg-gray-50 rounded-lg border text-xs">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-black text-gray-900">{j.studentName}</span>
                          <span className="font-mono text-[9px] font-bold text-indigo-600">{j.date}</span>
                        </div>
                        <p className="text-gray-600 leading-relaxed font-medium">{j.reason}</p>
                        <p className="text-[8px] text-gray-400 font-bold uppercase mt-1">Aprovado por: {j.approvedBy}</p>
                      </div>
                    ))}
                    {absenceJustifications.length === 0 && (
                      <p className="text-center italic text-gray-400 text-xs p-4">Nenhuma falta justificada até ao momento.</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 5. CONTROLO: RELATÓRIO FINANCEIRO */}
            {secMenuKey === 'controlo-financeiro' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                  <div className="flex gap-2 bg-gray-100 p-1 rounded-xl w-fit">
                    {[
                      { id: 'propina', label: 'Relatório de Propina' },
                      { id: 'anual', label: 'Relatório Anual' },
                      { id: 'geral', label: 'Relatório Geral' }
                    ].map(sub => (
                      <button
                        key={sub.id}
                        onClick={() => setFinanceSubTab(sub.id as any)}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wide transition-all ${
                          financeSubTab === sub.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'
                        }`}
                      >
                        {sub.label}
                      </button>
                    ))}
                  </div>

                  {/* Botões de Exportação para Excel e PDF */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        if (financeSubTab === 'propina') {
                          const rows = payments.filter(p => p.type === 'Propina').map(p => [
                            p.studentName?.split('(')[0].trim() || '',
                            p.studentName?.includes('(') ? p.studentName.slice(p.studentName.indexOf('(')) : 'Propina Mensal',
                            p.amount,
                            p.date,
                            'Liquidado'
                          ]);
                          exportReportToCSV('Propinas_Arrecadadas', ['Aluno', 'Mês/Descrição', 'Montante (Kz)', 'Data', 'Status'], rows);
                        } else if (financeSubTab === 'anual') {
                          const rows = ['Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro'].map(m => {
                            const paidThisMonth = payments
                              .filter(p => p.type === 'Propina' && p.studentName?.includes(m))
                              .reduce((sum, p) => sum + p.amount, 0);
                            return [m, students.length * feesConfig.propina_primario, paidThisMonth];
                          });
                          exportReportToCSV('Previsao_e_Realizacao_Anual', ['Mês Lectivo', 'Estimado (Kz)', 'Realizado (Kz)'], rows);
                        } else {
                          const rows = [
                            ['Propinas', payments.filter(p => p.type === 'Propina').reduce((sum, p) => sum + p.amount, 0)],
                            ['Material de Provas', payments.filter(p => p.type === 'Folha de Prova').reduce((sum, p) => sum + p.amount, 0)],
                            ['Emolumentos/Documentos', payments.filter(p => p.type === 'Boletim').reduce((sum, p) => sum + p.amount, 0)],
                            ['Matrículas e Outros', payments.filter(p => p.type === 'Configuração').reduce((sum, p) => sum + p.amount, 0)]
                          ];
                          exportReportToCSV('Relatorio_Geral_Consolidado', ['Categoria', 'Valor Arrecadado (Kz)'], rows);
                        }
                      }}
                      className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[10px] font-black uppercase shadow-sm transition-all flex items-center gap-1 cursor-pointer"
                    >
                      📊 Excel (CSV)
                    </button>
                    <button
                      onClick={() => {
                        if (financeSubTab === 'propina') {
                          const rows = payments.filter(p => p.type === 'Propina').map(p => [
                            p.studentName?.split('(')[0].trim() || '',
                            p.studentName?.includes('(') ? p.studentName.slice(p.studentName.indexOf('(')) : 'Propina Mensal',
                            `${p.amount.toLocaleString()} Kz`,
                            p.date,
                            'Liquidado'
                          ]);
                          exportReportToPDF('Demonstração de Propinas Arrecadadas', ['Aluno', 'Mês/Descrição', 'Montante', 'Data', 'Status'], rows);
                        } else if (financeSubTab === 'anual') {
                          const rows = ['Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro'].map(m => {
                            const paidThisMonth = payments
                              .filter(p => p.type === 'Propina' && p.studentName?.includes(m))
                              .reduce((sum, p) => sum + p.amount, 0);
                            return [m, `${(students.length * feesConfig.propina_primario).toLocaleString()} Kz`, `${paidThisMonth.toLocaleString()} Kz`];
                          });
                          exportReportToPDF('Previsão e Realização Anual de Propinas', ['Mês Lectivo', 'Estimado', 'Realizado Actual'], rows);
                        } else {
                          const rows = [
                            ['Propinas Mensais', `${payments.filter(p => p.type === 'Propina').reduce((sum, p) => sum + p.amount, 0).toLocaleString()} Kz`],
                            ['Material de Provas', `${payments.filter(p => p.type === 'Folha de Prova').reduce((sum, p) => sum + p.amount, 0).toLocaleString()} Kz`],
                            ['Emolumentos/Documentos', `${payments.filter(p => p.type === 'Boletim').reduce((sum, p) => sum + p.amount, 0).toLocaleString()} Kz`],
                            ['Matrículas e Outros', `${payments.filter(p => p.type === 'Configuração').reduce((sum, p) => sum + p.amount, 0).toLocaleString()} Kz`]
                          ];
                          exportReportToPDF('Relatório Financeiro Geral Consolidado', ['Categoria de Receita', 'Valor Total Arrecadado'], rows);
                        }
                      }}
                      className="px-3 py-2 bg-slate-900 hover:bg-black text-white rounded-xl text-[10px] font-black uppercase shadow-sm transition-all flex items-center gap-1 cursor-pointer"
                    >
                      📄 PDF / Imprimir
                    </button>
                  </div>
                </div>

                {/* Sub-tab: Relatório de Propina */}
                {financeSubTab === 'propina' && (
                  <div className="space-y-4 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                    <div className="flex justify-between items-center border-b pb-2">
                      <h4 className="font-black text-sm text-gray-800 uppercase">Demonstração de Propinas Arrecadadas</h4>
                      <span className="text-xs font-black text-green-600 font-mono">
                        Total: {payments.filter(p => p.type === 'Propina').reduce((sum, p) => sum + p.amount, 0).toLocaleString()} Kz
                      </span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="text-[9px] font-black uppercase text-gray-400 border-b">
                          <tr>
                            <th className="p-2">Aluno / Beneficiário</th>
                            <th className="p-2">Mês / Descrição</th>
                            <th className="p-2 text-right">Montante</th>
                            <th className="p-2 text-center">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {payments.filter(p => p.type === 'Propina').map(p => (
                            <tr key={p.id} className="hover:bg-gray-50/50 border-b border-gray-50">
                              <td className="p-2 font-bold text-gray-900">{p.studentName?.split('(')[0].trim()}</td>
                              <td className="p-2 font-medium text-gray-600">{p.studentName?.includes('(') ? p.studentName.slice(p.studentName.indexOf('(')) : 'Propina Mensal'}</td>
                              <td className="p-2 text-right font-black font-mono text-green-600">{p.amount.toLocaleString()} Kz</td>
                              <td className="p-2 text-center"><span className="text-[8px] font-black bg-green-100 text-green-700 px-2 py-0.5 rounded uppercase">Liquidado</span></td>
                            </tr>
                          ))}
                          {payments.filter(p => p.type === 'Propina').length === 0 && (
                            <tr><td colSpan={4} className="p-6 text-center italic text-gray-400">Sem pagamentos de propinas registados.</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Sub-tab: Relatório Anual */}
                {financeSubTab === 'anual' && (
                  <div className="space-y-4 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                    <h4 className="font-black text-sm text-gray-800 uppercase border-b pb-2">Previsão e Realização Anual ({new Date().getFullYear()})</h4>
                    <p className="text-xs text-gray-500 font-medium leading-relaxed">
                      Abaixo está listada a estimativa mensal de arrecadação baseada na quantidade actual de alunos ({students.length}) e na adimplência máxima de 100%.
                    </p>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100 text-xs">
                        <p className="font-black text-indigo-600 uppercase text-[9px] mb-1">Facturação Estimada Mensal</p>
                        <p className="text-xl font-black text-indigo-900 font-mono">
                          {(students.length * feesConfig.propina_primario).toLocaleString()} Kz
                        </p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase mt-2">Média de Ref: Primário (15.000 Kz/mês)</p>
                      </div>
                      <div className="bg-green-50 p-4 rounded-xl border border-green-100 text-xs">
                        <p className="font-black text-green-600 uppercase text-[9px] mb-1">Facturação Anual Projectada</p>
                        <p className="text-xl font-black text-green-900 font-mono">
                          {(students.length * feesConfig.propina_primario * 10).toLocaleString()} Kz
                        </p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase mt-2">Período de Ref: 10 Meses Lectivos</p>
                      </div>
                    </div>

                    <div className="overflow-x-auto max-h-[220px] overflow-y-auto pr-1">
                      <table className="w-full text-left text-xs">
                        <thead className="text-[9px] font-black uppercase text-gray-400 border-b">
                          <tr>
                            <th className="p-2">Mês Lectivo</th>
                            <th className="p-2 text-right">Estimado (Kz)</th>
                            <th className="p-2 text-right">Realizado Actual (Kz)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {['Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro'].map(m => {
                            const paidThisMonth = payments
                              .filter(p => p.type === 'Propina' && p.studentName?.includes(m))
                              .reduce((sum, p) => sum + p.amount, 0);
                            return (
                              <tr key={m} className="hover:bg-gray-50/50">
                                <td className="p-2 font-bold text-gray-700">{m}</td>
                                <td className="p-2 text-right font-mono text-gray-400">{(students.length * feesConfig.propina_primario).toLocaleString()} Kz</td>
                                <td className="p-2 text-right font-mono font-black text-green-600">{paidThisMonth.toLocaleString()} Kz</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Sub-tab: Relatório Geral */}
                {financeSubTab === 'geral' && (
                  <div className="space-y-6 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                    <h4 className="font-black text-sm text-gray-800 uppercase border-b pb-1">Relatório Geral Consolidado</h4>
                    
                    <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-gray-50 p-4 rounded-xl border">
                        <p className="text-[8px] font-black text-gray-400 uppercase">Propinas</p>
                        <p className="text-sm font-black font-mono text-gray-900">
                          {payments.filter(p => p.type === 'Propina').reduce((sum, p) => sum + p.amount, 0).toLocaleString()} Kz
                        </p>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-xl border">
                        <p className="text-[8px] font-black text-gray-400 uppercase">Material de Provas</p>
                        <p className="text-sm font-black font-mono text-gray-900">
                          {payments.filter(p => p.type === 'Folha de Prova').reduce((sum, p) => sum + p.amount, 0).toLocaleString()} Kz
                        </p>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-xl border">
                        <p className="text-[8px] font-black text-gray-400 uppercase">Emolumentos/Docs</p>
                        <p className="text-sm font-black font-mono text-gray-900">
                          {payments.filter(p => p.type === 'Boletim').reduce((sum, p) => sum + p.amount, 0).toLocaleString()} Kz
                        </p>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-xl border">
                        <p className="text-[8px] font-black text-gray-400 uppercase">Matrículas / Outros</p>
                        <p className="text-sm font-black font-mono text-gray-900">
                          {payments.filter(p => p.type === 'Configuração').reduce((sum, p) => sum + p.amount, 0).toLocaleString()} Kz
                        </p>
                      </div>
                    </div>

                    <div className="border-t pt-4 space-y-3">
                      <p className="text-xs font-black text-gray-800 uppercase">Análise de Receitas (%)</p>
                      {(() => {
                        const total = payments.reduce((sum, p) => sum + p.amount, 0) || 1;
                        const propinaP = Math.round((payments.filter(p => p.type === 'Propina').reduce((sum, p) => sum + p.amount, 0) / total) * 100);
                        const provaP = Math.round((payments.filter(p => p.type === 'Folha de Prova').reduce((sum, p) => sum + p.amount, 0) / total) * 100);
                        const docP = Math.round((payments.filter(p => p.type === 'Boletim').reduce((sum, p) => sum + p.amount, 0) / total) * 100);
                        const otherP = Math.round((payments.filter(p => p.type === 'Configuração').reduce((sum, p) => sum + p.amount, 0) / total) * 100);

                        return (
                          <div className="space-y-2.5 text-xs">
                            <div className="space-y-1">
                              <div className="flex justify-between font-bold"><span>Mensalidades / Propinas</span><span>{propinaP}%</span></div>
                              <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden"><div className="bg-green-500 h-full" style={{ width: `${propinaP}%` }}></div></div>
                            </div>
                            <div className="space-y-1">
                              <div className="flex justify-between font-bold"><span>Folhas de Provas</span><span>{provaP}%</span></div>
                              <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden"><div className="bg-indigo-500 h-full" style={{ width: `${provaP}%` }}></div></div>
                            </div>
                            <div className="space-y-1">
                              <div className="flex justify-between font-bold"><span>Pedidos de Documentos</span><span>{docP}%</span></div>
                              <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden"><div className="bg-amber-500 h-full" style={{ width: `${docP}%` }}></div></div>
                            </div>
                            <div className="space-y-1">
                              <div className="flex justify-between font-bold"><span>Inscrições / Matrículas</span><span>{otherP}%</span></div>
                              <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden"><div className="bg-teal-500 h-full" style={{ width: `${otherP}%` }}></div></div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 6. CONTROLO: ESTUDANTES */}
            {secMenuKey === 'controlo-estudantes' && (
              <div className="space-y-6">
                <div className="flex flex-wrap gap-2 bg-gray-100 p-1 rounded-xl w-fit">
                  {[
                    { id: 'lista', label: 'Lista' },
                    { id: 'devedores', label: 'Devedores Antigos' },
                    { id: 'turmas', label: 'Inscritos em Turmas' },
                    { id: 'bolsistas', label: 'Bolsistas' },
                    { id: 'desconto', label: 'Com Desconto' }
                  ].map(sub => (
                    <button
                      key={sub.id}
                      onClick={() => {
                        setStudentsSubTab(sub.id as any);
                        setSelectedClassRoster('');
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wide transition-all ${
                        studentsSubTab === sub.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>

                {/* Sub-tab: Lista */}
                {studentsSubTab === 'lista' && (
                  <div className="space-y-4 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                    
                    {/* FILTROS E PESQUISA AVANÇADA POR CLASSE E CURSO */}
                    <div className="bg-slate-50 p-5 rounded-2xl space-y-4 border border-slate-100 shadow-xs">
                      <div className="flex flex-col md:flex-row justify-between md:items-center gap-3 border-b border-slate-200/60 pb-3">
                        <div>
                          <h4 className="font-black text-xs text-slate-900 uppercase tracking-wider flex items-center gap-2">
                            <span>🎓 Gestão de Estudantes por Classe & Curso</span>
                            <span className="bg-indigo-100 text-indigo-800 text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase">
                              {students.length} Registados
                            </span>
                          </h4>
                          <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">
                            Filtre os dados dos alunos e emita recibos em PDF e Códigos QR para anexar nos cartões de verificação de propinas
                          </p>
                        </div>

                        {/* MODO DE VISUALIZAÇÃO & IMPRESSÃO BATCH */}
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="bg-white p-1 border rounded-xl flex gap-1 shadow-xs">
                            <button
                              type="button"
                              onClick={() => setStudentViewMode('table')}
                              className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${
                                studentViewMode === 'table' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              📋 Tabela Detalhada
                            </button>
                            <button
                              type="button"
                              onClick={() => setStudentViewMode('cards')}
                              className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${
                                studentViewMode === 'cards' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              🪪 Cartões & QR Codes
                            </button>
                          </div>

                          {(() => {
                            const filteredList = students.filter(s => {
                              const query = studentListSearch.toLowerCase().trim();
                              const searchMatches = !query || s.name.toLowerCase().includes(query) || (s.processNumber && s.processNumber.toLowerCase().includes(query)) || (s.cardId && s.cardId.toLowerCase().includes(query)) || (s.biNumber && s.biNumber.toLowerCase().includes(query));
                              const gradeMatches = !selectedFilterGrade || s.grade === selectedFilterGrade;
                              const courseMatches = !selectedFilterCourse || (s.course && s.course.toLowerCase().includes(selectedFilterCourse.toLowerCase()));
                              return searchMatches && gradeMatches && courseMatches;
                            });
                            return (
                              <button
                                type="button"
                                onClick={() => printStudentCards(filteredList, `Cartões com QR Code - ${selectedFilterGrade || 'Todas as Classes'}`)}
                                className="px-3.5 py-2 bg-slate-900 hover:bg-black text-white text-[9px] font-black uppercase rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                              >
                                🖨️ Imprimir Batch Cartões QR ({filteredList.length})
                              </button>
                            );
                          })()}
                        </div>
                      </div>

                      {/* SELECTS DE FILTROS: CLASSE & CURSO & CAMPO PESQUISA */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="text-[9px] font-black uppercase text-slate-400 block ml-1 mb-1">Filtrar por Classe</label>
                          <select
                            className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold outline-none cursor-pointer focus:ring-2 focus:ring-indigo-500 transition-all"
                            value={selectedFilterGrade}
                            onChange={e => setSelectedFilterGrade(e.target.value)}
                          >
                            <option value="">Todas as Classes (Geral)</option>
                            {Array.from(new Set(students.map(s => s.grade))).sort().map(g => (
                              <option key={g} value={g}>{g}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="text-[9px] font-black uppercase text-slate-400 block ml-1 mb-1">Filtrar por Curso</label>
                          <select
                            className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold outline-none cursor-pointer focus:ring-2 focus:ring-indigo-500 transition-all"
                            value={selectedFilterCourse}
                            onChange={e => setSelectedFilterCourse(e.target.value)}
                          >
                            <option value="">Todos os Cursos / Especialidades</option>
                            {Array.from(new Set(students.map(s => s.course).filter(Boolean))).sort().map(c => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="text-[9px] font-black uppercase text-slate-400 block ml-1 mb-1">Pesquisa Rápida</label>
                          <input
                            type="text"
                            className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                            placeholder="Buscar por nome, BI ou código..."
                            value={studentListSearch}
                            onChange={e => setStudentListSearch(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>

                    {/* LISTA DE ESTUDANTES (VISUALIZAÇÃO EM TABELA) */}
                    {studentViewMode === 'table' && (
                      <div className="overflow-x-auto max-h-[440px] overflow-y-auto border border-slate-100 rounded-2xl">
                        <table className="w-full text-left text-xs">
                          <thead className="text-[9px] font-black uppercase text-slate-400 bg-slate-50 sticky top-0 border-b border-slate-200/80 z-10">
                            <tr>
                              <th className="p-3">Código QR</th>
                              <th className="p-3">Aluno / Registos</th>
                              <th className="p-3">Classe & Curso</th>
                              <th className="p-3">Encarregado</th>
                              <th className="p-3 text-center">Status Propina</th>
                              <th className="p-3 text-right">Acções & Recibo</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {students
                              .filter(s => {
                                const query = studentListSearch.toLowerCase().trim();
                                const searchMatches = !query || s.name.toLowerCase().includes(query) || (s.processNumber && s.processNumber.toLowerCase().includes(query)) || (s.cardId && s.cardId.toLowerCase().includes(query)) || (s.biNumber && s.biNumber.toLowerCase().includes(query));
                                const gradeMatches = !selectedFilterGrade || s.grade === selectedFilterGrade;
                                const courseMatches = !selectedFilterCourse || (s.course && s.course.toLowerCase().includes(selectedFilterCourse.toLowerCase()));
                                return searchMatches && gradeMatches && courseMatches;
                              })
                              .map(s => {
                                const benefit = studentBenefits[s.id] || { scholarship: 'Sem Bolsa', discount: 0, devedorAntigo: false };
                                const qrData = `STUDENT_ID:${s.cardId}|NAME:${s.name}|GRADE:${s.grade}|COURSE:${s.course || 'Geral'}`;
                                const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrData)}`;

                                return (
                                  <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                                    <td className="p-3">
                                      <div className="relative group w-12 h-12">
                                        <img src={qrUrl} alt="QR" className="w-12 h-12 border border-slate-200 rounded-lg p-0.5 bg-white shadow-xs group-hover:scale-110 transition-transform" />
                                      </div>
                                    </td>
                                    <td className="p-3 font-bold text-slate-900">
                                      <div className="font-black text-slate-900">{s.name}</div>
                                      <div className="flex flex-wrap gap-2 text-[8px] text-slate-400 font-mono mt-0.5">
                                        <span className="text-indigo-600 font-bold">Código: {s.cardId}</span>
                                        {s.processNumber && <span>• Proc: {s.processNumber}</span>}
                                        {s.biNumber && <span>• BI: {s.biNumber}</span>}
                                      </div>
                                    </td>
                                    <td className="p-3">
                                      <div className="font-bold text-slate-800">{s.grade}</div>
                                      <div className="text-[9px] text-indigo-600 font-bold uppercase">{s.course || 'Ensino Geral'}</div>
                                    </td>
                                    <td className="p-3">
                                      <div className="text-slate-800 font-medium">{s.guardianType || 'Encarregado'}</div>
                                      <div className="text-[9px] font-mono text-slate-400 font-bold">{s.parentPhone || 'Sem contacto'}</div>
                                    </td>
                                    <td className="p-3 text-center">
                                      <span className={`text-[8px] px-2.5 py-1 rounded-full font-black uppercase border ${
                                        benefit.devedorAntigo ? 'bg-red-50 text-red-600 border-red-200' : 'bg-green-50 text-green-700 border-green-200'
                                      }`}>
                                        {benefit.devedorAntigo ? 'Pendente 🔴' : 'Regularizado 🟢'}
                                      </span>
                                    </td>
                                    <td className="p-3 text-right space-x-1">
                                      <button
                                        type="button"
                                        title="Visualizar e Descarregar Ficha de Inscrição e Credenciais do Pai e Aluno em PDF"
                                        onClick={() => {
                                          setNewCredentials({
                                            studentName: s.name,
                                            studentCode: s.cardId,
                                            studentPass: s.password || '123456',
                                            parentPhone: s.parentPhone || '(Sem Encarregado)',
                                            parentPass: s.parentPassword || '123456',
                                            level: s.level,
                                            grade: s.grade,
                                            course: s.course,
                                            biNumber: s.biNumber || 'Regularizado',
                                            receiptNumber: `REC-2026-${s.cardId}`,
                                            amountPaid: 5000,
                                            paymentDate: new Date().toLocaleDateString('pt-AO')
                                          });
                                        }}
                                        className="text-[9px] bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1.5 rounded-lg font-black uppercase transition-all shadow-xs cursor-pointer inline-flex items-center gap-1"
                                      >
                                        📋 Ficha & Credenciais
                                      </button>
                                      <button
                                        type="button"
                                        title="Descarregar Código QR em Imagem PNG"
                                        onClick={() => downloadStudentQRCode(s)}
                                        className="text-[9px] bg-slate-100 hover:bg-slate-200 text-slate-800 px-2.5 py-1.5 rounded-lg font-black uppercase transition-all shadow-xs cursor-pointer inline-flex items-center gap-1"
                                      >
                                        📥 Baixar QR
                                      </button>
                                      <button
                                        type="button"
                                        title="Visualizar e Descarregar Recibo Oficial de Matrícula & Frequência Escolar"
                                        onClick={() => handleOpenReceiptModal({
                                          receiptNumber: `REC-2026-${s.cardId}`,
                                          studentName: s.name,
                                          studentCode: s.cardId,
                                          level: s.level,
                                          grade: s.grade,
                                          course: s.course,
                                          parentPhone: s.parentPhone,
                                          biNumber: s.biNumber,
                                          amount: 5000,
                                          paymentType: 'Comprovativo de Inscrição & Matrícula Escolar',
                                          date: new Date().toLocaleDateString('pt-AO'),
                                          schoolName: user?.schoolName || 'Instituição de Ensino — Teu Futuro'
                                        })}
                                        className="text-[9px] bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 rounded-lg font-black uppercase transition-all shadow-xs cursor-pointer inline-flex items-center gap-1"
                                      >
                                        📄 Ver Recibo
                                      </button>
                                    </td>
                                  </tr>
                                );
                              })}
                            {students.filter(s => {
                              const query = studentListSearch.toLowerCase().trim();
                              const searchMatches = !query || s.name.toLowerCase().includes(query) || (s.processNumber && s.processNumber.toLowerCase().includes(query)) || (s.cardId && s.cardId.toLowerCase().includes(query)) || (s.biNumber && s.biNumber.toLowerCase().includes(query));
                              const gradeMatches = !selectedFilterGrade || s.grade === selectedFilterGrade;
                              const courseMatches = !selectedFilterCourse || (s.course && s.course.toLowerCase().includes(selectedFilterCourse.toLowerCase()));
                              return searchMatches && gradeMatches && courseMatches;
                            }).length === 0 && (
                              <tr>
                                <td colSpan={6} className="p-8 text-center italic text-slate-400 text-xs">
                                  Nenhum estudante encontrado com os filtros selecionados.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* LISTA DE ESTUDANTES (VISUALIZAÇÃO EM CARTÕES QR CODES PARA CARTÕES DE ESTUDANTE) */}
                    {studentViewMode === 'cards' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[500px] overflow-y-auto p-1">
                        {students
                          .filter(s => {
                            const query = studentListSearch.toLowerCase().trim();
                            const searchMatches = !query || s.name.toLowerCase().includes(query) || (s.processNumber && s.processNumber.toLowerCase().includes(query)) || (s.cardId && s.cardId.toLowerCase().includes(query)) || (s.biNumber && s.biNumber.toLowerCase().includes(query));
                            const gradeMatches = !selectedFilterGrade || s.grade === selectedFilterGrade;
                            const courseMatches = !selectedFilterCourse || (s.course && s.course.toLowerCase().includes(selectedFilterCourse.toLowerCase()));
                            return searchMatches && gradeMatches && courseMatches;
                          })
                          .map(s => {
                            const qrData = `STUDENT_ID:${s.cardId}|NAME:${s.name}|GRADE:${s.grade}|COURSE:${s.course || 'Geral'}`;
                            const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrData)}`;

                            return (
                              <div key={s.id} className="bg-white border-2 border-slate-200 hover:border-indigo-400 rounded-2xl p-4 transition-all shadow-xs flex flex-col justify-between space-y-3 relative overflow-hidden group">
                                <div className="h-1.5 bg-gradient-to-r from-indigo-500 to-cyan-400 absolute top-0 left-0 right-0"></div>

                                <div className="flex justify-between items-start pt-1">
                                  <div className="space-y-1 pr-2">
                                    <span className="text-[8px] font-black uppercase text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">
                                      {s.grade}
                                    </span>
                                    <h5 className="font-black text-xs text-slate-900 leading-snug">{s.name}</h5>
                                    <p className="text-[9px] text-slate-400 font-bold uppercase">{s.course || 'Ensino Geral'}</p>
                                  </div>

                                  <div className="text-center bg-slate-50 p-1.5 border rounded-xl">
                                    <img src={qrUrl} alt="QR Code" className="w-16 h-16 rounded-md bg-white border shadow-xs" />
                                    <span className="text-[7px] font-black uppercase text-slate-400 block mt-1">Verificação</span>
                                  </div>
                                </div>

                                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[9px] space-y-1 font-mono">
                                  <div className="flex justify-between"><span className="text-slate-400 font-bold">Código Aluno:</span> <strong className="text-indigo-700">{s.cardId}</strong></div>
                                  <div className="flex justify-between"><span className="text-slate-400 font-bold">Contacto Enc.:</span> <strong className="text-slate-800">{s.parentPhone || 'Sem n.º'}</strong></div>
                                  {s.biNumber && <div className="flex justify-between"><span className="text-slate-400 font-bold">BI / NIF:</span> <strong className="text-slate-800">{s.biNumber}</strong></div>}
                                </div>

                                <div className="grid grid-cols-2 gap-1.5 pt-1">
                                  <button
                                    type="button"
                                    onClick={() => downloadStudentQRCode(s)}
                                    className="py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-[9px] font-black uppercase transition-all text-center cursor-pointer"
                                  >
                                    📥 Baixar QR
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleOpenReceiptModal({
                                      receiptNumber: `REC-2026-${s.cardId}`,
                                      studentName: s.name,
                                      studentCode: s.cardId,
                                      level: s.level,
                                      grade: s.grade,
                                      course: s.course,
                                      parentPhone: s.parentPhone,
                                      biNumber: s.biNumber,
                                      amount: 5000,
                                      paymentType: 'Comprovativo de Inscrição Escolar',
                                      date: new Date().toLocaleDateString('pt-AO'),
                                      schoolName: user?.schoolName || 'Instituição de Ensino — Teu Futuro'
                                    })}
                                    className="py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[9px] font-black uppercase transition-all shadow-xs text-center cursor-pointer"
                                  >
                                    📄 Ver Recibo
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                )}

                {/* Sub-tab: Devedores Antigos */}
                {studentsSubTab === 'devedores' && (
                  <div className="space-y-4 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                    <h4 className="font-black text-sm text-gray-800 uppercase border-b pb-2">Controlo de Devedores Antigos</h4>
                    <p className="text-xs text-red-500 font-bold leading-relaxed">
                      ⚠️ Alunos com dívidas pendentes de anos anteriores ou atrasos severos bloqueados de novas emissões documentais e operações.
                    </p>

                    <div className="space-y-2 max-h-[300px] overflow-y-auto">
                      {students.filter(s => studentBenefits[s.id]?.devedorAntigo).length === 0 ? (
                        <p className="p-6 text-center text-xs italic text-gray-400">Nenhum aluno classificado como Devedor Antigo.</p>
                      ) : (
                        students
                          .filter(s => studentBenefits[s.id]?.devedorAntigo)
                          .map(s => (
                            <div key={s.id} className="p-3 bg-red-50/50 border border-red-100 rounded-xl flex justify-between items-center text-xs">
                              <div>
                                <p className="font-black text-red-955">{s.name}</p>
                                <p className="text-[10px] text-gray-400 font-bold uppercase">{s.level} • {s.grade} • Contacto: {s.parentPhone || 'Sem contacto'}</p>
                              </div>
                              <button
                                onClick={() => {
                                  const sId = user?.schoolId || 'demo';
                                  const benefit = studentBenefits[s.id] || { scholarship: 'Sem Bolsa', discount: 0, devedorAntigo: false };
                                  const updated = {
                                    ...studentBenefits,
                                    [s.id]: { ...benefit, devedorAntigo: false }
                                  };
                                  setStudentBenefits(updated);
                                  saveToStorage(`tf_student_benefits_${sId}`, updated);
                                }}
                                className="px-2.5 py-1 bg-green-600 hover:bg-green-700 text-white text-[9px] font-black uppercase rounded shadow-sm"
                              >
                                Regularizar Dívida ✅
                              </button>
                            </div>
                          ))
                      )}
                    </div>
                  </div>
                )}

                {/* Sub-tab: Inscritos em Turmas */}
                {studentsSubTab === 'turmas' && (
                  <div className="space-y-4 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                    <h4 className="font-black text-sm text-gray-800 uppercase border-b pb-1">Distribuição de Alunos Inscritos em Turmas</h4>
                    
                    {selectedClassRoster ? (
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <h5 className="font-black text-xs text-indigo-600 uppercase">Alunos da Turma: {selectedClassRoster}</h5>
                          <button onClick={() => setSelectedClassRoster('')} className="text-xs font-bold text-gray-400 hover:text-gray-900">← Voltar</button>
                        </div>
                        <div className="border rounded-xl divide-y divide-gray-50 max-h-60 overflow-y-auto">
                          {students
                            .filter(s => `${s.grade}${s.course ? ` - ${s.course}` : ''}` === selectedClassRoster)
                            .map(s => (
                              <div key={s.id} className="p-3 hover:bg-gray-50 flex justify-between items-center text-xs">
                                <span className="font-bold text-gray-800">{s.name}</span>
                                <span className="font-mono text-[10px] text-gray-400">{s.cardId}</span>
                              </div>
                            ))}
                        </div>
                      </div>
                    ) : (
                      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {Array.from(new Set(students.map(s => `${s.grade}${s.course ? ` - ${s.course}` : ''}`))).map(classNameKey => {
                          const count = students.filter(s => `${s.grade}${s.course ? ` - ${s.course}` : ''}` === classNameKey).length;
                          return (
                            <button
                              key={classNameKey}
                              onClick={() => setSelectedClassRoster(classNameKey)}
                              className="p-4 bg-gray-50 hover:bg-gray-100 text-left rounded-xl border border-gray-100 transition-all flex flex-col justify-between"
                            >
                              <span className="text-xs font-black text-gray-800 truncate block w-full">{classNameKey}</span>
                              <span className="text-[10px] font-black text-indigo-600 mt-2 block">{count} Alunos Inscritos</span>
                            </button>
                          );
                        })}
                        {students.length === 0 && (
                          <p className="col-span-3 text-center italic text-gray-400 text-xs p-8">Sem turmas activas com alunos.</p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Sub-tab: Bolsistas */}
                {studentsSubTab === 'bolsistas' && (
                  <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
                    <h4 className="font-black text-sm text-gray-800 uppercase border-b pb-2">Controlo de Alunos Bolsistas</h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="text-[9px] font-black uppercase text-gray-400 border-b">
                          <tr>
                            <th className="p-2">Aluno</th>
                            <th className="p-2">Classe / Nível</th>
                            <th className="p-2">Bolsa Aplicada</th>
                          </tr>
                        </thead>
                        <tbody>
                          {students
                            .filter(s => studentBenefits[s.id]?.scholarship && studentBenefits[s.id]?.scholarship !== 'Sem Bolsa')
                            .map(s => (
                              <tr key={s.id} className="hover:bg-gray-50 border-b">
                                <td className="p-2 font-bold text-gray-900">{s.name}</td>
                                <td className="p-2 text-gray-600">{s.grade}</td>
                                <td className="p-2 font-black text-green-600 text-[10px] uppercase">{studentBenefits[s.id].scholarship}</td>
                              </tr>
                            ))}
                          {students.filter(s => studentBenefits[s.id]?.scholarship && studentBenefits[s.id]?.scholarship !== 'Sem Bolsa').length === 0 && (
                            <tr><td colSpan={3} className="p-6 text-center italic text-gray-400">Nenhum aluno bolsista cadastrado.</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Sub-tab: Com Desconto */}
                {studentsSubTab === 'desconto' && (
                  <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
                    <h4 className="font-black text-sm text-gray-800 uppercase border-b pb-2">Alunos com Reduções ou Descontos Comerciais</h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="text-[9px] font-black uppercase text-gray-400 border-b">
                          <tr>
                            <th className="p-2">Aluno</th>
                            <th className="p-2">Classe</th>
                            <th className="p-2">Desconto (%)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {students
                            .filter(s => studentBenefits[s.id]?.discount && studentBenefits[s.id]?.discount > 0)
                            .map(s => (
                              <tr key={s.id} className="hover:bg-gray-50 border-b">
                                <td className="p-2 font-bold text-gray-900">{s.name}</td>
                                <td className="p-2 text-gray-600">{s.grade}</td>
                                <td className="p-2 font-mono font-black text-indigo-600">{studentBenefits[s.id].discount}% de desconto</td>
                              </tr>
                            ))}
                          {students.filter(s => studentBenefits[s.id]?.discount && studentBenefits[s.id]?.discount > 0).length === 0 && (
                            <tr><td colSpan={3} className="p-6 text-center italic text-gray-400">Nenhum aluno com desconto comercial atribuído.</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 7. CONTROLO: ENCARREGADOS */}
            {secMenuKey === 'controlo-encarregados' && (
              <div className="space-y-6 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                <div className="border-b pb-2 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div>
                    <h3 className="font-black text-sm uppercase text-gray-800">Informações e Dados dos Encarregados</h3>
                    <p className="text-[10px] text-gray-400 font-bold uppercase">Consulte telefones e chaves de acesso dos pais</p>
                  </div>
                  <input
                    type="text"
                    className="p-2 bg-gray-50 border rounded-lg text-xs font-black outline-none w-48"
                    placeholder="🔍 Filtrar encarregado..."
                    value={parentSearch}
                    onChange={e => setParentSearch(e.target.value)}
                  />
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="text-[9px] font-black uppercase text-gray-400 border-b">
                      <tr>
                        <th className="p-2">Aluno Filho</th>
                        <th className="p-2">Pai e Mãe</th>
                        <th className="p-2">Telemóveis Encarregado</th>
                        <th className="p-2 text-right">Senha Portal Pais</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students
                        .filter(s => s.name.toLowerCase().includes(parentSearch.toLowerCase()) || (s.fatherName || '').toLowerCase().includes(parentSearch.toLowerCase()) || (s.motherName || '').toLowerCase().includes(parentSearch.toLowerCase()) || (s.parentPhone || '').includes(parentSearch))
                        .map(s => (
                          <tr key={s.id} className="hover:bg-gray-50 border-b border-gray-100">
                            <td className="p-2">
                              <div className="font-bold text-gray-955">{s.name}</div>
                              <div className="text-[9px] text-gray-400 font-mono">{s.grade}</div>
                            </td>
                            <td className="p-2 text-gray-600 leading-tight">
                              👨‍👦 {s.fatherName || 'Pai não registado'} <br />
                              👩‍👦 {s.motherName || 'Mãe não registada'}
                            </td>
                            <td className="p-2 font-mono font-bold text-indigo-600">{s.parentPhone || 'N/D'}</td>
                            <td className="p-2 text-right font-mono font-black text-red-600 bg-red-50/50 rounded-lg">{s.parentPassword || 'N/D'}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 8. CONTROLO: PROPINAS */}
            {secMenuKey === 'controlo-propinas' && (
              <div className="space-y-6">
                <div className="flex flex-wrap gap-2 bg-gray-100 p-1 rounded-xl w-fit">
                  {[
                    { id: 'pagar', label: 'Pagar Propina' },
                    { id: 'estatistica', label: 'Estatística' },
                    { id: 'relatorio', label: 'Relatório de Pagamento' },
                    { id: 'atraso', label: 'Propinas Em Atraso' },
                    { id: 'regulares', label: 'Propinas Regulares' }
                  ].map(sub => (
                    <button
                      key={sub.id}
                      onClick={() => setPropinasSubTab(sub.id as any)}
                      className={`px-2.5 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wide transition-all ${
                        propinasSubTab === sub.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>

                {/* Sub-tab: Pagar Propina */}
                {propinasSubTab === 'pagar' && (
                  <form onSubmit={handleSecretariatPayPropina} className="space-y-4 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                    <h4 className="font-black text-sm text-gray-800 uppercase border-b pb-2">Processar Pagamento Mensal de Propina</h4>
                    {schoolSettings && (schoolSettings.iban || schoolSettings.paymentMethods) && (
                      <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100/70 text-xs space-y-1">
                        <p className="font-black text-emerald-900 uppercase text-[9px] tracking-wider flex items-center gap-1">🏦 Canais de Cobrança Oficiais</p>
                        {schoolSettings.iban && (
                          <p className="text-emerald-800 font-bold">
                            IBAN: <span className="font-mono text-emerald-950 bg-emerald-100/60 px-1.5 py-0.5 rounded select-all">{schoolSettings.iban}</span>
                          </p>
                        )}
                        {schoolSettings.paymentMethods && (
                          <p className="text-gray-500 text-[10px]">
                            Métodos de Pagamento Permitidos: <span className="text-emerald-900 font-bold">{schoolSettings.paymentMethods}</span>
                          </p>
                        )}
                      </div>
                    )}
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Aluno Beneficiário</label>
                        <select 
                          className="w-full p-3.5 bg-gray-50 border rounded-xl font-bold text-xs outline-none"
                          value={secPayPropinaForm.studentId}
                          onChange={e => setSecPayPropinaForm({ ...secPayPropinaForm, studentId: e.target.value })}
                        >
                          <option value="">Selecione...</option>
                          {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.grade})</option>)}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Mês de Referência</label>
                        <select 
                          className="w-full p-3.5 bg-gray-50 border rounded-xl font-bold text-xs outline-none"
                          value={secPayPropinaForm.month}
                          onChange={e => setSecPayPropinaForm({ ...secPayPropinaForm, month: e.target.value })}
                        >
                          {['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'].map(m => (
                            <option key={m} value={m}>{m}</option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Método de Pagamento</label>
                        <select 
                          className="w-full p-3.5 bg-gray-50 border rounded-xl font-bold text-xs outline-none"
                          value={secPayPropinaForm.paymentMethod}
                          onChange={e => setSecPayPropinaForm({ ...secPayPropinaForm, paymentMethod: e.target.value })}
                        >
                          <option value="Dinheiro">Dinheiro 💵</option>
                          <option value="Multicaixa Express">Multicaixa Express 📱</option>
                          <option value="Transferência Bancária">Transferência Bancária 🏦</option>
                          <option value="Depósito Bancário">Depósito Bancário 🏦</option>
                          <option value="Outro">Outro 💳</option>
                        </select>
                      </div>
                    </div>

                    {/* Previsão de custo de propina dinâmica */}
                    {secPayPropinaForm.studentId && (() => {
                      const std = students.find(s => s.id === secPayPropinaForm.studentId);
                      if (!std) return null;
                      let originalCost = feesConfig.propina_primario;
                      if (std.level === 'Iniciação') originalCost = feesConfig.propina_iniciacao;
                      else if (std.level === 'Ensino Secundário') originalCost = feesConfig.propina_secundario;
                      else if (std.level === 'Médio') originalCost = feesConfig.propina_medio;

                      if (feesConfig.gradeFees && feesConfig.gradeFees[std.grade] !== undefined) {
                        originalCost = feesConfig.gradeFees[std.grade];
                      }
                      if (std.level === 'Médio' && std.course && feesConfig.courseFees && feesConfig.courseFees[std.course] !== undefined) {
                        originalCost = feesConfig.courseFees[std.course];
                      }

                      const benefit = studentBenefits[std.id] || { scholarship: 'Sem Bolsa', discount: 0 };
                      let scholarshipDeduction = 0;
                      if (benefit.scholarship === 'Bolsa Integral 100%') scholarshipDeduction = originalCost;
                      else if (benefit.scholarship === 'Bolsa Parcial 50%') scholarshipDeduction = originalCost * 0.5;

                      let discountDeduction = (originalCost - scholarshipDeduction) * ((benefit.discount || 0) / 100);
                      const finalCost = Math.max(0, originalCost - scholarshipDeduction - discountDeduction);

                      return (
                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-2 text-xs">
                          <p className="font-black text-gray-500 uppercase text-[9px]">Simulação de Recibo:</p>
                          <div className="flex justify-between font-medium">
                            <span>Preço Base Aluno ({std.grade}):</span>
                            <span className="font-bold font-mono">{originalCost.toLocaleString()} Kz</span>
                          </div>
                          {scholarshipDeduction > 0 && (
                            <div className="flex justify-between text-green-700 font-bold">
                              <span>Dedução de Bolsa ({benefit.scholarship}):</span>
                              <span className="font-mono">-{scholarshipDeduction.toLocaleString()} Kz</span>
                            </div>
                          )}
                          {benefit.discount > 0 && (
                            <div className="flex justify-between text-indigo-600 font-bold">
                              <span>Dedução de Desconto ({benefit.discount}%):</span>
                              <span className="font-mono">-{discountDeduction.toLocaleString()} Kz</span>
                            </div>
                          )}
                          <div className="flex justify-between text-sm font-black text-gray-900 border-t pt-2 mt-1">
                            <span>Total Líquido Cobrado:</span>
                            <span className="font-mono text-green-600">{finalCost.toLocaleString()} Kz</span>
                          </div>
                        </div>
                      );
                    })()}

                    <button className="w-full bg-green-600 hover:bg-green-700 text-white font-black text-xs uppercase py-3.5 rounded-xl shadow-md transition-all">Liquidar Mensalidade & Emitir Recibo</button>
                  </form>
                )}

                {/* Sub-tab: Estatística */}
                {propinasSubTab === 'estatistica' && (() => {
                  const sId = user?.schoolId || 'demo';
                  const frequencyData = JSON.parse(localStorage.getItem(`tf_student_frequency_${sId}`) || '{}');
                  
                  // Frequência regular count (all active in studentFrequency)
                  const regularCount = students.filter(s => frequencyData[s.id] !== 'inactive').length;
                  
                  // Pending payments count for the selected month
                  const pendingCount = students.filter(s => {
                    const hasPaid = payments.some(p => p.type === 'Propina' && p.studentName?.includes(s.name) && p.studentName?.includes(selectedPropinaMonth));
                    return !hasPaid;
                  }).length;

                  const chartData = [
                    { name: 'Frequência Regular', Alunos: regularCount, color: '#10b981' },
                    { name: 'Pagamentos Pendentes', Alunos: pendingCount, color: '#ef4444' }
                  ];

                  return (
                    <div className="space-y-6">
                      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
                        <div>
                          <h4 className="font-black text-sm text-gray-800 uppercase">Visão Geral de Portaria & Finanças</h4>
                          <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Comparativo de Alunos Ativos vs Inadimplência do mês de {selectedPropinaMonth}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-gray-500">Filtrar mês:</span>
                          <select 
                            className="p-1 bg-gray-50 border rounded-lg text-xs font-black outline-none"
                            value={selectedPropinaMonth}
                            onChange={e => setSelectedPropinaMonth(e.target.value)}
                          >
                            {['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'].map(m => (
                              <option key={m} value={m}>{m}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid md:grid-cols-5 gap-6">
                        {/* Numerical KPIs */}
                        <div className="md:col-span-2 space-y-4">
                          <div className="p-5 bg-emerald-50 rounded-2xl border border-emerald-100 flex justify-between items-center">
                            <div>
                              <p className="text-[10px] font-black text-emerald-600 uppercase mb-1">Frequência Regular</p>
                              <p className="text-2xl font-black text-emerald-900 font-mono">
                                {regularCount} <span className="text-xs text-emerald-600 font-bold">Alunos</span>
                              </p>
                              <p className="text-[9px] text-emerald-500 font-medium mt-1">Presentes e frequentes na portaria</p>
                            </div>
                            <span className="text-3xl">🛡️</span>
                          </div>

                          <div className="p-5 bg-rose-50 rounded-2xl border border-rose-100 flex justify-between items-center">
                            <div>
                              <p className="text-[10px] font-black text-rose-600 uppercase mb-1">Propina Pendente ({selectedPropinaMonth})</p>
                              <p className="text-2xl font-black text-rose-900 font-mono">
                                {pendingCount} <span className="text-xs text-rose-600 font-bold">Alunos</span>
                              </p>
                              <p className="text-[9px] text-rose-500 font-medium mt-1">Falta liquidar a propina deste mês</p>
                            </div>
                            <span className="text-3xl">⚠️</span>
                          </div>

                          <div className="p-5 bg-blue-50 rounded-2xl border border-blue-100 flex justify-between items-center">
                            <div>
                              <p className="text-[10px] font-black text-blue-600 uppercase mb-1">Faturamento Propina Total</p>
                              <p className="text-xl font-black text-blue-900 font-mono">
                                {payments.filter(p => p.type === 'Propina').reduce((sum, p) => sum + p.amount, 0).toLocaleString()} Kz
                              </p>
                              <p className="text-[9px] text-blue-500 font-medium mt-1">Arrecadado total registrado</p>
                            </div>
                            <span className="text-3xl">💰</span>
                          </div>
                        </div>

                        {/* Chart Area */}
                        <div className="md:col-span-3 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
                          <div className="mb-4">
                            <h5 className="font-black text-xs uppercase text-slate-400">Relação Portaria vs Propinas</h5>
                            <p className="text-[9px] text-slate-400">Rápido controle administrativo de assiduidade em relação ao cumprimento fiscal</p>
                          </div>
                          
                          <div className="h-[200px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                                <Tooltip 
                                  cursor={{ fill: '#f8fafc' }}
                                  contentStyle={{ background: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }}
                                />
                                <Bar dataKey="Alunos" radius={[10, 10, 0, 0]}>
                                  {chartData.map((entry, idx) => (
                                    <Cell key={`cell-${idx}`} fill={entry.color} />
                                  ))}
                                </Bar>
                              </BarChart>
                            </ResponsiveContainer>
                          </div>

                          <div className="flex gap-4 items-center justify-center pt-2 text-[10px] font-bold text-gray-500">
                            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-500 inline-block"></span> Frequência Regular</span>
                            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-rose-500 inline-block"></span> Pagamentos Pendentes</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Sub-tab: Relatório de Pagamento */}
                {propinasSubTab === 'relatorio' && (
                  <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
                    <h4 className="font-black text-sm text-gray-800 uppercase border-b pb-2">Histórico de Recibos de Propinas</h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="text-[9px] font-black uppercase text-gray-400 border-b">
                          <tr>
                            <th className="p-2">Data</th>
                            <th className="p-2">Aluno / Mês</th>
                            <th className="p-2 text-right">Valor Pago</th>
                            <th className="p-2 text-right">Acção</th>
                          </tr>
                        </thead>
                        <tbody>
                          {payments.filter(p => p.type === 'Propina').map(p => (
                            <tr key={p.id} className="hover:bg-gray-50 border-b">
                              <td className="p-2 font-mono text-[9px] text-gray-400">{new Date(p.date).toLocaleDateString()}</td>
                              <td className="p-2 font-bold text-gray-800">{p.studentName}</td>
                              <td className="p-2 text-right font-black font-mono text-green-600">{p.amount.toLocaleString()} Kz</td>
                              <td className="p-2 text-right">
                                <button 
                                  onClick={() => handleOpenReceiptModal({
                                    receiptNumber: p.id ? `REC-PROP-${p.id.slice(-6)}` : `REC-PROP-${Math.floor(100000 + Math.random() * 900000)}`,
                                    studentName: p.studentName || 'Estudante',
                                    studentCode: p.studentId || 'EST-2026',
                                    level: 'Ensino Regular',
                                    grade: 'Regularizado',
                                    amount: p.amount || 15000,
                                    paymentType: `Liquidação de Mensalidade / Propina (${new Date(p.date).toLocaleDateString('pt-AO')})`,
                                    date: new Date(p.date).toLocaleDateString('pt-AO'),
                                    schoolName: user?.schoolName || 'Instituição de Ensino — Teu Futuro'
                                  })}
                                  className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg font-black text-[9px] uppercase transition-all shadow-xs cursor-pointer inline-flex items-center gap-1"
                                >
                                  📄 Recibo
                                </button>
                              </td>
                            </tr>
                          ))}
                          {payments.filter(p => p.type === 'Propina').length === 0 && (
                            <tr><td colSpan={4} className="p-6 text-center italic text-gray-400">Nenhum pagamento registado.</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Sub-tab: Propinas Em Atraso */}
                {propinasSubTab === 'atraso' && (
                  <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
                    <div className="border-b pb-2 flex justify-between items-center">
                      <h4 className="font-black text-sm text-red-600 uppercase">Alunos com Propinas Pendentes</h4>
                      <select 
                        className="p-1 bg-gray-50 border rounded-lg text-xs font-black"
                        value={selectedPropinaMonth}
                        onChange={e => setSelectedPropinaMonth(e.target.value)}
                      >
                        {['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'].map(m => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                    </div>

                    <div className="divide-y divide-gray-50 max-h-[320px] overflow-y-auto">
                      {students
                        .filter(s => {
                          const hasPaid = payments.some(p => p.type === 'Propina' && p.studentName?.includes(s.name) && p.studentName?.includes(selectedPropinaMonth));
                          return !hasPaid;
                        })
                        .map(s => (
                          <div key={s.id} className="py-2.5 flex justify-between items-center text-xs hover:bg-red-50/20 px-2 rounded-lg">
                            <div>
                              <p className="font-bold text-gray-900">{s.name}</p>
                              <p className="text-[9px] text-gray-400 font-bold uppercase">{s.grade} • Contacto: {s.parentPhone || 'Sem Número'}</p>
                            </div>
                            <span className="text-[8px] bg-red-100 text-red-700 font-black px-2 py-1 rounded uppercase border border-red-200">Em Atraso</span>
                          </div>
                        ))}
                      {students.filter(s => !payments.some(p => p.type === 'Propina' && p.studentName?.includes(s.name) && p.studentName?.includes(selectedPropinaMonth))).length === 0 && (
                        <p className="p-4 text-center italic text-gray-400 font-medium">Todos os alunos estão regularizados para {selectedPropinaMonth}.</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Sub-tab: Propinas Regulares */}
                {propinasSubTab === 'regulares' && (
                  <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
                    <div className="border-b pb-2 flex justify-between items-center">
                      <h4 className="font-black text-sm text-green-600 uppercase">Alunos com Propinas Regularizadas</h4>
                      <select 
                        className="p-1 bg-gray-50 border rounded-lg text-xs font-black"
                        value={selectedPropinaMonth}
                        onChange={e => setSelectedPropinaMonth(e.target.value)}
                      >
                        {['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'].map(m => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                    </div>

                    <div className="divide-y divide-gray-50 max-h-[320px] overflow-y-auto">
                      {students
                        .filter(s => {
                          const hasPaid = payments.some(p => p.type === 'Propina' && p.studentName?.includes(s.name) && p.studentName?.includes(selectedPropinaMonth));
                          return hasPaid;
                        })
                        .map(s => {
                          const paymentInfo = payments.find(p => p.type === 'Propina' && p.studentName?.includes(s.name) && p.studentName?.includes(selectedPropinaMonth));
                          return (
                            <div key={s.id} className="py-2.5 flex justify-between items-center text-xs hover:bg-green-50/20 px-2 rounded-lg">
                              <div>
                                <p className="font-bold text-gray-900">{s.name}</p>
                                <p className="text-[9px] text-gray-400 font-bold uppercase">{s.grade} {paymentInfo ? `• Liquidado em ${new Date(paymentInfo.date).toLocaleDateString()}` : ''}</p>
                              </div>
                              <span className="text-[8px] bg-green-100 text-green-700 font-black px-2 py-1 rounded uppercase border border-green-200">Regularizado</span>
                            </div>
                          );
                        })}
                      {students.filter(s => payments.some(p => p.type === 'Propina' && p.studentName?.includes(s.name) && p.studentName?.includes(selectedPropinaMonth))).length === 0 && (
                        <p className="p-4 text-center italic text-gray-400">Nenhum pagamento regularizado para {selectedPropinaMonth}.</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 9. CONTROLO: PEDIDO DE DOCUMENTOS */}
            {secMenuKey === 'controlo-documentos' && (
              <div className="space-y-6 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                <div className="flex gap-2 bg-gray-100 p-1 rounded-xl w-fit border-b">
                  {[
                    { id: 'escola', label: 'Pedido de Escola' },
                    { id: 'casa', label: 'Pedido de Casa' }
                  ].map(sub => (
                    <button
                      key={sub.id}
                      onClick={() => setDocSubTab(sub.id as any)}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wide transition-all ${
                        docSubTab === sub.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="text-[9px] font-black uppercase text-gray-400 border-b">
                      <tr>
                        <th className="p-2">Aluno</th>
                        <th className="p-2">Documento Solicitado</th>
                        <th className="p-2 text-right">Preço / Emolumento</th>
                        <th className="p-2 text-center">Data</th>
                        <th className="p-2 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {docRequests
                        .filter(r => r.origin === docSubTab)
                        .map(r => (
                          <tr key={r.id} className="hover:bg-gray-50 border-b">
                            <td className="p-2 font-bold text-gray-900">{r.studentName}</td>
                            <td className="p-2 text-gray-600">{r.docType}</td>
                            <td className="p-2 text-right font-bold text-green-600 font-mono">{r.cost.toLocaleString()} Kz</td>
                            <td className="p-2 text-center font-mono text-[10px] text-gray-400">{r.date}</td>
                            <td className="p-2 text-center">
                              <span className="text-[8px] bg-green-100 text-green-700 px-2 py-0.5 rounded border border-green-200 uppercase font-black">Pronto para entrega</span>
                            </td>
                          </tr>
                        ))}
                      {docRequests.filter(r => r.origin === docSubTab).length === 0 && (
                        <tr><td colSpan={5} className="p-6 text-center italic text-gray-400">Nenhum pedido de documento para esta categoria.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 10. CONTROLO: MATERIAL ESCOLAR */}
            {secMenuKey === 'controlo-material' && (
              <div className="grid md:grid-cols-2 gap-6">
                {/* Vendas Form */}
                <form onSubmit={handleSecretariatSellMaterial} className="space-y-4 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                  <h4 className="font-black text-sm text-gray-800 uppercase border-b pb-2">Vendas de Material: Folha de Prova</h4>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Preço Unitário Fixo</label>
                    <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl font-bold text-xs text-indigo-700">
                      Preço por folha: {feesConfig.folha_prova_preco.toLocaleString()} Kz
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Comprador (Aluno)</label>
                    <select 
                      className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none"
                      value={secSellMaterialForm.studentId}
                      onChange={e => setSecSellMaterialForm({ ...secSellMaterialForm, studentId: e.target.value })}
                    >
                      <option value="">Venda Avulsa (Sem Aluno)</option>
                      {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.grade})</option>)}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Quantidade Desejada</label>
                    <input 
                      type="number" 
                      className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs outline-none font-mono"
                      value={secSellMaterialForm.quantity}
                      onChange={e => setSecSellMaterialForm({ ...secSellMaterialForm, quantity: Math.max(1, Number(e.target.value)) })}
                    />
                  </div>

                  {/* Total Estimado */}
                  <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 flex justify-between items-center text-xs">
                    <span className="font-bold text-gray-500 uppercase text-[9px]">Preço Total Cobrado:</span>
                    <span className="font-mono text-base font-black text-green-600">{(secSellMaterialForm.quantity * feesConfig.folha_prova_preco).toLocaleString()} Kz</span>
                  </div>

                  <button className="w-full bg-green-600 hover:bg-green-700 text-white font-black text-xs uppercase py-3 rounded-xl shadow-md transition-all">Registar Venda & Entregar Folhas</button>
                </form>

                {/* Historial de Vendas */}
                <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4 flex flex-col justify-between">
                  <div>
                    <h4 className="font-black text-xs uppercase text-gray-400 border-b pb-2">Historial Recente de Vendas</h4>
                    <div className="divide-y divide-gray-50 max-h-[260px] overflow-y-auto pr-1">
                      {payments.filter(p => p.type === 'Folha de Prova').length === 0 ? (
                        <p className="py-4 text-center text-xs italic text-gray-400">Nenhuma venda de material registada hoje.</p>
                      ) : (
                        payments.filter(p => p.type === 'Folha de Prova').map(p => (
                          <div key={p.id} className="py-2.5 flex justify-between items-center text-xs hover:bg-gray-50 px-1 rounded">
                            <div>
                              <p className="font-bold text-gray-800 leading-tight">{p.studentName}</p>
                              <p className="text-[9px] text-gray-400 font-mono">{new Date(p.date).toLocaleDateString()} {new Date(p.date).toLocaleTimeString()}</p>
                            </div>
                            <span className="font-black font-mono text-indigo-600">{p.amount.toLocaleString()} Kz</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-xl text-[10px] text-gray-400 font-medium">
                    💡 Pode actualizar o preçário da folha de prova acedendo ao menu de <strong>Definições da Escola</strong> a qualquer momento.
                  </div>
                </div>
              </div>
            )}

            {/* CONFIGURAÇÃO ACADÉMICA - MÓDULO UNIFICADO */}
            {['config-propinas', 'config-folhas_prova', 'config-matriculas', 'config-confirmacoes'].includes(secMenuKey) && (
              <AcademicConfigConsole
                schoolId={user?.schoolId || 'demo'}
                schoolName={user?.name || 'Escola'}
                canManage={true}
              />
            )}

            {/* 11. CONFIGURAÇÃO: PROPINAS (DEPRECATED FALLBACK) */}
            {false && secMenuKey === 'config-propinas' && (
              <div className="space-y-6">
                <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-sm space-y-6">
                  <div className="border-b pb-4 flex justify-between items-center">
                    <div>
                      <h3 className="font-black text-base uppercase text-gray-900 tracking-tight">💰 Configuração Tabela de Propinas</h3>
                      <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-0.5">Definição de Emolumentos por Ano Lectivo, Classe e Curso</p>
                    </div>
                    <span className="text-[10px] bg-emerald-50 text-emerald-700 font-black px-3 py-1 rounded-full uppercase border border-emerald-100">
                      Ano Lectivo 2026
                    </span>
                  </div>

                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      const formData = new FormData(e.currentTarget);
                      const newConfig = {
                        id: `cfg-${Date.now()}`,
                        year: formData.get('year') || '2026',
                        grade: formData.get('grade') || '10ª Classe',
                        course: formData.get('course') || 'Ensino Geral',
                        matricula: Number(formData.get('matricula')) || 5000,
                        propina: Number(formData.get('propina')) || 15000,
                        boletim: Number(formData.get('boletim')) || 1000,
                        certificado: Number(formData.get('certificado')) || 3000,
                        diaLimite: Number(formData.get('diaLimite')) || 10,
                        multaPercent: Number(formData.get('multaPercent')) || 10,
                        descontoBolsa: Number(formData.get('descontoBolsa')) || 50
                      };
                      const updated = [...propinasConfigs, newConfig];
                      setPropinasConfigs(updated);
                      localStorage.setItem('tf_propinas_configs', JSON.stringify(updated));

                      if (setFeesConfig) {
                        setFeesConfig((prev: any) => {
                          const newFees = {
                            ...prev,
                            gradeFees: { ...(prev?.gradeFees || {}), [newConfig.grade]: newConfig.propina },
                            courseFees: { ...(prev?.courseFees || {}), [newConfig.course]: newConfig.propina }
                          };
                          const sId = user?.schoolId || 'demo';
                          localStorage.setItem(`tf_fees_config_${sId}`, JSON.stringify(newFees));
                          return newFees;
                        });
                      }

                      if (addAuditLog) addAuditLog('Propinas', 'FEES_UPDATE', `Configurada nova tabela de propinas para ${newConfig.grade} - ${newConfig.course}`);
                      alert('Tabela de propinas guardada com sucesso!');
                      e.currentTarget.reset();
                    }}
                    className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs"
                  >
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase">Ano Lectivo</label>
                      <input name="year" defaultValue="2026" className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs" />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase">Classe / Nível Educacional</label>
                      <select name="grade" defaultValue="10ª Classe" className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs">
                        {SYSTEM_CLASSES_BY_CATEGORY.map((cat, idx) => (
                          <optgroup key={idx} label={cat.category}>
                            {cat.classes.map(cls => (
                              <option key={cls} value={cls}>{cls}</option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase">Curso / Faculdade / Especialidade</label>
                      <select 
                        name="course" 
                        className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs"
                        onChange={(e) => {
                          if (e.target.value === '__custom__') {
                            const val = prompt('Digite o nome do novo curso personalizado:');
                            if (val && val.trim()) {
                              e.target.value = val.trim();
                            } else {
                              e.target.value = 'Geral / Não Aplicável';
                            }
                          }
                        }}
                      >
                        <option value="__custom__">➕ + Criar Novo Curso Personalizado...</option>
                        {SYSTEM_COURSES_BY_CATEGORY.map((cat, idx) => (
                          <optgroup key={idx} label={cat.category}>
                            {cat.courses.map(crs => (
                              <option key={crs} value={crs}>{crs}</option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase">Valor Matrícula (Kz)</label>
                      <input name="matricula" type="number" defaultValue="5000" className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs font-mono" />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase">Valor Propina Mensal (Kz)</label>
                      <input name="propina" type="number" defaultValue="15000" className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs font-mono" />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase">Valor Boletim de Notas (Kz)</label>
                      <input name="boletim" type="number" defaultValue="1000" className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs font-mono" />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase">Valor Certificado (Kz)</label>
                      <input name="certificado" type="number" defaultValue="3000" className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs font-mono" />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase">Dia Limite de Pagamento</label>
                      <input name="diaLimite" type="number" defaultValue="10" min="1" max="31" className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs font-mono" />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase">Multa por Atraso (%)</label>
                      <input name="multaPercent" type="number" defaultValue="10" className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs font-mono" />
                    </div>

                    <div className="sm:col-span-2 md:col-span-3 pt-2">
                      <button type="submit" className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase rounded-xl shadow-md transition-all">
                        Guardar Tabela de Propinas
                      </button>
                    </div>
                  </form>

                  {/* Tabela de Preçários Ativos */}
                  <div className="pt-4 border-t">
                    <h4 className="font-black text-xs uppercase text-gray-800 mb-3">Tabelas Configuradas para 2026</h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="text-[9px] font-black uppercase text-gray-400 border-b">
                          <tr>
                            <th className="p-2">Classe / Curso</th>
                            <th className="p-2 text-right">Matrícula</th>
                            <th className="p-2 text-right">Propina Mensal</th>
                            <th className="p-2 text-right">Certificado</th>
                            <th className="p-2 text-center">Dia Limite</th>
                            <th className="p-2 text-center">Ações</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {propinasConfigs.map(c => (
                            <tr key={c.id} className="hover:bg-gray-50">
                              <td className="p-2 font-bold text-gray-900">{c.grade} • <span className="text-gray-500">{c.course}</span></td>
                              <td className="p-2 text-right font-mono">{c.matricula?.toLocaleString()} Kz</td>
                              <td className="p-2 text-right font-mono font-black text-emerald-600">{c.propina?.toLocaleString()} Kz</td>
                              <td className="p-2 text-right font-mono">{c.certificado?.toLocaleString()} Kz</td>
                              <td className="p-2 text-center font-bold">Dia {c.diaLimite}</td>
                              <td className="p-2 text-center">
                                <button 
                                  onClick={() => {
                                    const updated = propinasConfigs.filter(x => x.id !== c.id);
                                    setPropinasConfigs(updated);
                                    localStorage.setItem('tf_propinas_configs', JSON.stringify(updated));
                                  }}
                                  className="text-red-600 hover:text-red-800 font-bold text-[10px] uppercase"
                                >
                                  Remover
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 12. CONFIGURAÇÃO: FOLHAS DE PROVA */}
            {false && secMenuKey === 'config-folhas_prova' && (
              <div className="space-y-6">
                <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-sm space-y-6">
                  <div className="border-b pb-4 flex justify-between items-center">
                    <div>
                      <h3 className="font-black text-base uppercase text-gray-900 tracking-tight">📝 Configuração de Folhas de Prova</h3>
                      <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-0.5">Gestão de Provas, Testes e Modelos Impressos</p>
                    </div>
                    <span className="text-[10px] bg-indigo-50 text-indigo-700 font-black px-3 py-1 rounded-full uppercase border border-indigo-100">
                      Material Oficial
                    </span>
                  </div>

                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      const formData = new FormData(e.currentTarget);
                      const newFolha = {
                        id: `folha-${Date.now()}`,
                        year: formData.get('year') || '2026',
                        grade: formData.get('grade') || '10ª Classe',
                        course: formData.get('course') || 'Ensino Geral',
                        subject: formData.get('subject') || 'Matemática',
                        preco: Number(formData.get('preco')) || 200,
                        trimestre: formData.get('trimestre') || '1º Trimestre',
                        avaliacao: formData.get('avaliacao') || 'Prova',
                        fileName: (formData.get('fileName') as string) || 'Modelo_Folha_Oficial.pdf'
                      };
                      const updated = [...folhasConfigs, newFolha];
                      setFolhasConfigs(updated);
                      localStorage.setItem('tf_folhas_configs', JSON.stringify(updated));

                      if (setFeesConfig) {
                        setFeesConfig((prev: any) => {
                          const newFees = {
                            ...prev,
                            folha_prova_preco: newFolha.preco,
                            folhasProvaConfig: {
                              ...(prev?.folhasProvaConfig || {}),
                              [newFolha.grade]: newFolha.preco,
                              [newFolha.subject]: newFolha.preco
                            }
                          };
                          const sId = user?.schoolId || 'demo';
                          localStorage.setItem(`tf_fees_config_${sId}`, JSON.stringify(newFees));
                          return newFees;
                        });
                      }

                      if (addAuditLog) addAuditLog('Documentos', 'DOC_PRICE_UPDATE', `Cadastrado modelo de folha de prova para ${newFolha.subject}`);
                      alert('Modelo de Folha de Prova configurado com sucesso!');
                      e.currentTarget.reset();
                    }}
                    className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs"
                  >
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase">Classe</label>
                      <select name="grade" className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs">
                        <option value="10ª Classe">10ª Classe</option>
                        <option value="11ª Classe">11ª Classe</option>
                        <option value="12ª Classe">12ª Classe</option>
                        <option value="13ª Classe">13ª Classe</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase">Disciplina</label>
                      <input name="subject" defaultValue="Matemática" placeholder="Ex: Língua Portuguesa, Física" className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs" />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase">Preço por Folha (Kz)</label>
                      <input name="preco" type="number" defaultValue="200" className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs font-mono" />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase">Trimestre</label>
                      <select name="trimestre" className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs">
                        <option value="1º Trimestre">1º Trimestre</option>
                        <option value="2º Trimestre">2º Trimestre</option>
                        <option value="3º Trimestre">3º Trimestre</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase">Tipo de Avaliação</label>
                      <select name="avaliacao" className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs">
                        <option value="Prova">Prova do Trimestre</option>
                        <option value="Teste">Teste de Avaliação</option>
                        <option value="Exame">Exame Geral / Especial</option>
                        <option value="Trabalho">Trabalho Prático</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase">Ficheiro Anexo (Nome/Link)</label>
                      <input name="fileName" defaultValue="Folha_Prova_Geral_2026.pdf" className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs" />
                    </div>

                    <div className="sm:col-span-2 md:col-span-3 pt-2">
                      <button type="submit" className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase rounded-xl shadow-md transition-all">
                        Salvar Configuração de Folha de Prova
                      </button>
                    </div>
                  </form>

                  {/* Lista de Folhas Registadas */}
                  <div className="pt-4 border-t space-y-3">
                    <h4 className="font-black text-xs uppercase text-gray-800">Folhas e Provas Ativas no Sistema</h4>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {folhasConfigs.map(f => (
                        <div key={f.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex justify-between items-center text-xs">
                          <div>
                            <span className="font-black text-gray-900 block">{f.subject} ({f.grade})</span>
                            <span className="text-[10px] text-indigo-600 font-bold uppercase">{f.trimestre} • {f.avaliacao}</span>
                            <p className="text-[9px] text-gray-400 font-mono mt-1">📄 {f.fileName}</p>
                          </div>
                          <div className="text-right">
                            <span className="font-mono font-black text-gray-900 text-sm block">{f.preco} Kz</span>
                            <button 
                              onClick={() => {
                                const updated = folhasConfigs.filter(x => x.id !== f.id);
                                setFolhasConfigs(updated);
                                localStorage.setItem('tf_folhas_configs', JSON.stringify(updated));
                              }}
                              className="text-red-600 text-[9px] font-bold uppercase"
                            >
                              Eliminar
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 13. CONFIGURAÇÃO: MATRÍCULAS */}
            {false && secMenuKey === 'config-matriculas' && (
              <div className="space-y-6">
                <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-sm space-y-6">
                  <div className="border-b pb-4 flex justify-between items-center">
                    <div>
                      <h3 className="font-black text-base uppercase text-gray-900 tracking-tight">🎓 Configuração de Matrículas e Admissões</h3>
                      <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-0.5">Parâmetros Gerais de Entrada para 2026</p>
                    </div>
                    <span className="text-[10px] bg-blue-50 text-blue-700 font-black px-3 py-1 rounded-full uppercase border border-blue-100">
                      Período Aberto
                    </span>
                  </div>

                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      const formData = new FormData(e.currentTarget);
                      const configData = {
                        year: formData.get('year') || '2026',
                        startDate: formData.get('startDate') || '2026-01-05',
                        endDate: formData.get('endDate') || '2026-02-28',
                        vagasPerClass: Number(formData.get('vagasPerClass')) || 40,
                        valorMatricula: Number(formData.get('valorMatricula')) || 5000,
                        docsRequired: {
                          bi: true,
                          certidao: true,
                          fotos: true,
                          vacinacao: true,
                          certificado: true
                        }
                      };
                      setMatriculasConfig(configData);
                      localStorage.setItem('tf_matriculas_config', JSON.stringify(configData));
                      if (addAuditLog) addAuditLog('Registos Académicos', 'ACADEMIC_RECORD_UPDATE', 'Atualizadas diretrizes de matrículas e vagas para 2026');
                      alert('Parâmetros de matrículas atualizados com sucesso!');
                    }}
                    className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs"
                  >
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase">Ano Lectivo</label>
                      <input name="year" defaultValue={matriculasConfig.year} className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs" />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase">Data de Início das Matrículas</label>
                      <input name="startDate" type="date" defaultValue={matriculasConfig.startDate} className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs" />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase">Data de Término</label>
                      <input name="endDate" type="date" defaultValue={matriculasConfig.endDate} className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs" />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase">Limite de Alunos por Turma</label>
                      <input name="vagasPerClass" type="number" defaultValue={matriculasConfig.vagasPerClass} className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs font-mono" />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase">Taxa Padrão de Matrícula (Kz)</label>
                      <input name="valorMatricula" type="number" defaultValue={matriculasConfig.valorMatricula} className="w-full p-3 bg-gray-50 border rounded-xl font-bold text-xs font-mono" />
                    </div>

                    <div className="sm:col-span-2 md:col-span-3 pt-2">
                      <button type="submit" className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase rounded-xl shadow-md transition-all">
                        Salvar Parâmetros de Matrícula
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* 14. CONFIGURAÇÃO: CONFIRMAÇÕES ACADÉMICAS */}
            {false && secMenuKey === 'config-confirmacoes' && (
              <div className="space-y-6">
                <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-sm space-y-6">
                  <div className="border-b pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div>
                      <h3 className="font-black text-base uppercase text-gray-900 tracking-tight">✅ Painel de Confirmações Académicas</h3>
                      <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-0.5">Validação de Inscrições, Pagamentos, Documentos e Provas</p>
                    </div>
                  </div>

                  {/* Sub-tabs de Confirmação */}
                  <div className="flex gap-2 bg-gray-100 p-1 rounded-xl w-fit">
                    {[
                      { id: 'matriculas', label: 'Matrículas Pendentes' },
                      { id: 'pagamentos', label: 'Pagamentos & Propinas' },
                      { id: 'documentos', label: 'Pedidos de Documentos' }
                    ].map(st => (
                      <button
                        key={st.id}
                        onClick={() => setConfirmSubTab(st.id as any)}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${
                          confirmSubTab === st.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>

                  {/* Tabela de Validação de Matrículas */}
                  {confirmSubTab === 'matriculas' && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="text-[9px] font-black uppercase text-gray-400 border-b">
                          <tr>
                            <th className="p-2">Estudante</th>
                            <th className="p-2">Classe / Curso</th>
                            <th className="p-2">Encarregado / Contacto</th>
                            <th className="p-2 text-center">Status</th>
                            <th className="p-2 text-center">Ações de Confirmação</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {students.map(s => {
                            const isConfirmed = confirmedStudentIds.includes(s.id);
                            return (
                              <tr key={s.id} className="hover:bg-gray-50">
                                <td className="p-2 font-bold text-gray-900">{s.name}</td>
                                <td className="p-2 text-gray-600">{s.grade} {s.course ? `• ${s.course}` : ''}</td>
                                <td className="p-2 font-mono text-[10px] text-gray-500">{s.parentPhone || 'Sem telefone'}</td>
                                <td className="p-2 text-center">
                                  <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${isConfirmed ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                                    {isConfirmed ? 'Confirmado' : 'Pendente'}
                                  </span>
                                </td>
                                <td className="p-2 text-center">
                                  <div className="flex justify-center gap-1.5">
                                    <button 
                                      onClick={() => openConfirmationModal(s)}
                                      className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[9px] uppercase rounded-lg shadow-sm cursor-pointer"
                                    >
                                      {isConfirmed ? 'Editar Confirmação' : 'Confirmar / Promover Aluno'}
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {confirmSubTab === 'pagamentos' && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="text-[9px] font-black uppercase text-gray-400 border-b">
                          <tr>
                            <th className="p-2">Aluno</th>
                            <th className="p-2">Tipo / Mês</th>
                            <th className="p-2 text-right">Montante</th>
                            <th className="p-2 text-center">Data</th>
                            <th className="p-2 text-center">Validação</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {payments.slice(0, 10).map(p => (
                            <tr key={p.id} className="hover:bg-gray-50">
                              <td className="p-2 font-bold text-gray-900">{p.studentName}</td>
                              <td className="p-2 text-gray-600">{p.type}</td>
                              <td className="p-2 text-right font-mono font-black text-green-600">{p.amount.toLocaleString()} Kz</td>
                              <td className="p-2 text-center font-mono text-[10px] text-gray-400">{new Date(p.date).toLocaleDateString()}</td>
                              <td className="p-2 text-center">
                                <span className="text-[8px] bg-green-100 text-green-700 px-2 py-0.5 rounded font-black uppercase">Confirmado</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {confirmSubTab === 'documentos' && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="text-[9px] font-black uppercase text-gray-400 border-b">
                          <tr>
                            <th className="p-2">Aluno</th>
                            <th className="p-2">Documento</th>
                            <th className="p-2 text-right">Emolumento</th>
                            <th className="p-2 text-center">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {docRequests.map(d => (
                            <tr key={d.id} className="hover:bg-gray-50">
                              <td className="p-2 font-bold text-gray-900">{d.studentName}</td>
                              <td className="p-2 text-gray-600">{d.docType}</td>
                              <td className="p-2 text-right font-mono text-green-600">{d.cost.toLocaleString()} Kz</td>
                              <td className="p-2 text-center">
                                <span className="text-[8px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded font-black uppercase">Emitido</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* 4. MODAL DE CREDENCIAIS GERADAS (PORTAL DO ALUNO E PAI) */}
      {newCredentials && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-3 sm:p-4 animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setNewCredentials(null);
          }}
        >
          <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl p-5 sm:p-6 max-w-lg w-full max-h-[88vh] overflow-y-auto space-y-4">
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-black uppercase text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-emerald-600" /> Matrícula Concluída
                </span>
                <h3 className="text-base font-black text-slate-900 mt-1 uppercase">Credenciais & Ficha de Matrícula</h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Teu Futuro • Secretaria Digital</p>
              </div>
              <button
                type="button"
                onClick={() => setNewCredentials(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
                title="Fechar recibo e credenciais"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {/* CARD ALUNO */}
              <div className="bg-indigo-50/60 border border-indigo-100 p-3.5 rounded-2xl relative overflow-hidden">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Aluno(a)</span>
                  <span className="text-[9px] bg-indigo-100 text-indigo-700 font-black uppercase px-2 py-0.5 rounded-full">
                    Acesso Estudante
                  </span>
                </div>
                <p className="text-xs font-black text-slate-900 mt-1">{newCredentials.studentName}</p>
                <p className="text-[9px] text-indigo-700 font-bold mt-0.5 uppercase">
                  {newCredentials.level} • {newCredentials.grade} {newCredentials.course ? `• ${newCredentials.course}` : ''}
                </p>
                
                <div className="grid grid-cols-2 gap-2 mt-2.5 border-t border-indigo-100/80 pt-2 text-[10px]">
                  <div>
                    <span className="text-slate-400 font-bold uppercase text-[9px] block">Código / Usuário</span>
                    <span className="font-mono font-black text-indigo-900 bg-white/80 border border-indigo-200/60 px-2 py-0.5 rounded-md inline-block mt-0.5">{newCredentials.studentCode}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold uppercase text-[9px] block">Palavra-passe</span>
                    <span className="font-mono font-black text-indigo-900 bg-white/80 border border-indigo-200/60 px-2 py-0.5 rounded-md inline-block mt-0.5">{newCredentials.studentPass}</span>
                  </div>
                </div>
              </div>

              {/* CARD PAI / ENCARREGADO */}
              <div className="bg-emerald-50/60 border border-emerald-100 p-3.5 rounded-2xl relative overflow-hidden">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Encarregado de Educação</span>
                  <span className="text-[9px] bg-emerald-100 text-emerald-700 font-black uppercase px-2 py-0.5 rounded-full">
                    Portal dos Pais
                  </span>
                </div>
                <p className="text-xs font-black text-slate-900 mt-1">Encarregado(a) de {newCredentials.studentName}</p>
                
                <div className="grid grid-cols-2 gap-2 mt-2.5 border-t border-emerald-100/80 pt-2 text-[10px]">
                  <div>
                    <span className="text-slate-400 font-bold uppercase text-[9px] block">Telefone (Login)</span>
                    <span className="font-mono font-black text-emerald-900 bg-white/80 border border-emerald-200/60 px-2 py-0.5 rounded-md inline-block mt-0.5">{newCredentials.parentPhone}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold uppercase text-[9px] block">Palavra-passe</span>
                    <span className="font-mono font-black text-emerald-900 bg-white/80 border border-emerald-200/60 px-2 py-0.5 rounded-md inline-block mt-0.5">{newCredentials.parentPass}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* RECIBO OFICIAL DE MATRÍCULA REFINADO E COMPACTO */}
            <div className="bg-slate-50/70 border border-slate-200/80 p-3.5 rounded-2xl space-y-2.5" id="recibo-matricula-print">
              <div className="flex justify-between items-start border-b border-slate-200 pb-2">
                <div>
                  <h4 className="font-black text-xs text-slate-900 uppercase tracking-tight">Recibo de Inscrição / Matrícula</h4>
                  <p className="text-[9px] text-emerald-700 font-mono font-bold">Nº {newCredentials.receiptNumber || `REC-2026-${newCredentials.studentCode}`}</p>
                </div>
                <span className="text-[8px] font-black uppercase bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md border border-emerald-200">
                  Pago 🟢
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <div>
                  <span className="text-[8px] font-bold text-slate-400 uppercase block">Estudante</span>
                  <strong className="text-slate-900 font-black truncate block">{newCredentials.studentName}</strong>
                </div>
                <div>
                  <span className="text-[8px] font-bold text-slate-400 uppercase block">Classe / Nível</span>
                  <strong className="text-slate-800 block truncate">{newCredentials.grade} ({newCredentials.level})</strong>
                </div>
                {newCredentials.course && (
                  <div>
                    <span className="text-[8px] font-bold text-slate-400 uppercase block">Curso</span>
                    <strong className="text-slate-800 block truncate">{newCredentials.course}</strong>
                  </div>
                )}
                <div>
                  <span className="text-[8px] font-bold text-slate-400 uppercase block">Código Aluno</span>
                  <strong className="text-indigo-700 font-mono font-black">{newCredentials.studentCode}</strong>
                </div>
              </div>

              <div className="bg-white p-2.5 rounded-xl flex justify-between items-center border border-slate-200">
                <div>
                  <span className="text-[8px] font-black uppercase text-slate-400 block">Emolumento Liquidado</span>
                  <span className="text-[10px] font-black text-slate-800">Inscrição / Matrícula Escolar 2026</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-black text-emerald-700 font-mono">{(newCredentials.amountPaid || 5000).toLocaleString('pt-AO')},00 Kz</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  if (newCredentials) {
                    exportStudentReceiptToPDF({
                      receiptNumber: newCredentials.receiptNumber || `REC-2026-${newCredentials.studentCode}`,
                      studentName: newCredentials.studentName,
                      studentCode: newCredentials.studentCode,
                      level: newCredentials.level,
                      grade: newCredentials.grade,
                      course: newCredentials.course,
                      parentPhone: newCredentials.parentPhone,
                      biNumber: newCredentials.biNumber || 'Regularizado',
                      amount: newCredentials.amountPaid || 5000,
                      paymentType: 'Taxa de Inscrição & Matrícula Escolar',
                      date: newCredentials.paymentDate || new Date().toLocaleDateString('pt-AO'),
                      schoolName: user?.schoolName || 'Instituição de Ensino — Teu Futuro'
                    });
                  }
                }}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] font-black uppercase transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Recibo PDF
              </button>
              <button
                type="button"
                onClick={() => setNewCredentials(null)}
                className="px-5 py-2.5 bg-slate-900 hover:bg-black text-white rounded-xl text-[11px] font-black uppercase transition-all shadow-sm cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. MODAL DEDICADO DE RECIBO OFICIAL DO ESTUDANTE (REFINADO, COMPACTO E COM FECHAMENTO) */}
      {previewReceiptData && (
        <div 
          className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-3 sm:p-4 animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewReceiptData(null);
          }}
        >
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl p-5 sm:p-6 max-w-md w-full max-h-[88vh] overflow-y-auto space-y-4">
            {/* Header do Recibo com Botão Fechar */}
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
                  <Receipt className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">Recibo Oficial</h3>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{previewReceiptData.schoolName || 'Teu Futuro • Secretaria'}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewReceiptData(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
                title="Fechar recibo"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Corpo do Recibo Estilizado */}
            <div className="bg-slate-50/80 border border-slate-200/90 rounded-2xl p-4 space-y-3">
              {/* Badge e Número */}
              <div className="flex justify-between items-center bg-white p-2.5 rounded-xl border border-slate-200">
                <div>
                  <span className="text-[8px] font-black uppercase text-slate-400 block">Documento Digital</span>
                  <span className="text-[10px] font-mono font-black text-indigo-700">{previewReceiptData.receiptNumber}</span>
                </div>
                <span className="text-[9px] font-black uppercase bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Autenticado
                </span>
              </div>

              {/* Informações do Estudante em Grelha Limpa */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-white p-2 rounded-lg border border-slate-100">
                  <span className="text-[8px] font-black uppercase text-slate-400 block">Aluno</span>
                  <strong className="text-slate-900 text-[11px] font-black truncate block">{previewReceiptData.studentName}</strong>
                </div>
                <div className="bg-white p-2 rounded-lg border border-slate-100">
                  <span className="text-[8px] font-black uppercase text-slate-400 block">Código Aluno</span>
                  <strong className="text-indigo-700 font-mono text-[11px] font-black">{previewReceiptData.studentCode}</strong>
                </div>
                <div className="bg-white p-2 rounded-lg border border-slate-100">
                  <span className="text-[8px] font-black uppercase text-slate-400 block">Classe & Nível</span>
                  <span className="text-slate-800 text-[10px] font-bold block truncate">{previewReceiptData.grade} ({previewReceiptData.level})</span>
                </div>
                <div className="bg-white p-2 rounded-lg border border-slate-100">
                  <span className="text-[8px] font-black uppercase text-slate-400 block">Curso</span>
                  <span className="text-slate-800 text-[10px] font-bold block truncate">{previewReceiptData.course || 'Ensino Geral'}</span>
                </div>
                {previewReceiptData.biNumber && (
                  <div className="bg-white p-2 rounded-lg border border-slate-100">
                    <span className="text-[8px] font-black uppercase text-slate-400 block">BI / NIF</span>
                    <span className="text-slate-800 text-[10px] font-mono font-bold block truncate">{previewReceiptData.biNumber}</span>
                  </div>
                )}
                {previewReceiptData.parentPhone && (
                  <div className="bg-white p-2 rounded-lg border border-slate-100">
                    <span className="text-[8px] font-black uppercase text-slate-400 block">Encarregado</span>
                    <span className="text-slate-800 text-[10px] font-mono font-bold block truncate">{previewReceiptData.parentPhone}</span>
                  </div>
                )}
              </div>

              {/* Bloco de Pagamento */}
              <div className="bg-gradient-to-br from-emerald-50 to-teal-50/60 border border-emerald-200/90 p-3 rounded-xl flex justify-between items-center">
                <div>
                  <span className="text-[8px] font-black uppercase text-emerald-800 block">Emolumento Liquidado</span>
                  <span className="text-[10px] font-bold text-slate-800">{previewReceiptData.paymentType}</span>
                  <span className="text-[8px] text-slate-400 block mt-0.5">Emissão: {previewReceiptData.date}</span>
                </div>
                <div className="text-right">
                  <span className="text-[8px] font-black uppercase text-emerald-800 block">Total Liquidado</span>
                  <span className="text-sm font-black font-mono text-emerald-800">{previewReceiptData.amount.toLocaleString('pt-AO')},00 Kz</span>
                </div>
              </div>

              {/* QR Code & Autenticação Digital */}
              <div className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-slate-200 text-[9px] text-slate-500">
                <div className="space-y-0.5 pr-2">
                  <span className="font-black text-slate-800 block text-[9px] uppercase">Validação Digital Rápida</span>
                  <p className="text-[8px] text-slate-400 leading-tight">Documento válido para verificação de propinas e processos escolares.</p>
                </div>
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=90x90&data=${encodeURIComponent(`RECIBO:${previewReceiptData.receiptNumber}|ALUNO:${previewReceiptData.studentName}|VALOR:${previewReceiptData.amount}Kz`)}`} 
                  alt="QR Recibo" 
                  className="w-11 h-11 border border-slate-200 rounded-lg p-0.5 bg-white shrink-0" 
                />
              </div>
            </div>

            {/* Ações do Rodapé com Botão Fechar e Botão PDF */}
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <button
                type="button"
                onClick={() => exportStudentReceiptToPDF({
                  receiptNumber: previewReceiptData.receiptNumber,
                  studentName: previewReceiptData.studentName,
                  studentCode: previewReceiptData.studentCode,
                  level: previewReceiptData.level,
                  grade: previewReceiptData.grade,
                  course: previewReceiptData.course,
                  parentPhone: previewReceiptData.parentPhone,
                  biNumber: previewReceiptData.biNumber,
                  amount: previewReceiptData.amount,
                  paymentType: previewReceiptData.paymentType,
                  date: previewReceiptData.date,
                  schoolName: previewReceiptData.schoolName
                })}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Imprimir / PDF
              </button>
              <button
                type="button"
                onClick={handleCopyReceiptDetails}
                className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold uppercase transition-all border border-slate-200 flex items-center justify-center gap-1 cursor-pointer"
                title="Copiar dados em texto"
              >
                {copiedReceiptText ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedReceiptText ? 'Copiado!' : 'Copiar'}</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewReceiptData(null)}
                className="py-2.5 px-4 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-black uppercase transition-all shadow-sm cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE CONFIRMAÇÃO & PROMOÇÃO DE CLASSE / TROCA DE CURSO */}
      {confirmModalStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-100 space-y-5 animate-fadeIn">
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <div>
                <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-lg text-[10px] font-black uppercase tracking-wider">
                  ✅ Confirmação e Promoção Escolar
                </span>
                <h3 className="text-base font-black text-slate-900 mt-1">
                  Confirmar Estudante para Próxima Classe
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Ajuste a classe de destino, nível de ensino ou troque o curso técnico.
                </p>
              </div>
              <button
                onClick={() => setConfirmModalStudent(null)}
                className="text-slate-400 hover:text-slate-600 font-black text-lg p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* DADOS ATUAIS DO ESTUDANTE */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-xs font-black text-slate-900">{confirmModalStudent.name}</span>
                <span className="text-[10px] font-mono bg-slate-200 text-slate-700 px-2 py-0.5 rounded font-bold">
                  Código: {confirmModalStudent.cardId}
                </span>
              </div>
              <div className="text-xs text-slate-600 font-medium flex flex-wrap gap-x-4 gap-y-1">
                <span>Classe Atual: <strong className="text-slate-800">{confirmModalStudent.grade}</strong></span>
                <span>Curso Atual: <strong className="text-indigo-600">{confirmModalStudent.course || 'Ensino Geral'}</strong></span>
              </div>
            </div>

            {/* FORMULÁRIO DE PROMOÇÃO E EDICAO DE DADOS */}
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-black text-slate-700 uppercase tracking-wider block">
                    Nova Classe / Próxima Classe
                  </label>
                  <select
                    value={confirmNewGrade}
                    onChange={(e) => setConfirmNewGrade(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    {['Iniciação', '1ª Classe', '2ª Classe', '3ª Classe', '4ª Classe', '5ª Classe', '6ª Classe', '7ª Classe', '8ª Classe', '9ª Classe', '10ª Classe', '11ª Classe', '12ª Classe', '13ª Classe'].map(g => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-black text-slate-700 uppercase tracking-wider block">
                    Nível de Ensino
                  </label>
                  <select
                    value={confirmNewLevel}
                    onChange={(e) => setConfirmNewLevel(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="Iniciação">Iniciação</option>
                    <option value="Ensino Primário">Ensino Primário</option>
                    <option value="Ensino Secundário">Ensino Secundário</option>
                    <option value="Ensino Médio">Ensino Médio</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-black text-slate-700 uppercase tracking-wider block">
                  Curso (Manter ou Trocar de Curso)
                </label>
                <select
                  value={confirmNewCourse}
                  onChange={(e) => setConfirmNewCourse(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="Ensino Geral">Ensino Geral</option>
                  <option value="Ciências Físicas e Biológicas">Ciências Físicas e Biológicas</option>
                  <option value="Ciências Económicas e Jurídicas">Ciências Económicas e Jurídicas</option>
                  <option value="Informática">Informática</option>
                  <option value="Análises Clínicas">Análises Clínicas</option>
                  <option value="Gestão de Empresas">Gestão de Empresas</option>
                  <option value="Contabilidade e Gestão">Contabilidade e Gestão</option>
                  <option value="Contabilidade">Contabilidade</option>
                  <option value="Gestão">Gestão</option>
                  <option value="Enfermagem">Enfermagem</option>
                  <option value="Construção Civil">Construção Civil</option>
                  <option value="Eletricidade">Eletricidade</option>
                  <option value="Mecânica">Mecânica</option>
                  <option value="Telecomunicações">Telecomunicações</option>
                  <option value="Agropecuária">Agropecuária</option>
                  <option value="Turismo">Turismo</option>
                  <option value="Outro">Outro (Digitar Novo Curso)</option>
                </select>
              </div>

              {confirmNewCourse === 'Outro' && (
                <div className="space-y-1">
                  <label className="text-[11px] font-black text-amber-800 uppercase tracking-wider block">
                    Nome do Novo Curso
                  </label>
                  <input
                    type="text"
                    required
                    value={confirmCustomCourse}
                    onChange={(e) => setConfirmCustomCourse(e.target.value)}
                    placeholder="Digite o nome do novo curso..."
                    className="w-full p-2.5 bg-amber-50 border border-amber-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-amber-500 outline-none"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[11px] font-black text-slate-700 uppercase tracking-wider block">
                  Ano Letivo
                </label>
                <input
                  type="text"
                  required
                  value={confirmAcademicYear}
                  onChange={(e) => setConfirmAcademicYear(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="2026"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmModalStudent(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveStudentPromotion}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-lg transition cursor-pointer"
              >
                Confirmar & Salvar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION FOR CONFIRMATION */}
      {confirmToastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 border border-emerald-700/50 animate-bounce">
          <span className="text-base">✅</span>
          <span className="text-xs font-bold">{confirmToastMessage}</span>
        </div>
      )}

      {/* FEEDBACK TOAST FOR SCANNED DOCUMENTS */}
      {scannedDocFeedback && (
        <div className="fixed bottom-6 left-6 z-50 bg-indigo-950 text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 border border-indigo-700/50 animate-fade-in">
          <span className="text-base">📸</span>
          <span className="text-xs font-bold">{scannedDocFeedback}</span>
        </div>
      )}

      {/* GLOBAL DOCUMENT CAMERA SCANNER MODAL FOR SECRETARIAT */}
      {isScannerModalOpen && (
        <DocumentCameraScannerModal
          isOpen={isScannerModalOpen}
          schoolId={user?.schoolId || 'demo'}
          currentUser={{
            id: user?.id || 'sec-admin',
            name: user?.name || 'Secretaria',
            role: user?.role || UserRole.ADMIN,
          }}
          studentsList={students.map(s => ({
            id: s.id,
            name: s.name,
            grade: s.grade
          }))}
          targetStudent={scannerModalStudent}
          initialCategory={scannerModalCategory}
          onDocumentSaved={(doc) => {
            setScannedDocFeedback(`Documento "${doc.title}" digitalizado com sucesso!`);
            setIsScannerModalOpen(false);
            setTimeout(() => setScannedDocFeedback(''), 5000);
          }}
          onClose={() => setIsScannerModalOpen(false)}
        />
      )}

    </div>
  );
};
