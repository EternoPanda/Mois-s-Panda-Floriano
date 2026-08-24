import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  FileSpreadsheet, Plus, Trash, Download, Edit, Check, X, 
  Upload, Save, FileUp, FileText, CheckCircle, RefreshCw, Sliders, ChevronRight
} from 'lucide-react';
import { Student, School, User, UserRole } from '../types';

export interface PautaTemplate {
  id: string;
  title: string;
  grade: string;       // e.g. "10ª Classe", "11ª Classe"
  course: string;      // e.g. "Informática", "Contabilidade e Gestão" or "Todos"
  academicYear: string;// e.g. "2024/2025" or "2025/2026"
  createdAt: string;
  columns: string[];   // e.g. ["Nº", "Nome do Aluno", "MAC", "NPP", "NPT", "Média", "Resultado"]
  isCustom?: boolean;
  targetSchoolId?: string; // Specific school ID or undefined/blank for Global
  blockedSchools?: string[]; // List of school IDs blocked from this template
  isGlobal?: boolean;      // True if created by CEO
}

// Stores actual grades filled by schools for a specific pauta
export interface PautaSchoolData {
  pautaId: string;
  schoolId: string;
  updatedAt: string;
  rows: {
    id: string; // usually studentId or processNumber
    studentName: string;
    studentProcess?: string;
    grades: Record<string, string>; // column -> grade value
  }[];
}

interface PautaConsoleProps {
  user?: User | null;
  currentSchool?: School | null; // Null if Admin/CEO
  isAdmin?: boolean;             // True if CEO
  schoolsList?: School[];        // List of schools for CEO
  allStudents?: Student[];       // List of all students in the school (for School mode)
  addAuditLog?: (action: string, category: any, details: string) => void;
}

export function PautaConsole({
  user = null,
  currentSchool = null,
  isAdmin = false,
  schoolsList = [],
  allStudents = [],
  addAuditLog
}: PautaConsoleProps) {
  // --- STATE ---
  const [pautas, setPautas] = useState<PautaTemplate[]>([]);
  const [selectedPauta, setSelectedPauta] = useState<PautaTemplate | null>(null);
  const [schoolData, setSchoolData] = useState<PautaSchoolData | null>(null);
  const [activeSpreadsheetCell, setActiveSpreadsheetCell] = useState<{ row: number; col: string } | null>(null);
  const [versions, setVersions] = useState<any[]>([]);
  const [showHistory, setShowHistory] = useState<boolean>(false);

  // CEO Specific RBAC State
  const [ceoSelectedSchoolId, setCeoSelectedSchoolId] = useState<string>('admin-preview');

  // Derive active school from user context
  const activeSchoolId = useMemo(() => {
    if (user?.role === UserRole.CEO || isAdmin) {
      return ceoSelectedSchoolId;
    }
    return user?.schoolId || currentSchool?.id || 'demo';
  }, [user, isAdmin, ceoSelectedSchoolId, currentSchool]);

  const activeSchoolName = useMemo(() => {
    if (user?.role === UserRole.CEO || isAdmin) {
      if (ceoSelectedSchoolId === 'admin-preview') {
        return 'Administração Central';
      }
      const found = schoolsList.find(s => s.id === ceoSelectedSchoolId);
      return found ? found.name : 'Administração Central';
    }
    return currentSchool?.name || user?.name || 'Minha Escola';
  }, [user, isAdmin, ceoSelectedSchoolId, schoolsList, currentSchool]);

  // Read only for Student or Guardian
  const isReadOnly = useMemo(() => {
    return user?.role === UserRole.STUDENT || user?.role === UserRole.GUARDIAN;
  }, [user]);
  
  // Filters
  const [filterGrade, setFilterGrade] = useState<string>('all');
  const [filterCourse, setFilterCourse] = useState<string>('all');
  
  // CEO Modal / Form State for creating templates
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPauta, setNewPauta] = useState({
    title: '',
    grade: '10ª Classe',
    course: 'Informática',
    academicYear: '2024/2025',
    columnsType: 'medio-tecnico' as 'geral' | 'medio-tecnico' | 'personalizado',
    customColumns: 'MAC;NPP;NPT;Média;Resultado',
    visibilityType: 'global' as 'global' | 'school',
    targetSchoolId: ''
  });

  // Drag and drop / file upload state
  const [dragActive, setDragActive] = useState(false);
  const [importedRows, setImportedRows] = useState<any[]>([]);
  const [importedCols, setImportedCols] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load and Seed Pautas
  useEffect(() => {
    const loadPautasData = () => {
      let saved = localStorage.getItem('teu_futuro_pautas');
      let loadedPautas: PautaTemplate[] = [];
      
      if (saved) {
        try {
          loadedPautas = JSON.parse(saved);
        } catch (e) {
          console.error("Error parsing saved pautas", e);
        }
      }

      // Seed default pautas if none exist
      if (loadedPautas.length === 0) {
        const defaultTemplates: PautaTemplate[] = [
          {
            id: 'pauta-1',
            title: 'Pauta Geral de Avaliação - 1º Trimestre',
            grade: '10ª Classe',
            course: 'Informática',
            academicYear: '2024/2025',
            createdAt: new Date().toISOString(),
            columns: ['Nº', 'Nº Processo', 'Nome do Aluno', 'MAC 1', 'NPP 1', 'NPT 1', 'Média Trimestral', 'Resultado']
          },
          {
            id: 'pauta-2',
            title: 'Pauta de Lançamento de Notas - Contabilidade',
            grade: '11ª Classe',
            course: 'Contabilidade e Gestão',
            academicYear: '2024/2025',
            createdAt: new Date().toISOString(),
            columns: ['Nº', 'Nº Processo', 'Nome do Aluno', 'MAC 1', 'NPP 1', 'NPT 1', 'Média Trimestral', 'Resultado']
          },
          {
            id: 'pauta-3',
            title: 'Pauta de Avaliação - Ensino Secundário',
            grade: '7ª Classe',
            course: 'Geral',
            academicYear: '2024/2025',
            createdAt: new Date().toISOString(),
            columns: ['Nº', 'Nº Processo', 'Nome do Aluno', 'MAC 1', 'NPP 1', 'NPT 1', 'Média Trimestral', 'Resultado']
          }
        ];
        localStorage.setItem('teu_futuro_pautas', JSON.stringify(defaultTemplates));
        loadedPautas = defaultTemplates;
      }

      setPautas(loadedPautas);
    };

    loadPautasData();
    const interval = setInterval(loadPautasData, 4000);
    return () => clearInterval(interval);
  }, []);

  // Filter students based on template's Grade and Course
  const filteredStudents = useMemo(() => {
    if (!selectedPauta) return [];
    return allStudents.filter(student => {
      // Normalise values for matching
      const sGrade = (student.grade || '').toLowerCase().replace(/\s+/g, '');
      const pGrade = (selectedPauta.grade || '').toLowerCase().replace(/\s+/g, '');
      const sCourse = (student.course || '').toLowerCase().trim();
      const pCourse = (selectedPauta.course || '').toLowerCase().trim();

      const gradeMatch = sGrade === pGrade;
      const courseMatch = pCourse === 'geral' || pCourse === 'todos' || sCourse.includes(pCourse) || pCourse.includes(sCourse);
      
      return gradeMatch && courseMatch;
    });
  }, [selectedPauta, allStudents]);

  const loadVersions = (pautaId: string, schoolId: string) => {
    const historyKey = `tf_pauta_history_${pautaId}_${schoolId}`;
    const saved = localStorage.getItem(historyKey);
    if (saved) {
      try {
        setVersions(JSON.parse(saved));
      } catch (e) {
        console.error("Error loading version history", e);
      }
    } else {
      setVersions([]);
    }
  };

  // Load or construct school-specific data when a Pauta is selected
  useEffect(() => {
    if (!selectedPauta) {
      setSchoolData(null);
      setVersions([]);
      setShowHistory(false);
      return;
    }

    const schoolId = activeSchoolId;
    const storageKey = `tf_pauta_data_${selectedPauta.id}_${schoolId}`;
    const savedData = localStorage.getItem(storageKey);

    loadVersions(selectedPauta.id, schoolId);

    if (savedData) {
      try {
        setSchoolData(JSON.parse(savedData));
        return;
      } catch (e) {
        console.error("Error parsing saved school pauta data", e);
      }
    }

    // Otherwise, construct a clean initial state pre-populated with students
    let initialRows: any[] = [];
    
    // If the school has matching students, pre-populate them
    if (filteredStudents.length > 0) {
      initialRows = filteredStudents.map((st, idx) => {
        const initialGrades: Record<string, string> = {};
        selectedPauta.columns.forEach(col => {
          if (col !== 'Nº' && col !== 'Nº Processo' && col !== 'Nome do Aluno') {
            if (col === 'Resultado') {
              initialGrades[col] = 'Em Avaliação';
            } else if (col.includes('Média')) {
              initialGrades[col] = '0';
            } else {
              initialGrades[col] = ''; // blank for notes
            }
          }
        });

        return {
          id: st.id,
          studentName: st.name,
          studentProcess: st.processNumber || st.cardId || `PROC-${1000 + idx}`,
          grades: initialGrades
        };
      });
    } else {
      // Seed some nice mock students if the school currently has no students in this class/course
      const mockNames = [
        'Adão Floriano', 'Sandra Mendes', 'Paulo Jorge', 'Lurdes Neto', 
        'Mariano Agostinho', 'Francisca Kipipa', 'Sebastião Amado', 'Teresa Bento'
      ];
      initialRows = mockNames.map((name, idx) => {
        const initialGrades: Record<string, string> = {};
        selectedPauta.columns.forEach(col => {
          if (col !== 'Nº' && col !== 'Nº Processo' && col !== 'Nome do Aluno') {
            if (col === 'Resultado') {
              initialGrades[col] = 'Em Avaliação';
            } else if (col.includes('Média')) {
              initialGrades[col] = '0';
            } else {
              initialGrades[col] = '';
            }
          }
        });

        return {
          id: `student-mock-${idx}`,
          studentName: name,
          studentProcess: `PROC-10${42 + idx}`,
          grades: initialGrades
        };
      });
    }

    const freshData: PautaSchoolData = {
      pautaId: selectedPauta.id,
      schoolId: schoolId,
      updatedAt: new Date().toISOString(),
      rows: initialRows
    };

    setSchoolData(freshData);
  }, [selectedPauta?.id, activeSchoolId, filteredStudents.length]);

  // Recalculate average formula automatically
  const handleCellChange = (rowIndex: number, colName: string, value: string) => {
    if (!schoolData) return;

    // Validate numeric grade (usually 0 to 20 in Angola)
    let processedValue = value;
    if (colName !== 'Resultado' && !isNaN(Number(value)) && value.trim() !== '') {
      const num = Number(value);
      if (num < 0) processedValue = '0';
      if (num > 20) processedValue = '20';
    }

    const updatedRows = [...schoolData.rows];
    const targetRow = { ...updatedRows[rowIndex] };
    const updatedGrades = { ...targetRow.grades, [colName]: processedValue };

    // AUTOMATIC RECALCULATION FORMULA: Média Trimestral / Média
    // Checks if columns like MAC, NPP, NPT exist
    const subGrades: number[] = [];
    selectedPauta?.columns.forEach(col => {
      // Collect MAC, NPP, NPT columns
      if (col !== colName && (col.includes('MAC') || col.includes('NPP') || col.includes('NPT')) && !col.includes('Média')) {
        const val = Number(updatedGrades[col]);
        if (!isNaN(val) && updatedGrades[col] !== '') {
          subGrades.push(val);
        }
      }
    });

    // Add current changed cell if it is MAC/NPP/NPT
    if ((colName.includes('MAC') || colName.includes('NPP') || colName.includes('NPT')) && !colName.includes('Média')) {
      const val = Number(processedValue);
      if (!isNaN(val) && processedValue !== '') {
        subGrades.push(val);
      }
    }

    // Recalculate average if we have components
    if (subGrades.length > 0) {
      const sum = subGrades.reduce((a, b) => a + b, 0);
      const average = Math.round((sum / subGrades.length) * 10) / 10; // 1 decimal place

      // Find average column
      const avgCol = selectedPauta?.columns.find(col => col.includes('Média'));
      if (avgCol) {
        updatedGrades[avgCol] = String(average);

        // Find outcome column ("Resultado")
        const resCol = selectedPauta?.columns.find(col => col === 'Resultado');
        if (resCol) {
          updatedGrades[resCol] = average >= 9.5 ? 'Aprovado' : 'Recuperação';
        }
      }
    }

    targetRow.grades = updatedGrades;
    updatedRows[rowIndex] = targetRow;

    setSchoolData({
      ...schoolData,
      rows: updatedRows,
      updatedAt: new Date().toISOString()
    });
  };

  // Save the school edited pauta to localStorage
  const handleSavePautaData = () => {
    if (!selectedPauta || !schoolData) return;
    const schoolId = activeSchoolId;
    const storageKey = `tf_pauta_data_${selectedPauta.id}_${schoolId}`;

    localStorage.setItem(storageKey, JSON.stringify(schoolData));

    // Save snapshot to history
    const historyKey = `tf_pauta_history_${selectedPauta.id}_${schoolId}`;
    const currentHistory = JSON.parse(localStorage.getItem(historyKey) || '[]');
    const newVersion = {
      id: `v-${Date.now()}`,
      timestamp: new Date().toISOString(),
      rows: JSON.parse(JSON.stringify(schoolData.rows)),
      savedBy: user?.name || activeSchoolName
    };
    const updatedHistory = [newVersion, ...currentHistory].slice(0, 15);
    localStorage.setItem(historyKey, JSON.stringify(updatedHistory));
    setVersions(updatedHistory);

    // Audit Log Integration
    if (addAuditLog) {
      addAuditLog(
        `PAUTA_EDIT_${selectedPauta.id}`,
        'Registos Académicos',
        `Pauta de lançamento "${selectedPauta.title}" editada e guardada para ${activeSchoolName} no sistema.`
      );
    }

    alert('Alterações na pauta de notas gravadas com sucesso!');
  };

  const handleRestoreVersion = (version: any) => {
    if (!schoolData || !selectedPauta) return;
    if (!window.confirm(`Tem a certeza que deseja restaurar a versão de ${new Date(version.timestamp).toLocaleString('pt-AO')}? Todas as alterações não guardadas serão substituídas.`)) return;

    const restoredData: PautaSchoolData = {
      ...schoolData,
      rows: JSON.parse(JSON.stringify(version.rows)),
      updatedAt: new Date().toISOString()
    };

    setSchoolData(restoredData);
    
    const schoolId = activeSchoolId;
    const storageKey = `tf_pauta_data_${selectedPauta.id}_${schoolId}`;
    localStorage.setItem(storageKey, JSON.stringify(restoredData));

    // Save restaurado as a new history log
    const historyKey = `tf_pauta_history_${selectedPauta.id}_${schoolId}`;
    const newVersion = {
      id: `v-${Date.now()}`,
      timestamp: new Date().toISOString(),
      rows: restoredData.rows,
      savedBy: user?.name || activeSchoolName,
      comment: `Restaurado da versão de ${new Date(version.timestamp).toLocaleString('pt-AO')}`
    };
    const updatedHistory = [newVersion, ...versions].slice(0, 15);
    localStorage.setItem(historyKey, JSON.stringify(updatedHistory));
    setVersions(updatedHistory);

    alert('Versão anterior restaurada com sucesso!');
  };

  // Download excel CSV format compatible with MS Excel (semicolon + UTF-8 BOM)
  const handleDownloadCSV = () => {
    if (!selectedPauta || !schoolData) return;

    let csvContent = "\uFEFF"; // UTF-8 BOM for Portuguese accents in Excel

    // Title Block
    csvContent += `PAUTA ELETRÓNICA DE NOTAS - TEU FUTURO\r\n`;
    csvContent += `Instituição:;${activeSchoolName}\r\n`;
    csvContent += `Pauta:;${selectedPauta.title}\r\n`;
    csvContent += `Classe:;${selectedPauta.grade};Curso:;${selectedPauta.course}\r\n`;
    csvContent += `Ano Letivo:;${selectedPauta.academicYear}\r\n\r\n`;

    // Headers
    const headers = selectedPauta.columns.join(";");
    csvContent += headers + "\r\n";

    // Data rows
    schoolData.rows.forEach((row, index) => {
      const line = selectedPauta.columns.map(col => {
        if (col === 'Nº') return String(index + 1);
        if (col === 'Nº Processo') return row.studentProcess || '';
        if (col === 'Nome do Aluno') return row.studentName;
        return row.grades[col] || '';
      });
      csvContent += line.join(";") + "\r\n";
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${selectedPauta.title.replace(/[\s\/]/g, '_')}_${activeSchoolName.replace(/[\s\/]/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- DRAG AND DROP EXCEL SIMULATOR PARSER ---
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  // Parse excel file (or CSV) in standard text or simulate spreadsheet columns structure
  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (!text) return;

      // Simple robust CSV / TSV spreadsheet parser
      const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
      if (lines.length < 1) return;

      // Attempt to find headers and data
      const delimiter = text.includes(';') ? ';' : text.includes('\t') ? '\t' : ',';
      
      // Let's parse columns
      const headerLine = lines[0].replace('\uFEFF', ''); // remove BOM
      const parsedCols = headerLine.split(delimiter).map(c => c.trim().replace(/"/g, ''));

      // Parse records
      const records = lines.slice(1).map((line, idx) => {
        const parts = line.split(delimiter).map(p => p.trim().replace(/"/g, ''));
        const gradesMap: Record<string, string> = {};
        
        let sName = `Aluno Importado ${idx + 1}`;
        let sProc = `PROC-${1000 + idx}`;

        parsedCols.forEach((col, cIdx) => {
          const val = parts[cIdx] || '';
          if (col.toLowerCase() === 'nome do aluno' || col.toLowerCase() === 'nome') {
            sName = val;
          } else if (col.toLowerCase() === 'nº processo' || col.toLowerCase() === 'processo') {
            sProc = val;
          } else if (col !== 'Nº' && col !== '') {
            gradesMap[col] = val;
          }
        });

        return {
          id: `imported-${idx}-${Date.now()}`,
          studentName: sName,
          studentProcess: sProc,
          grades: gradesMap
        };
      });

      setImportedCols(parsedCols.filter(c => c !== 'Nº'));
      setImportedRows(records);
      
      // Auto fill CEO modal custom columns text
      const filteredCols = parsedCols.filter(c => c !== 'Nº' && c !== 'Nº Processo' && c !== 'Nome do Aluno');
      setNewPauta(prev => ({
        ...prev,
        customColumns: filteredCols.join(';')
      }));

      alert(`Ficheiro Excel "${file.name}" carregado com sucesso! Foram identificadas ${parsedCols.length} colunas e ${records.length} registos de alunos.`);
    };
    reader.readAsText(file);
  };

  const handleToggleBlockPauta = (pautaId: string) => {
    const targetSchool = activeSchoolId;
    if (targetSchool === 'admin-preview') {
      alert('Selecione uma escola específica para a poder bloquear/desbloquear.');
      return;
    }

    const updatedPautas = pautas.map(p => {
      if (p.id === pautaId) {
        const blocked = p.blockedSchools || [];
        const isBlocked = blocked.includes(targetSchool);
        const newBlocked = isBlocked 
          ? blocked.filter(id => id !== targetSchool) 
          : [...blocked, targetSchool];
        return { ...p, blockedSchools: newBlocked };
      }
      return p;
    });

    setPautas(updatedPautas);
    localStorage.setItem('teu_futuro_pautas', JSON.stringify(updatedPautas));

    const pName = pautas.find(p => p.id === pautaId)?.title;
    const isNowBlocked = updatedPautas.find(p => p.id === pautaId)?.blockedSchools?.includes(targetSchool);
    alert(`Pauta "${pName}" foi ${isNowBlocked ? '🛑 BLOQUEADA' : '✅ DESBLOQUEADA'} para a escola selecionada!`);
  };

  // submits new template to system
  const handleCreateTemplateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPauta.title.trim()) {
      alert('Por favor, defina um título para a pauta.');
      return;
    }

    // Determine columns
    let pCols: string[] = ['Nº', 'Nº Processo', 'Nome do Aluno'];
    if (newPauta.columnsType === 'geral') {
      pCols = [...pCols, 'MAC', 'NPP', 'NPT', 'Média', 'Resultado'];
    } else if (newPauta.columnsType === 'medio-tecnico') {
      pCols = [...pCols, 'Avaliação Contínua (MAC)', 'Prova Escrita (NPP)', 'Trabalho (NPT)', 'Média Trimestral', 'Resultado'];
    } else {
      // Split customColumns text by semicolon
      const customParts = newPauta.customColumns.split(';').map(c => c.trim()).filter(c => c !== '');
      pCols = [...pCols, ...customParts];
    }

    // Determine visibility
    let targetId: string | undefined = undefined;
    let isGlobalFlag = true;

    if (user?.role === UserRole.CEO || isAdmin) {
      if (newPauta.visibilityType === 'school' && newPauta.targetSchoolId) {
        targetId = newPauta.targetSchoolId;
        isGlobalFlag = false;
      }
    } else {
      // School Admin can only create internal school models
      targetId = activeSchoolId;
      isGlobalFlag = false;
    }

    // Save template
    const template: PautaTemplate = {
      id: `pauta-template-${Date.now()}`,
      title: newPauta.title,
      grade: newPauta.grade,
      course: newPauta.course,
      academicYear: newPauta.academicYear,
      createdAt: new Date().toISOString(),
      columns: pCols,
      isCustom: true,
      targetSchoolId: targetId,
      isGlobal: isGlobalFlag,
      blockedSchools: []
    };

    const updatedPautas = [...pautas, template];
    setPautas(updatedPautas);
    localStorage.setItem('teu_futuro_pautas', JSON.stringify(updatedPautas));

    // If we imported files, let's also pre-save this data for the target active school
    if (importedRows.length > 0) {
      const storageKey = `tf_pauta_data_${template.id}_${activeSchoolId}`;
      const freshData: PautaSchoolData = {
        pautaId: template.id,
        schoolId: activeSchoolId,
        updatedAt: new Date().toISOString(),
        rows: importedRows.map(row => {
          // ensure columns exist
          const filledGrades: Record<string, string> = {};
          pCols.forEach(col => {
            if (col !== 'Nº' && col !== 'Nº Processo' && col !== 'Nome do Aluno') {
              filledGrades[col] = row.grades[col] || '';
            }
          });
          return {
            ...row,
            grades: filledGrades
          };
        })
      };
      localStorage.setItem(storageKey, JSON.stringify(freshData));
    }

    setShowCreateModal(false);
    // reset form
    setNewPauta({
      title: '',
      grade: '10ª Classe',
      course: 'Informática',
      academicYear: '2024/2025',
      columnsType: 'medio-tecnico',
      customColumns: 'MAC;NPP;NPT;Média;Resultado',
      visibilityType: 'global',
      targetSchoolId: ''
    });
    setImportedRows([]);
    setImportedCols([]);
    alert(`Modelo de Pauta "${template.title}" anexado com sucesso!`);
  };

  // CEO Deletes Pauta template
  const handleDeleteTemplate = (id: string, name: string) => {
    if (!window.confirm(`Tem a certeza que deseja eliminar a pauta de notas "${name}" do sistema?`)) return;
    
    const updated = pautas.filter(p => p.id !== id);
    setPautas(updated);
    localStorage.setItem('teu_futuro_pautas', JSON.stringify(updated));
    setSelectedPauta(null);
  };

  // Filter templates listed based on grade, course, global availability and blocked lists
  const filteredTemplatesList = useMemo(() => {
    return pautas.filter(p => {
      // 1. Filter by grade and course selection
      const matchGrade = filterGrade === 'all' || p.grade === filterGrade;
      const matchCourse = filterCourse === 'all' || p.course === filterCourse;
      
      if (!matchGrade || !matchCourse) return false;

      // 2. CEO can see all templates
      if (user?.role === UserRole.CEO || isAdmin) {
        return true;
      }

      // 3. Block check: If this template is blocked for the current active school, hide it
      if (p.blockedSchools?.includes(activeSchoolId)) {
        return false;
      }

      // 4. Visibility check: must be global or match the school ID
      const isGlobal = !p.targetSchoolId || p.targetSchoolId === '' || p.isGlobal;
      const isTargetedToMe = p.targetSchoolId === activeSchoolId;

      return isGlobal || isTargetedToMe;
    });
  }, [pautas, filterGrade, filterCourse, user, activeSchoolId, isAdmin]);

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* 1. INTERFACE HEADER */}
      <div className="bg-white p-8 rounded-[2.5rem] shadow-md border border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-black text-blue-600 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-full uppercase tracking-wider">
              {isAdmin ? 'Módulo Administrativo' : 'Módulo Pedagógico'}
            </span>
            <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-1 rounded-full font-black uppercase">
              Excel Grid Integrado
            </span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            Pauta Eletrónica de Lançamento de Notas
          </h2>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-0.5">
            {isAdmin 
              ? 'Carregar matrizes, gerir pautas de avaliação e anexá-las a classes e cursos específicos.'
              : 'Preencher notas dos estudantes em grelhas estilo planilha eletrónica de alta performance.'
            }
          </p>
        </div>

        <div className="flex gap-2">
          {(user?.role === UserRole.CEO || user?.role === UserRole.SCHOOL || isAdmin) && (
            <button 
              onClick={() => setShowCreateModal(true)}
              className="bg-blue-600 text-white px-6 py-3.5 rounded-2xl font-black text-xs uppercase hover:bg-blue-700 shadow-xl flex items-center gap-2 transition"
            >
              <Plus className="w-4 h-4" /> Anexar Pauta (Excel)
            </button>
          )}
          {selectedPauta && (
            <button 
              onClick={() => setSelectedPauta(null)}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 py-3.5 rounded-2xl text-xs font-black uppercase transition-all"
            >
              Voltar à Lista
            </button>
          )}
        </div>
      </div>

      {!selectedPauta ? (
        // --- VIEW 1: PAUTAS TEMPLATE LIST VIEW ---
        <div className="space-y-6">
          
          {/* Filters Rail */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4">
            {(user?.role === UserRole.CEO || isAdmin) && (
              <div className="flex-1">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block mb-1.5 ml-1">Instituição Selecionada (CEO)</label>
                <select 
                  value={ceoSelectedSchoolId} 
                  onChange={e => setCeoSelectedSchoolId(e.target.value)}
                  className="w-full bg-blue-50 border border-blue-100 p-3.5 rounded-2xl text-xs font-black text-blue-900 outline-none cursor-pointer hover:bg-blue-100 transition"
                >
                  <option value="admin-preview">Administração Central (Pré-visualização Geral)</option>
                  {schoolsList.map(sc => (
                    <option key={sc.id} value={sc.id}>{sc.name}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex-1">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block mb-1.5 ml-1">Filtrar por Classe</label>
              <select 
                value={filterGrade} 
                onChange={e => setFilterGrade(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 p-3.5 rounded-2xl text-xs font-bold outline-none cursor-pointer hover:bg-slate-100 transition"
              >
                <option value="all">Todas as Classes</option>
                <option value="Iniciação">Iniciação</option>
                <option value="7ª Classe">7ª Classe</option>
                <option value="8ª Classe">8ª Classe</option>
                <option value="9ª Classe">9ª Classe</option>
                <option value="10ª Classe">10ª Classe</option>
                <option value="11ª Classe">11ª Classe</option>
                <option value="12ª Classe">12ª Classe</option>
                <option value="13ª Classe">13ª Classe</option>
              </select>
            </div>

            <div className="flex-1">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block mb-1.5 ml-1">Filtrar por Curso</label>
              <select 
                value={filterCourse} 
                onChange={e => setFilterCourse(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 p-3.5 rounded-2xl text-xs font-bold outline-none cursor-pointer hover:bg-slate-100 transition"
              >
                <option value="all">Todos os Cursos</option>
                <option value="Geral">Ensino Geral / Regular</option>
                <option value="Informática">Informática</option>
                <option value="Contabilidade e Gestão">Contabilidade e Gestão</option>
                <option value="Ciências Físicas e Biológicas (CFB)">Ciências Físicas e Biológicas</option>
                <option value="Ciências Económicas e Jurídicas (CEJ)">Ciências Económicas e Jurídicas</option>
              </select>
            </div>
          </div>

          {/* Cards list */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTemplatesList.map(p => {
              // check if school has saved data for this pauta
              const sId = currentSchool?.id || 'admin-preview';
              const hasData = localStorage.getItem(`tf_pauta_data_${p.id}_${sId}`);
              
              return (
                <div 
                  key={p.id}
                  className="bg-white p-7 rounded-[2rem] border border-slate-100 shadow-md hover:shadow-xl transition-all relative overflow-hidden flex flex-col justify-between group"
                >
                  <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-600"></div>
                  
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="bg-slate-50 p-3 rounded-2xl border">
                        <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className="text-[8px] bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full font-black uppercase">
                          Ano: {p.academicYear}
                        </span>
                        {p.targetSchoolId ? (
                          <span className="text-[8px] bg-purple-50 text-purple-700 border border-purple-100 px-2 py-0.5 rounded-full font-black uppercase">
                            Modelo Interno
                          </span>
                        ) : (
                          <span className="text-[8px] bg-blue-50 text-blue-700 border border-blue-100 px-2 py-0.5 rounded-full font-black uppercase">
                            Modelo Global (CEO)
                          </span>
                        )}
                        {p.blockedSchools?.includes(activeSchoolId) && (
                          <span className="text-[8px] bg-red-50 text-red-600 border border-red-100 px-2 py-0.5 rounded-full font-black uppercase">
                            🛑 Bloqueada nesta Escola
                          </span>
                        )}
                        {hasData && (
                          <span className="text-[8px] bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.5 rounded-full font-black uppercase flex items-center gap-1">
                            <span className="w-1 h-1 rounded-full bg-emerald-500 animate-ping"></span> Preenchida
                          </span>
                        )}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-black text-slate-800 text-base leading-tight group-hover:text-blue-600 transition-colors">
                        {p.title}
                      </h3>
                      <div className="flex flex-wrap gap-1.5 mt-2.5">
                        <span className="text-[9px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-lg font-black uppercase border border-blue-100">
                          {p.grade}
                        </span>
                        <span className="text-[9px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-lg font-black uppercase border border-indigo-100">
                          {p.course}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-50 mt-6 pt-5 flex flex-col gap-3">
                    <div className="flex items-center justify-between text-[9px] text-slate-400 font-bold uppercase tracking-tight">
                      <span>Colunas: {p.columns.filter(c => c !== 'Nº' && c !== 'Nome do Aluno' && c !== 'Nº Processo').length} notas</span>
                    </div>
                    
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1">
                        {(user?.role === UserRole.CEO || isAdmin) && ceoSelectedSchoolId !== 'admin-preview' && (
                          <button
                            onClick={() => handleToggleBlockPauta(p.id)}
                            className={`p-2 text-xs font-black rounded-lg transition-all ${
                              p.blockedSchools?.includes(ceoSelectedSchoolId)
                                ? 'bg-red-50 hover:bg-red-100 text-red-600 border border-red-100'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border'
                            }`}
                            title={p.blockedSchools?.includes(ceoSelectedSchoolId) ? "Desbloquear para esta Escola" : "Bloquear para esta Escola"}
                          >
                            {p.blockedSchools?.includes(ceoSelectedSchoolId) ? "🔓 Desbloquear" : "🛑 Bloquear"}
                          </button>
                        )}

                        {(user?.role === UserRole.CEO || isAdmin || (user?.role === UserRole.SCHOOL && p.targetSchoolId === activeSchoolId)) && (
                          <button
                            onClick={() => handleDeleteTemplate(p.id, p.title)}
                            className="text-slate-300 hover:text-red-600 p-2 text-sm transition-colors"
                            title="Eliminar Modelo"
                          >
                            🗑️
                          </button>
                        )}
                      </div>

                      <button
                        onClick={() => setSelectedPauta(p)}
                        className="bg-slate-900 text-white hover:bg-slate-800 text-[10px] font-black uppercase px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-all shadow"
                      >
                        {isReadOnly ? 'Visualizar Notas' : 'Lançar Notas'} <span>⚡</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredTemplatesList.length === 0 && (
              <div className="col-span-full bg-white p-16 text-center border rounded-[2.5rem] shadow-sm">
                <FileSpreadsheet className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-slate-800 font-black text-lg">Nenhuma Pauta Encontrada</h3>
                <p className="text-slate-400 font-medium text-xs mt-1">Nenhum modelo de lançamento foi anexado a estas classes e cursos no momento.</p>
                {isAdmin && (
                  <button 
                    onClick={() => setShowCreateModal(true)}
                    className="mt-4 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase px-5 py-2.5 rounded-xl shadow"
                  >
                    Anexar Primeira Pauta
                  </button>
                )}
              </div>
            )}
          </div>

        </div>
      ) : (
        // --- VIEW 2: FULL SPREADSHEET EDITOR INTERACTIVE VIEW ---
        <div className="space-y-6">
          
          {/* Active pauta info header */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full font-black uppercase">
                  Classe: {selectedPauta.grade}
                </span>
                <span className="text-[10px] bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full font-black uppercase">
                  Curso: {selectedPauta.course}
                </span>
                <span className="text-[10px] bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full font-black uppercase">
                  Ano Letivo: {selectedPauta.academicYear}
                </span>
              </div>
              <h3 className="text-xl font-black text-slate-800 mt-2 flex items-center gap-2">
                🟢 {selectedPauta.title}
              </h3>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Utilize as células abaixo para preencher as notas. As médias e os resultados de aprovação serão atualizados de forma automática.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              <button 
                onClick={handleDownloadCSV}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-xl font-black text-xs uppercase shadow flex items-center gap-2 transition"
              >
                <Download className="w-4 h-4" /> Descarregar Excel (.csv)
              </button>

              {!isReadOnly && (
                <>
                  <button 
                    onClick={() => setShowHistory(!showHistory)}
                    className={`px-5 py-3 rounded-xl font-black text-xs uppercase shadow flex items-center gap-2 transition ${
                      showHistory 
                        ? 'bg-blue-100 text-blue-700 border border-blue-200' 
                        : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200'
                    }`}
                  >
                    <RefreshCw className={`w-4 h-4 ${showHistory ? 'animate-spin' : ''}`} /> Histórico ({versions.length})
                  </button>
                  
                  <button 
                    onClick={handleSavePautaData}
                    className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-xl font-black text-xs uppercase shadow flex items-center gap-2 transition"
                  >
                    <Save className="w-4 h-4" /> Guardar Notas
                  </button>
                </>
              )}
            </div>
          </div>

          {/* VERSION HISTORY COLLAPSIBLE PANEL */}
          {showHistory && (
            <div className="bg-slate-900 text-white p-6 rounded-[2.5rem] border border-slate-800 shadow-xl space-y-4 animate-fade-in text-left">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <div>
                  <h4 className="text-sm font-black uppercase tracking-tight flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 text-blue-400" /> Histórico de Versões Guardadas
                  </h4>
                  <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">
                    Selecione uma versão anterior para recuperar e reescrever os registos de notas salvos de forma segura.
                  </p>
                </div>
                <button 
                  onClick={() => setShowHistory(false)}
                  className="p-1 text-slate-400 hover:text-white transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {versions.length === 0 ? (
                <div className="py-8 text-center text-slate-500 text-xs font-bold uppercase">
                  Nenhuma versão anterior gravada para esta pauta ainda.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
                  {versions.map((ver, idx) => (
                    <div 
                      key={ver.id}
                      className="bg-slate-800/60 hover:bg-slate-800 border border-slate-700/50 p-4 rounded-2xl flex flex-col justify-between space-y-3 transition-all"
                    >
                      <div>
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] bg-blue-500/20 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded-full font-black uppercase">
                            Versão {versions.length - idx}
                          </span>
                          <span className="text-[9px] text-slate-400 font-mono">
                            {new Date(ver.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-xs font-bold mt-2 text-slate-100">
                          {new Date(ver.timestamp).toLocaleDateString('pt-AO', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                        <p className="text-[9px] text-slate-400 uppercase tracking-wider font-semibold mt-1">
                          Por: {ver.savedBy}
                        </p>
                        {ver.comment && (
                          <p className="text-[9px] text-amber-400 mt-1 italic font-semibold">
                            {ver.comment}
                          </p>
                        )}
                      </div>

                      <button
                        onClick={() => handleRestoreVersion(ver)}
                        className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl text-[9px] uppercase tracking-wider transition-all shadow-md"
                      >
                        Restaurar Esta Versão ⚡
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SPREADSHEET CANVAS INTERACTIVE GIRD */}
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden">
            
            {/* Spreadsheet header tool strip */}
            <div className="bg-slate-50/50 p-4 border-b flex items-center justify-between text-xs text-slate-400 font-bold uppercase select-none">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5 text-slate-600 font-black">
                  <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full inline-block"></span> Planilha Eletrónica Ativa
                </span>
                <span className="hidden sm:inline">|</span>
                <span className="hidden sm:inline">Estudantes na Grelha: {schoolData?.rows.length || 0}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[9px] bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full font-black uppercase">
                  Autosalvar Ativo
                </span>
              </div>
            </div>

            {/* Grid Container */}
            <div className="overflow-x-auto">
              <table className="w-full text-left font-sans border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 select-none">
                    {/* Excel numbering corner */}
                    <th className="p-3 border-r border-slate-200 bg-slate-200/50 text-center text-[10px] font-black text-slate-500 w-12 font-mono">
                      Ø
                    </th>
                    {selectedPauta.columns.map((col, colIdx) => (
                      <th 
                        key={colIdx}
                        className="p-3.5 border-r border-slate-200 text-xs font-black text-slate-700 text-center uppercase tracking-wider"
                      >
                        <div className="text-[9px] text-blue-500 font-mono font-bold block mb-0.5">
                          {String.fromCharCode(65 + colIdx)}
                        </div>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150">
                  {schoolData?.rows.map((row, rowIndex) => (
                    <tr 
                      key={row.id}
                      className="hover:bg-blue-50/20 transition-colors group"
                    >
                      {/* Excel Row index */}
                      <td className="p-3 border-r border-slate-200 bg-slate-100/50 text-center text-xs font-black text-slate-400 font-mono select-none">
                        {rowIndex + 1}
                      </td>

                      {/* Columns Cells */}
                      {selectedPauta.columns.map((colName, colIdx) => {
                        // Special cells: Nº, Name, Process
                        if (colName === 'Nº') {
                          return (
                            <td key={colIdx} className="p-3.5 border-r border-slate-200 text-center text-xs font-bold text-slate-500 select-none bg-slate-50/20">
                              {rowIndex + 1}
                            </td>
                          );
                        }
                        if (colName === 'Nº Processo') {
                          return (
                            <td key={colIdx} className="p-3.5 border-r border-slate-200 font-mono text-xs text-slate-600 bg-slate-50/10 font-bold">
                              {row.studentProcess || `PROC-${1000 + rowIndex}`}
                            </td>
                          );
                        }
                        if (colName === 'Nome do Aluno') {
                          return (
                            <td key={colIdx} className="p-3.5 border-r border-slate-200 text-sm font-bold text-slate-900 min-w-[200px]">
                              {row.studentName}
                            </td>
                          );
                        }

                        // Average column (Read Only / Automatic Calculation)
                        if (colName.includes('Média')) {
                          const avgValue = Number(row.grades[colName] || '0');
                          return (
                            <td 
                              key={colIdx} 
                              className="p-3.5 border-r border-slate-200 text-center text-sm font-black bg-slate-50/40 min-w-[100px] select-none"
                            >
                              <span className={avgValue >= 9.5 ? 'text-emerald-600' : 'text-red-500'}>
                                {row.grades[colName] || '0.0'}
                              </span>
                            </td>
                          );
                        }

                        // Outcome column (Read Only / Automatic)
                        if (colName === 'Resultado') {
                          const status = row.grades[colName] || 'Em Avaliação';
                          return (
                            <td 
                              key={colIdx} 
                              className="p-3 border-r border-slate-200 text-center min-w-[120px] select-none font-bold text-xs"
                            >
                              <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase ${
                                status === 'Aprovado' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                                status === 'Recuperação' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-slate-50 text-slate-400'
                              }`}>
                                {status}
                              </span>
                            </td>
                          );
                        }

                        // Editable Grades Cell
                        const cellVal = row.grades[colName] || '';
                        const isFocused = activeSpreadsheetCell?.row === rowIndex && activeSpreadsheetCell?.col === colName;
                        
                        return (
                          <td 
                            key={colIdx}
                            className={`p-1.5 border-r border-slate-200 text-center min-w-[85px] transition-all relative ${
                              isFocused ? 'ring-2 ring-blue-500 ring-inset bg-blue-50/10' : ''
                            }`}
                          >
                            <input 
                              type="text"
                              value={cellVal}
                              placeholder="-"
                              disabled={isReadOnly}
                              onChange={(e) => handleCellChange(rowIndex, colName, e.target.value)}
                              onFocus={() => !isReadOnly && setActiveSpreadsheetCell({ row: rowIndex, col: colName })}
                              onBlur={() => setActiveSpreadsheetCell(null)}
                              className={`w-full h-9 bg-transparent border-none outline-none text-center font-mono font-bold text-sm focus:placeholder-transparent ${
                                isReadOnly ? 'cursor-not-allowed text-slate-500 font-semibold' : 'text-slate-800'
                              }`}
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Empty State in table */}
            {(!schoolData || schoolData.rows.length === 0) && (
              <div className="p-16 text-center text-slate-400 italic">
                Nenhum dado ou aluno carregado nesta pauta.
              </div>
            )}
          </div>

          {/* Quick tips bar */}
          <div className="p-5 bg-blue-50/50 border border-blue-100 rounded-3xl flex items-start gap-3.5">
            <div className="bg-blue-600 text-white p-2 rounded-xl shrink-0">
              <RefreshCw className="w-4 h-4 animate-spin-slow" />
            </div>
            <div>
              <h5 className="font-bold text-blue-900 text-xs uppercase tracking-wider">Cálculos de Notas em Tempo Real</h5>
              <p className="text-blue-700/80 text-xs font-medium mt-0.5">
                O sistema recalcula de forma automática as médias das notas conforme preenche as avaliações (MAC, NPP, NPT). Alunos com nota igual ou superior a 9.5 valores são classificados automaticamente como <span className="font-bold">Aprovado</span>, caso contrário entram em <span className="font-bold">Recuperação</span>.
              </p>
            </div>
          </div>

        </div>
      )}

      {/* --- CEO CREATION MODAL --- */}
      {showCreateModal && isAdmin && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-[2.5rem] p-10 shadow-2xl border border-slate-100 transform scale-100 transition-all my-8">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-2xl font-black text-slate-900">Anexar Nova Pauta</h3>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-0.5">Anexe uma nova grelha de lançamento de notas ao sistema</p>
              </div>
              <button 
                onClick={() => {
                  setShowCreateModal(false);
                  setImportedRows([]);
                  setImportedCols([]);
                }} 
                className="text-slate-300 hover:text-slate-600 text-2xl font-black"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateTemplateSubmit} className="space-y-6">
              
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-1">Título da Pauta de Notas</label>
                <input 
                  type="text" 
                  placeholder="Ex: Pauta de Lançamento de Notas - 1º Trimestre"
                  className="w-full p-4 bg-slate-50 border border-slate-100 rounded-xl font-bold text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  value={newPauta.title}
                  onChange={e => setNewPauta({...newPauta, title: e.target.value})}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-1">Classe Destino</label>
                  <select 
                    value={newPauta.grade}
                    onChange={e => setNewPauta({...newPauta, grade: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-100 p-4 rounded-xl text-xs font-bold outline-none cursor-pointer hover:bg-slate-100 transition"
                  >
                    <option value="7ª Classe">7ª Classe</option>
                    <option value="8ª Classe">8ª Classe</option>
                    <option value="9ª Classe">9ª Classe</option>
                    <option value="10ª Classe">10ª Classe</option>
                    <option value="11ª Classe">11ª Classe</option>
                    <option value="12ª Classe">12ª Classe</option>
                    <option value="13ª Classe">13ª Classe</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-1">Curso Vinculado</label>
                  <select 
                    value={newPauta.course}
                    onChange={e => setNewPauta({...newPauta, course: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-100 p-4 rounded-xl text-xs font-bold outline-none cursor-pointer hover:bg-slate-100 transition"
                  >
                    <option value="Geral">Ensino Geral / Secundário</option>
                    <option value="Informática">Informática</option>
                    <option value="Contabilidade e Gestão">Contabilidade e Gestão</option>
                    <option value="Ciências Físicas e Biológicas (CFB)">Ciências Físicas e Biológicas</option>
                    <option value="Ciências Económicas e Jurídicas (CEJ)">Ciências Económicas e Jurídicas</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-1">Ano Letivo</label>
                  <select 
                    value={newPauta.academicYear}
                    onChange={e => setNewPauta({...newPauta, academicYear: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-100 p-4 rounded-xl text-xs font-bold outline-none cursor-pointer hover:bg-slate-100 transition"
                  >
                    <option value="2023/2024">2023/2024</option>
                    <option value="2024/2025">2024/2025</option>
                    <option value="2025/2026">2025/2026</option>
                  </select>
                </div>
              </div>

              {/* CEO Visibility/Publication Options */}
              {(user?.role === UserRole.CEO || isAdmin) && (
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-1">Visibilidade do Modelo</label>
                    <div className="grid grid-cols-2 gap-3">
                      <label className={`p-3 rounded-xl border flex flex-col justify-between cursor-pointer transition-all ${
                        newPauta.visibilityType === 'global' ? 'border-blue-600 bg-blue-50/10' : 'border-slate-100 bg-white hover:bg-slate-50'
                      }`}>
                        <input 
                          type="radio" 
                          name="pautaVisType"
                          checked={newPauta.visibilityType === 'global'}
                          onChange={() => setNewPauta({...newPauta, visibilityType: 'global'})}
                          className="sr-only" 
                        />
                        <div className="font-bold text-slate-800 text-xs">Modelo Global (CEO)</div>
                        <div className="text-[8px] text-slate-400 mt-0.5 font-medium">Disponível para todas as escolas cadastradas</div>
                      </label>

                      <label className={`p-3 rounded-xl border flex flex-col justify-between cursor-pointer transition-all ${
                        newPauta.visibilityType === 'school' ? 'border-blue-600 bg-blue-50/10' : 'border-slate-100 bg-white hover:bg-slate-50'
                      }`}>
                        <input 
                          type="radio" 
                          name="pautaVisType"
                          checked={newPauta.visibilityType === 'school'}
                          onChange={() => setNewPauta({...newPauta, visibilityType: 'school'})}
                          className="sr-only" 
                        />
                        <div className="font-bold text-slate-800 text-xs">Apenas uma Escola</div>
                        <div className="text-[8px] text-slate-400 mt-0.5 font-medium">Disponível apenas para a instituição selecionada</div>
                      </label>
                    </div>
                  </div>

                  {newPauta.visibilityType === 'school' && (
                    <div className="space-y-1.5 animate-fade-in">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-1">Selecionar Escola Vinculada</label>
                      <select
                        value={newPauta.targetSchoolId}
                        onChange={e => setNewPauta({...newPauta, targetSchoolId: e.target.value})}
                        className="w-full bg-white border border-slate-200 p-3.5 rounded-xl text-xs font-bold outline-none cursor-pointer hover:border-slate-300 transition"
                        required={newPauta.visibilityType === 'school'}
                      >
                        <option value="">-- Escolha uma Escola --</option>
                        {schoolsList.map(sc => (
                          <option key={sc.id} value={sc.id}>{sc.name}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}

              {/* UPLOAD / EXCEL SIMULATOR DROP ZONE */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-1">Importar Planilha Excel (.xlsx/.csv)</label>
                
                <div 
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all select-none flex flex-col items-center justify-center gap-2 ${
                    dragActive ? 'border-blue-500 bg-blue-50/50' : 'border-slate-200 bg-slate-50 hover:bg-slate-100/50'
                  }`}
                >
                  <input 
                    ref={fileInputRef}
                    type="file" 
                    accept=".csv, .tsv, .xlsx, .xls, .txt"
                    onChange={handleFileChange}
                    className="hidden" 
                  />
                  <div className="bg-white p-3 rounded-xl shadow-sm border">
                    <FileUp className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-700">Arrastar & largar pauta Excel ou Clique para selecionar</p>
                    <p className="text-[10px] text-slate-400 font-medium mt-0.5">Suporta formatos .xlsx, .csv, ou .txt separados por ponto e vírgula</p>
                  </div>

                  {importedRows.length > 0 && (
                    <div className="mt-2 text-xs text-emerald-600 font-bold bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100 flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5" /> Ficheiro carregado: {importedRows.length} alunos e colunas mapeadas!
                    </div>
                  )}
                </div>
              </div>

              {/* Grid Template options */}
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-1">Modelo de Estrutura de Notas</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className={`p-4 rounded-xl border-2 flex flex-col justify-between cursor-pointer transition-all ${
                    newPauta.columnsType === 'geral' ? 'border-blue-600 bg-blue-50/10' : 'border-slate-100 bg-slate-50 hover:bg-slate-100/50'
                  }`}>
                    <input 
                      type="radio" 
                      name="colType" 
                      checked={newPauta.columnsType === 'geral'} 
                      onChange={() => setNewPauta({...newPauta, columnsType: 'geral'})}
                      className="sr-only" 
                    />
                    <div className="font-bold text-slate-800 text-xs">Geral Simplificado</div>
                    <div className="text-[9px] text-slate-400 mt-1 font-medium">Colunas padrão: MAC, NPP, NPT, Média e Resultado.</div>
                  </label>

                  <label className={`p-4 rounded-xl border-2 flex flex-col justify-between cursor-pointer transition-all ${
                    newPauta.columnsType === 'medio-tecnico' ? 'border-blue-600 bg-blue-50/10' : 'border-slate-100 bg-slate-50 hover:bg-slate-100/50'
                  }`}>
                    <input 
                      type="radio" 
                      name="colType" 
                      checked={newPauta.columnsType === 'medio-tecnico'} 
                      onChange={() => setNewPauta({...newPauta, columnsType: 'medio-tecnico'})}
                      className="sr-only" 
                    />
                    <div className="font-bold text-slate-800 text-xs">Médio Técnico Oficial</div>
                    <div className="text-[9px] text-slate-400 mt-1 font-medium">Avaliações contínuas, provas trimestrais e projetos.</div>
                  </label>

                  <label className={`p-4 rounded-xl border-2 flex flex-col justify-between cursor-pointer transition-all ${
                    newPauta.columnsType === 'personalizado' ? 'border-blue-600 bg-blue-50/10' : 'border-slate-100 bg-slate-50 hover:bg-slate-100/50'
                  }`}>
                    <input 
                      type="radio" 
                      name="colType" 
                      checked={newPauta.columnsType === 'personalizado'} 
                      onChange={() => setNewPauta({...newPauta, columnsType: 'personalizado'})}
                      className="sr-only" 
                    />
                    <div className="font-bold text-slate-800 text-xs">Colunas Customizadas</div>
                    <div className="text-[9px] text-slate-400 mt-1 font-medium">Escreva as suas colunas de notas separadas por ponto-e-vírgula.</div>
                  </label>
                </div>
              </div>

              {newPauta.columnsType === 'personalizado' && (
                <div className="space-y-1.5 animate-fade-in">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-1">Especifique as colunas de notas (separadas por ponto e vírgula)</label>
                  <input 
                    type="text" 
                    placeholder="Ex: Trabalho1;Prova1;ExamePrático;Média;Resultado"
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-xl font-mono text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    value={newPauta.customColumns}
                    onChange={e => setNewPauta({...newPauta, customColumns: e.target.value})}
                    required
                  />
                  <span className="text-[9px] text-slate-400 font-medium block ml-1">Dica: Adicione sempre uma coluna que contenha "Média" e outra com "Resultado" para usufruir das fórmulas automáticas de cálculo!</span>
                </div>
              )}

              <button 
                type="submit" 
                className="w-full py-4 bg-slate-900 text-white font-black rounded-xl shadow-lg mt-6 text-xs uppercase tracking-wider hover:bg-slate-800 transition-all"
              >
                💾 Guardar e Vincular Pauta
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
