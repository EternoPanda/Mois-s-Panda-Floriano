/**
 * CSV Exporter Utilities for Teu Futuro
 * Handles UTF-8 BOM formatted CSV generation and download
 * ensuring flawless compatibility with Excel, Google Sheets, LibreOffice, etc.
 */

import { AttendanceRecord, TeacherCandidate, Student } from '../types';

/**
 * Helper to escape CSV cell values according to RFC 4180
 */
const escapeCSV = (value: any): string => {
  if (value === null || value === undefined) {
    return '""';
  }
  const str = String(value).trim();
  // Replace double quotes with escaped double quotes
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
};

/**
 * Triggers browser download of generated CSV content
 */
const triggerDownload = (csvContent: string, fileName: string) => {
  // \uFEFF ensures UTF-8 BOM encoding for Portuguese accents in Microsoft Excel
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export interface AttendanceExportFilter {
  date?: string;
  startDate?: string;
  endDate?: string;
  grade?: string;
  level?: string;
  status?: string;
}

/**
 * Export Student Attendance list to CSV
 */
export const exportStudentAttendanceToCSV = (
  attendanceList: any[],
  schoolName: string = 'Teu Futuro - Gestão Escolar',
  filter?: AttendanceExportFilter
) => {
  const timestamp = new Date().toISOString().split('T')[0];
  const fileName = `Pauta_Frequencias_${schoolName.replace(/[^a-zA-Z0-9]/g, '_')}_${timestamp}.csv`;

  // Apply filters if provided
  let filtered = [...attendanceList];
  if (filter) {
    if (filter.date && filter.date !== 'all') {
      filtered = filtered.filter(a => a.date === filter.date);
    }
    if (filter.grade && filter.grade !== 'all' && filter.grade !== 'Todas') {
      filtered = filtered.filter(a => a.grade === filter.grade || a.className === filter.grade);
    }
    if (filter.status && filter.status !== 'all' && filter.status !== 'Todas') {
      filtered = filtered.filter(a => 
        (a.status || '').toLowerCase() === filter.status?.toLowerCase()
      );
    }
  }

  // Calculate statistics
  const total = filtered.length;
  const presents = filtered.filter(a => (a.status || '').toLowerCase().includes('presen')).length;
  const absents = filtered.filter(a => (a.status || '').toLowerCase().includes('falta') || (a.status || '').toLowerCase().includes('ausen')).length;
  const lates = filtered.filter(a => (a.status || '').toLowerCase().includes('atras')).length;
  const attendanceRate = total > 0 ? ((presents / total) * 100).toFixed(1) + '%' : '0%';

  const headers = [
    'Nº',
    'Data',
    'ID Aluno / Processo',
    'Nome Completo do Estudante',
    'Nível de Ensino',
    'Classe / Turma',
    'Disciplina / Módulo',
    'Estado de Presença',
    'Falta Justificada',
    'Motivo da Justificação',
    'Registado Por'
  ];

  const rows = filtered.map((record, index) => [
    index + 1,
    record.date || record.timestamp?.split('T')[0] || '-',
    record.studentId || record.cardId || '-',
    record.studentName || 'Estudante',
    record.level || record.educationLevel || '-',
    record.grade || record.className || '-',
    record.subject || record.discipline || 'Geral',
    record.status || 'Presente',
    record.justified ? 'Sim' : 'Não',
    record.justificationReason || record.reason || '-',
    record.recordedBy || record.teacherName || record.supervisor || 'Secretaria / Professor'
  ]);

  // Build CSV content with institution header metadata
  const metaLines = [
    `"RELATÓRIO OFICIAL DE CONTROLO DE FREQUÊNCIAS E PRESENÇAS"`,
    `"Instituição:","${schoolName}"`,
    `"Data de Emissão:","${new Date().toLocaleDateString('pt-PT')} às ${new Date().toLocaleTimeString('pt-PT')}"`,
    `"Total de Registos:","${total}","Presenças:","${presents}","Faltas:","${absents}","Atrasos:","${lates}","Taxa de Assiduidade:","${attendanceRate}"`,
    `""` // blank separator
  ];

  const headerLine = headers.map(escapeCSV).join(',');
  const rowLines = rows.map(row => row.map(escapeCSV).join(','));

  const csvContent = [...metaLines, headerLine, ...rowLines].join('\r\n');
  triggerDownload(csvContent, fileName);
  return { success: true, count: filtered.length, fileName };
};

export interface CandidateExportFilter {
  province?: string;
  subject?: string;
  degree?: string;
  experience?: string;
  status?: string;
}

/**
 * Export Teacher Applicant list (Banco de Talentos) to CSV
 */
export const exportTeacherApplicantsToCSV = (
  candidatesList: TeacherCandidate[],
  filter?: CandidateExportFilter,
  schoolName: string = 'Banco de Talentos - Teu Futuro'
) => {
  const timestamp = new Date().toISOString().split('T')[0];
  const fileName = `Candidatos_Banco_Talentos_Docentes_${timestamp}.csv`;

  let filtered = [...candidatesList];
  if (filter) {
    if (filter.province && filter.province !== 'Todas as Províncias' && filter.province !== 'all') {
      filtered = filtered.filter(c => c.province === filter.province);
    }
    if (filter.subject && filter.subject !== 'Todas as Disciplinas' && filter.subject !== 'all') {
      filtered = filtered.filter(c => c.subjects?.includes(filter.subject!));
    }
    if (filter.degree && filter.degree !== 'all') {
      filtered = filtered.filter(c => c.academicDegree === filter.degree);
    }
    if (filter.status && filter.status !== 'all') {
      filtered = filtered.filter(c => c.status === filter.status);
    }
  }

  const headers = [
    'Nº',
    'Nº Protocolo',
    'Nome Completo',
    'Email de Contacto',
    'Telefone / WhatsApp',
    'Género',
    'Data de Nascimento',
    'Província',
    'Município',
    'Endereço / Bairro',
    'Grau Académico',
    'Instituição de Ensino Superior',
    'Curso / Especialidade',
    'Ano de Conclusão',
    'Níveis de Ensino Elegíveis',
    'Disciplinas / Especialidades',
    'Anos de Experiência',
    'Competências & Especialidades',
    'Regime de Trabalho Pretendido',
    'Pretensão Salarial',
    'Estado da Candidatura',
    'Data de Registo / Submissão',
    'Avaliação / Pontuação',
    'Notas & Observações Internas'
  ];

  const rows = filtered.map((c, index) => [
    index + 1,
    c.protocolNumber || `CAND-${c.id}`,
    c.fullName || '-',
    c.email || '-',
    c.whatsapp || '-',
    c.gender || '-',
    c.birthDate || '-',
    c.province || '-',
    c.municipality || '-',
    c.address || '-',
    c.academicDegree || '-',
    c.institutionName || '-',
    c.courseGraduated || '-',
    c.graduationYear || '-',
    Array.isArray(c.teachingLevels) ? c.teachingLevels.join('; ') : '-',
    Array.isArray(c.subjects) ? c.subjects.join('; ') : '-',
    c.experienceYears !== undefined ? `${c.experienceYears} Anos` : '-',
    Array.isArray(c.skills) ? c.skills.join('; ') : '-',
    c.workRegime || 'Tempo Inteiro',
    c.salaryExpectation || 'A Combinar',
    c.status === 'available' ? 'Disponível' : c.status === 'interviewing' ? 'Em Entrevista' : c.status === 'hired' ? 'Contratado' : 'Em Análise',
    c.createdAt ? new Date(c.createdAt).toLocaleDateString('pt-PT') : '-',
    c.rating ? `${c.rating} / 5` : '-',
    c.internalNotes || '-'
  ]);

  const metaLines = [
    `"BANCO DE TALENTOS DOCENTES - LISTA OFICIAL DE CANDIDATURAS"`,
    `"Origem:","${schoolName}"`,
    `"Data de Exportação:","${new Date().toLocaleDateString('pt-PT')} às ${new Date().toLocaleTimeString('pt-PT')}"`,
    `"Total de Candidatos Exportados:","${filtered.length}"`,
    `""`
  ];

  const headerLine = headers.map(escapeCSV).join(',');
  const rowLines = rows.map(row => row.map(escapeCSV).join(','));

  const csvContent = [...metaLines, headerLine, ...rowLines].join('\r\n');
  triggerDownload(csvContent, fileName);
  return { success: true, count: filtered.length, fileName };
};

/**
 * Export Students and Registered Guardians list to CSV
 */
export const exportStudentsAndGuardiansToCSV = (
  studentsList: Student[],
  schoolName: string = 'Teu Futuro - Gestão Escolar'
) => {
  const timestamp = new Date().toISOString().split('T')[0];
  const fileName = `Alunos_Encarregados_${schoolName.replace(/[^a-zA-Z0-9]/g, '_')}_${timestamp}.csv`;

  const headers = [
    'Nº',
    'Nº de Processo / Cartão',
    'Nome do Estudante',
    'Nível de Ensino',
    'Classe / Turma',
    'Curso',
    'Ano Letivo',
    'Estado da Matrícula',
    'Nome do Pai',
    'Nome da Mãe',
    'Telefone Encarregado (Principal)',
    'Telefone Encarregado (Secundário)',
    'Parentesco / Tipo de Tutor',
    'Província / Município',
    'NIF / BI do Aluno'
  ];

  const rows = studentsList.map((s, index) => [
    index + 1,
    s.cardId || s.processNumber || s.id,
    s.name || '-',
    s.level || '-',
    s.grade || '-',
    s.course || 'Geral',
    s.academicYear || '-',
    s.status === 'active' ? 'Ativo' : 'Inativo',
    s.fatherName || '-',
    s.motherName || '-',
    s.parentPhone || '-',
    s.parentPhoneSecondary || '-',
    s.guardianRelationship || s.guardianType || 'Encarregado de Educação',
    s.province || s.address || '-',
    s.biNumber || s.nif || '-'
  ]);

  const metaLines = [
    `"DIRETÓRIO OFICIAL DE ALUNOS E CONTACTOS DE ENCARREGADOS REGISTADOS"`,
    `"Instituição:","${schoolName}"`,
    `"Data de Emissão:","${new Date().toLocaleDateString('pt-PT')} às ${new Date().toLocaleTimeString('pt-PT')}"`,
    `"Total de Estudantes Registados:","${studentsList.length}"`,
    `""`
  ];

  const headerLine = headers.map(escapeCSV).join(',');
  const rowLines = rows.map(row => row.map(escapeCSV).join(','));

  const csvContent = [...metaLines, headerLine, ...rowLines].join('\r\n');
  triggerDownload(csvContent, fileName);
  return { success: true, count: studentsList.length, fileName };
};
