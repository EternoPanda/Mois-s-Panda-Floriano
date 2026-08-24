import { jsPDF } from 'jspdf';
import { School, Student, Teacher } from '../types';

/**
 * Generates and downloads the CEO general ecosystem report.
 */
export const downloadCEOReport = (schools: School[], enrollmentData: { name: string; alunos: number }[]) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const totalSchools = schools.length;
  const totalStudents = enrollmentData.reduce((acc, curr) => acc + curr.alunos, 0);
  const avgStudents = totalSchools > 0 ? Math.round(totalStudents / totalSchools) : 0;
  const premiumSchools = schools.filter(s => s.plan === 'Premium').length;

  const timestamp = new Date().toLocaleString('pt-BR');

  // --- PAGE 1: COVER & DASHBOARD OVERVIEW ---
  // Background accents
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, 210, 45, 'F');

  // Brand Name
  doc.setTextColor(52, 211, 153); // emerald-400
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(26);
  doc.text('Teu Futuro', 15, 20);

  doc.setTextColor(255, 255, 255);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('ECOSSISTEMA INTELIGENTE DE GESTÃO ESCOLAR', 15, 27);
  doc.text('Moisés Panda Floriano • Inovação Educacional pela Panda Goods', 15, 33);

  // Document Title Banner
  doc.setFillColor(248, 250, 252); // slate-50
  doc.rect(0, 45, 210, 20, 'F');
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.line(0, 65, 210, 65);

  doc.setTextColor(15, 23, 42); // slate-900
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('RELATÓRIO DE DESEMPENHO E MÉTRICAS GERAIS', 15, 57);

  doc.setTextColor(148, 163, 184); // slate-400
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`GERADO EM: ${timestamp}`, 155, 57);

  // Metric Boxes Layout
  const startY = 75;
  const cardWidth = 85;
  const cardHeight = 25;

  const drawMetricCard = (x: number, y: number, title: string, value: string | number, color: [number, number, number]) => {
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(241, 245, 249);
    doc.roundedRect(x, y, cardWidth, cardHeight, 3, 3, 'FD');

    // Accent line
    doc.setFillColor(color[0], color[1], color[2]);
    doc.rect(x, y, 3, cardHeight, 'F');

    // Title
    doc.setTextColor(148, 163, 184);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8);
    doc.text(title.toUpperCase(), x + 8, y + 8);

    // Value
    doc.setTextColor(15, 23, 42);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(String(value), x + 8, y + 18);
  };

  // Row 1
  drawMetricCard(15, startY, 'Total de Escolas', totalSchools, [59, 130, 246]); // blue
  drawMetricCard(110, startY, 'Alunos Ativos', totalStudents, [16, 185, 129]); // emerald

  // Row 2
  drawMetricCard(15, startY + 30, 'Média de Alunos / Escola', avgStudents, [99, 102, 241]); // indigo
  drawMetricCard(110, startY + 30, 'Adesão Premium', `${premiumSchools} Instituições`, [245, 158, 11]); // amber

  // Section 2: Chart Summary
  doc.setTextColor(15, 23, 42);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('DISTRIBUIÇÃO DA POPULAÇÃO ESTUDANTIL', 15, startY + 70);
  doc.line(15, startY + 72, 195, startY + 72);

  let barY = startY + 80;
  enrollmentData.forEach((item, index) => {
    // Label
    doc.setTextColor(71, 85, 105);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(item.name, 15, barY);

    // Mini enrollment value
    doc.setTextColor(15, 23, 42);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(`${item.alunos} Alunos`, 175, barY);

    // Horizontal visual bar representational scaling
    const maxVal = Math.max(...enrollmentData.map(d => d.alunos), 1);
    const pct = item.alunos / maxVal;
    const barWidth = 150 * pct;

    // Background track
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(15, barY + 2, 180, 4, 1, 1, 'F');

    // Colored active indicator
    const barColors = [[59, 130, 246], [16, 185, 129], [99, 102, 241], [245, 158, 11], [139, 92, 246]];
    const color = barColors[index % barColors.length];
    doc.setFillColor(color[0], color[1], color[2]);
    doc.roundedRect(15, barY + 2, barWidth, 4, 1, 1, 'F');

    barY += 16;
  });

  // Footer page 1
  doc.setTextColor(148, 163, 184);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.text('Página 1 de 2 • Teu Futuro Gestão Global', 15, 285);
  doc.text('Panda Goods Software Co.', 160, 285);

  // --- PAGE 2: DETAILED SCHOOL DIRECTORY ---
  doc.addPage();

  // Background Header Page 2
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 25, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Diretório de Escolas Parceiras', 15, 16);

  doc.setTextColor(52, 211, 153);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('RELATÓRIO EXECUTIVO COMPLETO', 155, 16);

  // Directory Table Headers
  const tableY = 35;
  doc.setFillColor(248, 250, 252);
  doc.rect(15, tableY, 180, 10, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.rect(15, tableY, 180, 10, 'D');

  doc.setTextColor(71, 85, 105);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('INSTITUIÇÃO', 18, tableY + 6);
  doc.text('PLANOS / ASSINATURA', 85, tableY + 6);
  doc.text('ALUNOS', 135, tableY + 6);
  doc.text('STATUS', 165, tableY + 6);

  let rowY = tableY + 10;
  schools.forEach((s) => {
    // Find active students for this school
    const matchingData = enrollmentData.find(e => e.name === s.name);
    const activeCount = matchingData ? matchingData.alunos : 0;

    doc.setDrawColor(241, 245, 249);
    doc.line(15, rowY + 10, 195, rowY + 10);

    // School Name
    doc.setTextColor(15, 23, 42);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(s.name, 18, rowY + 6);

    // School Details
    doc.setTextColor(148, 163, 184);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(7);
    doc.text(s.email, 18, rowY + 9);

    // Plan
    doc.setTextColor(15, 23, 42);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(s.plan, 85, rowY + 6);

    // Alunos
    doc.setTextColor(15, 23, 42);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(`${activeCount} Alunos`, 135, rowY + 6);

    // Status Pill Design
    if (s.status === 'active') {
      doc.setFillColor(209, 250, 229); // light green
      doc.roundedRect(165, rowY + 2.5, 18, 5, 1, 1, 'F');
      doc.setTextColor(5, 150, 105); // green-600
    } else {
      doc.setFillColor(254, 226, 226); // light red
      doc.roundedRect(165, rowY + 2.5, 18, 5, 1, 1, 'F');
      doc.setTextColor(220, 38, 38); // red-600
    }
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(7);
    doc.text(s.status.toUpperCase(), 168, rowY + 6);

    rowY += 11;
  });

  // Footer page 2
  doc.setTextColor(148, 163, 184);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.text('Página 2 de 2 • Relatório de Desempenho Global', 15, 285);
  doc.text('Moisés Panda Floriano', 160, 285);

  doc.save('Teu_Futuro_Relatorio_Ecossistema.pdf');
};

/**
 * Generates and downloads the detailed administrative school report.
 */
export const downloadSchoolReport = (
  schoolName: string,
  schoolPlan: string,
  schoolSettings: { email: string; whatsapp: string },
  students: Student[],
  teachers: Teacher[]
) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const timestamp = new Date().toLocaleString('pt-BR');
  const studentCount = students.length;
  const teacherCount = teachers.length;

  // Calculando alunos por níveis de ensino
  const levelsCount = {
    'Iniciação': students.filter(s => s.level === 'Iniciação').length,
    'Ensino Primário': students.filter(s => s.level === 'Ensino Primário').length,
    'Ensino Secundário': students.filter(s => s.level === 'Ensino Secundário').length,
    'Médio': students.filter(s => s.level === 'Médio').length,
  };

  // --- PAGE 1: EXECUTIVE DASHBOARD SUMMARY ---
  doc.setFillColor(22, 163, 74); // green-600
  doc.rect(0, 0, 210, 45, 'F');

  // School name & Brand
  doc.setTextColor(255, 255, 255);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(22);
  doc.text(schoolName.toUpperCase(), 15, 20);

  doc.setTextColor(240, 253, 244); // light green
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`PORTAL DA DIREÇÃO • RELATÓRIO INTEGRADO DE PERFORMANCE`, 15, 27);
  doc.text(`Plano Teu Futuro: ${schoolPlan} • Contato: ${schoolSettings.email} / Whatsapp: ${schoolSettings.whatsapp}`, 15, 33);

  // Report title and date
  doc.setFillColor(248, 250, 252); // slate-50
  doc.rect(0, 45, 210, 20, 'F');
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.line(0, 65, 210, 65);

  doc.setTextColor(15, 23, 42); // slate-900
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('BALANÇO GERAL DE RECURSOS E DISCENTES', 15, 57);

  doc.setTextColor(148, 163, 184); // slate-400
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`GERADO EM: ${timestamp}`, 155, 57);

  // Layout stats cards (4 blocks)
  const startY = 75;
  const cardWidth = 42;
  const cardHeight = 25;

  const drawMiniCard = (x: number, y: number, title: string, value: string | number, barColor: [number, number, number]) => {
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(241, 245, 249);
    doc.roundedRect(x, y, cardWidth, cardHeight, 3, 3, 'FD');

    // color bar
    doc.setFillColor(barColor[0], barColor[1], barColor[2]);
    doc.rect(x, y, 2, cardHeight, 'F');

    // title
    doc.setTextColor(148, 163, 184);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.text(title.toUpperCase(), x + 6, y + 8);

    // value
    doc.setTextColor(15, 23, 42);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(String(value), x + 6, y + 17);
  };

  drawMiniCard(15, startY, 'Total Alunos', studentCount, [22, 163, 74]);
  drawMiniCard(61, startY, 'Professores', teacherCount, [59, 130, 246]);
  drawMiniCard(107, startY, 'Adesão Médio', levelsCount['Médio'], [139, 92, 246]);
  drawMiniCard(153, startY, 'Ensino Básico', levelsCount['Ensino Primário'] + levelsCount['Iniciação'], [245, 158, 11]);

  // Section 2: Level Distribution
  doc.setTextColor(15, 23, 42);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('MATRÍCULAS ATIVAS POR GRAU DE ENSINO', 15, startY + 40);
  doc.line(15, startY + 42, 195, startY + 42);

  let lvlY = startY + 52;
  Object.entries(levelsCount).forEach(([level, count], index) => {
    doc.setTextColor(71, 85, 105);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(level, 15, lvlY);

    doc.setTextColor(15, 23, 42);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(`${count} Matrícula(s)`, 175, lvlY);

    const maxCount = Math.max(...Object.values(levelsCount), 1);
    const barW = 150 * (count / maxCount);

    doc.setFillColor(241, 245, 249);
    doc.roundedRect(15, lvlY + 2, 180, 4, 1, 1, 'F');

    const colPalette = [[22, 163, 74], [59, 130, 246], [99, 102, 241], [139, 92, 246]];
    const color = colPalette[index % colPalette.length];
    doc.setFillColor(color[0], color[1], color[2]);
    doc.roundedRect(15, lvlY + 2, barW, 4, 1, 1, 'F');

    lvlY += 15;
  });

  // Section 3: Summary of Teachers
  doc.setTextColor(15, 23, 42);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('QUADRO DOCENTE RESUMIDO', 15, lvlY + 10);
  doc.line(15, lvlY + 12, 195, lvlY + 12);

  // Render a simple list of teachers
  let tY = lvlY + 20;
  if (teachers.length === 0) {
    doc.setTextColor(148, 163, 184);
    doc.setFont('Helvetica', 'oblique');
    doc.setFontSize(9);
    doc.text('Nenhum professor registrado na base de dados.', 15, tY);
  } else {
    teachers.slice(0, 5).forEach((t) => {
      doc.setTextColor(15, 23, 42);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(9);
      doc.text(t.name, 15, tY);

      doc.setTextColor(148, 163, 184);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.text(t.email, 15, tY + 4.5);

      const assignsStr = t.assignments.map(a => `${a.grade}`).join(', ');
      doc.setTextColor(71, 85, 105);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.text(assignsStr ? `Classes: ${assignsStr}` : 'Sem atribuições', 110, tY);

      doc.setDrawColor(241, 245, 249);
      doc.line(15, tY + 7, 195, tY + 7);

      tY += 12;
    });

    if (teachers.length > 5) {
      doc.setTextColor(156, 163, 175);
      doc.setFont('Helvetica', 'oblique');
      doc.setFontSize(8);
      doc.text(`E mais ${teachers.length - 5} professores registrados no sistema escolar.`, 15, tY + 2);
    }
  }

  // Footer page 1
  doc.setTextColor(148, 163, 184);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.text('Página 1 de 2 • Teu Futuro Gestão de Escolas', 15, 285);
  doc.text('Panda Goods', 180, 285);

  // --- PAGE 2: FULL STUDENT REGISTER LIST ---
  doc.addPage();

  // Background Header Page 2
  doc.setFillColor(22, 163, 74);
  doc.rect(0, 0, 210, 25, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Registo Completo de Alunos', 15, 16);

  doc.setTextColor(240, 253, 244);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('RELAÇÃO DE MATRÍCULAS ATIVAS', 145, 16);

  // Student list table
  const tableY = 35;
  doc.setFillColor(248, 250, 252);
  doc.rect(15, tableY, 180, 10, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.rect(15, tableY, 180, 10, 'D');

  doc.setTextColor(71, 85, 105);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('NOME COMPLETO', 18, tableY + 6);
  doc.text('ID ACESSO', 85, tableY + 6);
  doc.text('GRAU / CLASSE', 120, tableY + 6);
  doc.text('TELEMÓVEL ENC.', 160, tableY + 6);

  let stdRowY = tableY + 10;
  
  if (students.length === 0) {
    doc.setTextColor(148, 163, 184);
    doc.setFont('Helvetica', 'oblique');
    doc.setFontSize(9);
    doc.text('Nenhum aluno cadastrado para este ano letivo.', 20, stdRowY + 10);
  } else {
    // Print up to 18 students to fit beautifully on page 2
    students.slice(0, 18).forEach((s) => {
      doc.setDrawColor(241, 245, 249);
      doc.line(15, stdRowY + 11, 195, stdRowY + 11);

      // Name
      doc.setTextColor(15, 23, 42);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.text(s.name, 18, stdRowY + 7);

      // Card / ID Acesso
      doc.setTextColor(5, 150, 105);
      doc.setFont('Courier', 'bold');
      doc.setFontSize(9);
      doc.text(s.cardId, 85, stdRowY + 7);

      // Grade
      doc.setTextColor(71, 85, 105);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(8);
      const displayGrade = s.level === 'Médio' && s.course ? `${s.grade} - ${s.course.slice(0,15)}...` : `${s.grade} (${s.level})`;
      doc.text(displayGrade, 120, stdRowY + 7);

      // Parent Phone
      doc.setTextColor(15, 23, 42);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(8);
      doc.text(s.parentPhone || 'Sem Número', 160, stdRowY + 7);

      stdRowY += 11;
    });

    if (students.length > 18) {
      doc.setTextColor(148, 163, 184);
      doc.setFont('Helvetica', 'oblique');
      doc.setFontSize(8);
      doc.text(`* Mostrando 18 de ${students.length} alunos inscritos. Para listagens completas aceda à aba Alunos.`, 15, stdRowY + 6);
    }
  }

  // Footer page 2
  doc.setTextColor(148, 163, 184);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.text('Página 2 de 2 • Relatório de Gestão da Escola', 15, 285);
  doc.text(schoolName, 160, 285);

  doc.save(`Teu_Futuro_Relatorio_${schoolName.replace(/\s+/g, '_')}.pdf`);
};
