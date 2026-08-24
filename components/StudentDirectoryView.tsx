import React, { useState } from 'react';
import { 
  Users, UserCheck, Layers, Sparkles, List, Grid, RefreshCw, 
  Download, Printer, Plus, Search, X, Check, Copy, Phone, 
  CheckCircle, QrCode, Edit, Trash2, Receipt 
} from 'lucide-react';
import { Student } from '../types';
import { ANO_LETIVO_OPTIONS, getGrades, normalizeEducationLevel } from '../constants';
import { exportStudentReceiptToPDF } from './SecretariatConsole';

interface StudentDirectoryViewProps {
  students: Student[];
  confirmedStudentIds: string[];
  studentSearch: string;
  setStudentSearch: (val: string) => void;
  studentYearFilter: string;
  setStudentYearFilter: (val: string) => void;
  studentLevelFilter: string;
  setStudentLevelFilter: (val: string) => void;
  studentGradeFilter: string;
  setStudentGradeFilter: (val: string) => void;
  studentCourseFilter: string;
  setStudentCourseFilter: (val: string) => void;
  studentStatusFilter: string;
  setStudentStatusFilter: (val: string) => void;
  studentViewMode: 'table' | 'cards' | 'grouped';
  setStudentViewMode: (val: 'table' | 'cards' | 'grouped') => void;
  copiedStudentId: string | null;
  handleCopyStudentId: (id: string) => void;
  handleReloadStudentList: () => void;
  handleExportStudentListCSV: () => void;
  handlePrintStudentListPDF: () => void;
  setActiveTab: (tab: string) => void;
  setSelectedStudentForQr: (student: Student) => void;
  setPrintData: (student: Student) => void;
  setEditingStudent: (student: Student) => void;
  setDeletingStudent: (student: Student) => void;
  expandedSections: string[];
  toggleSection: (section: string) => void;
}

export const StudentDirectoryView: React.FC<StudentDirectoryViewProps> = ({
  students,
  confirmedStudentIds,
  studentSearch,
  setStudentSearch,
  studentYearFilter,
  setStudentYearFilter,
  studentLevelFilter,
  setStudentLevelFilter,
  studentGradeFilter,
  setStudentGradeFilter,
  studentCourseFilter,
  setStudentCourseFilter,
  studentStatusFilter,
  setStudentStatusFilter,
  studentViewMode,
  setStudentViewMode,
  copiedStudentId,
  handleCopyStudentId,
  handleReloadStudentList,
  handleExportStudentListCSV,
  handlePrintStudentListPDF,
  setActiveTab,
  setSelectedStudentForQr,
  setPrintData,
  setEditingStudent,
  setDeletingStudent,
  expandedSections,
  toggleSection,
}) => {
  const filteredStudentsList = students.filter(s => {
    if (studentSearch) {
      const q = studentSearch.toLowerCase();
      const matchName = (s.name || '').toLowerCase().includes(q);
      const matchCard = (s.cardId || '').toLowerCase().includes(q);
      const matchBi = (s.biNumber || s.nif || '').toLowerCase().includes(q);
      const matchPhone = (s.parentPhone || s.parentPhoneSecondary || '').includes(q);
      if (!matchName && !matchCard && !matchBi && !matchPhone) return false;
    }
    if (studentYearFilter !== 'all') {
      if (s.academicYear !== studentYearFilter) return false;
    }
    if (studentLevelFilter !== 'all') {
      if (normalizeEducationLevel(s.level) !== normalizeEducationLevel(studentLevelFilter)) return false;
    }
    if (studentGradeFilter !== 'all') {
      if (s.grade !== studentGradeFilter) return false;
    }
    if (studentCourseFilter !== 'all') {
      if ((s.course || 'Geral') !== studentCourseFilter) return false;
    }
    if (studentStatusFilter !== 'all') {
      const isConf = confirmedStudentIds.includes(s.id);
      if (studentStatusFilter === 'confirmed' && !isConf) return false;
      if (studentStatusFilter === 'active' && isConf) return false;
    }
    return true;
  });

  const totalConfirmedCount = students.filter(s => confirmedStudentIds.includes(s.id)).length;
  const totalMedioCount = students.filter(s => normalizeEducationLevel(s.level) === 'Médio').length;
  const totalPrimarioCount = students.filter(s => normalizeEducationLevel(s.level) === 'Ensino Primário' || normalizeEducationLevel(s.level) === 'Iniciação').length;
  const totalSecundarioCount = students.filter(s => normalizeEducationLevel(s.level) === 'Ensino Secundário').length;

  const [localReceiptStudent, setLocalReceiptStudent] = useState<Student | null>(null);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* STATS HEADER */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-black text-xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-gray-400">Total de Alunos</p>
            <p className="text-2xl font-black text-gray-900">{students.length}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-black text-xl">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-gray-400">Matrículas Confirmadas</p>
            <p className="text-2xl font-black text-blue-600">{totalConfirmedCount}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-black text-xl">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-gray-400">Ensino Médio / Técnico</p>
            <p className="text-2xl font-black text-purple-600">{totalMedioCount}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-black text-xl">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-gray-400">Primário + Secundário</p>
            <p className="text-2xl font-black text-amber-600">{totalPrimarioCount + totalSecundarioCount}</p>
          </div>
        </div>
      </div>

      {/* ACTION & FILTER TOOLBAR */}
      <div className="bg-white p-6 rounded-[2.5rem] shadow-xl border border-gray-100 space-y-5">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border-b border-gray-100 pb-5">
          <div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
              <span>Diretório Geral de Alunos</span>
              <span className="text-xs px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full font-black">
                {filteredStudentsList.length} de {students.length}
              </span>
            </h2>
            <p className="text-xs text-gray-500 font-medium mt-0.5">
              Consulte, filtre, imprima fichas, emita cartões QR e gira os registos escolares
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            {/* View Mode Switcher */}
            <div className="flex bg-gray-100 p-1 rounded-2xl border border-gray-200">
              <button
                onClick={() => setStudentViewMode('table')}
                title="Vista em Tabela Detalhada"
                className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                  studentViewMode === 'table' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                <List className="w-4 h-4" />
                <span className="hidden sm:inline">Tabela</span>
              </button>
              <button
                onClick={() => setStudentViewMode('cards')}
                title="Vista em Cartões"
                className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                  studentViewMode === 'cards' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                <Grid className="w-4 h-4" />
                <span className="hidden sm:inline">Cartões</span>
              </button>
              <button
                onClick={() => setStudentViewMode('grouped')}
                title="Vista Agrupada por Nível e Classe"
                className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                  studentViewMode === 'grouped' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span className="hidden sm:inline">Agrupado</span>
              </button>
            </div>

            <button
              onClick={handleReloadStudentList}
              title="Sincronizar com Firestore"
              className="p-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              onClick={handleExportStudentListCSV}
              title="Exportar base de dados para CSV"
              className="px-3.5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">CSV</span>
            </button>

            <button
              onClick={handlePrintStudentListPDF}
              title="Imprimir lista oficial em formato PDF"
              className="px-3.5 py-2.5 bg-gray-900 hover:bg-black text-white rounded-xl text-xs font-black flex items-center gap-1.5 transition-all shadow-sm active:scale-95"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">Imprimir Lista</span>
            </button>

            <button
              onClick={() => setActiveTab('secretariat')}
              title="Ir para a Secretaria para registar nova matrícula"
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black flex items-center gap-1.5 transition-all shadow-md active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Nova Matrícula</span>
            </button>
          </div>
        </div>

        {/* FILTERS ROW */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {/* Search */}
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Pesquisar por nome, ID, BI ou telefone..."
              value={studentSearch}
              onChange={e => setStudentSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
            />
            {studentSearch && (
              <button
                onClick={() => setStudentSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Ano Letivo */}
          <div>
            <select
              value={studentYearFilter}
              onChange={e => setStudentYearFilter(e.target.value)}
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-700 focus:bg-white outline-none"
            >
              <option value="all">Ano: Todos</option>
              {ANO_LETIVO_OPTIONS.map(ano => (
                <option key={ano} value={ano}>{ano}</option>
              ))}
            </select>
          </div>

          {/* Nível de Ensino */}
          <div>
            <select
              value={studentLevelFilter}
              onChange={e => {
                setStudentLevelFilter(e.target.value);
                setStudentGradeFilter('all');
              }}
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-700 focus:bg-white outline-none"
            >
              <option value="all">Nível: Todos</option>
              <option value="Iniciação">Iniciação</option>
              <option value="Ensino Primário">Ensino Primário</option>
              <option value="Ensino Secundário">Ensino Secundário</option>
              <option value="Médio">Ensino Médio / Técnico</option>
            </select>
          </div>

          {/* Classe */}
          <div>
            <select
              value={studentGradeFilter}
              onChange={e => setStudentGradeFilter(e.target.value)}
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-700 focus:bg-white outline-none"
            >
              <option value="all">Classe: Todas</option>
              {getGrades(studentLevelFilter === 'all' ? undefined : studentLevelFilter).map(grade => (
                <option key={grade} value={grade}>{grade}</option>
              ))}
            </select>
          </div>

          {/* Estado */}
          <div>
            <select
              value={studentStatusFilter}
              onChange={e => setStudentStatusFilter(e.target.value)}
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-700 focus:bg-white outline-none"
            >
              <option value="all">Estado: Todos</option>
              <option value="confirmed">Confirmados</option>
              <option value="active">Ativos / Registo Inicial</option>
            </select>
          </div>
        </div>
      </div>

      {/* CONTENT VIEWS */}
      {filteredStudentsList.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm space-y-4">
          <div className="w-16 h-16 rounded-full bg-gray-50 text-gray-400 flex items-center justify-center mx-auto text-2xl">
            🔍
          </div>
          <h3 className="text-lg font-black text-gray-800">Nenhum aluno encontrado</h3>
          <p className="text-xs text-gray-500 max-w-md mx-auto">
            Não foram encontrados registos correspondentes aos filtros aplicados. Tente limpar os filtros ou realizar uma nova matrícula na Secretaria.
          </p>
          <button
            onClick={() => {
              setStudentSearch('');
              setStudentYearFilter('all');
              setStudentLevelFilter('all');
              setStudentGradeFilter('all');
              setStudentCourseFilter('all');
              setStudentStatusFilter('all');
            }}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-black transition-colors"
          >
            Limpar Todos os Filtros
          </button>
        </div>
      ) : studentViewMode === 'table' ? (
        /* TABULAR VIEW */
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-100 text-[10px] font-black uppercase text-gray-400 tracking-wider">
                  <th className="px-6 py-4">Aluno</th>
                  <th className="px-6 py-4">ID Acesso / Cartão</th>
                  <th className="px-6 py-4">Nível & Classe</th>
                  <th className="px-6 py-4">Curso / Ano</th>
                  <th className="px-6 py-4">Encarregado</th>
                  <th className="px-6 py-4 text-center">Estado</th>
                  <th className="px-6 py-4 text-right">Ações Rápidas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {filteredStudentsList.map((s, index) => {
                  const isConfirmed = confirmedStudentIds.includes(s.id);
                  return (
                    <tr key={s.id || index} className="hover:bg-gray-50/60 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-black text-xs flex items-center justify-center shadow-sm shrink-0 uppercase">
                            {s.name ? s.name.charAt(0) : 'A'}
                          </div>
                          <div>
                            <p className="font-black text-gray-900 leading-tight">{s.name}</p>
                            {(s.biNumber || s.nif) && (
                              <p className="text-[10px] font-mono text-gray-400 mt-0.5">BI: {s.biNumber || s.nif}</p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100">
                            {s.cardId || '-'}
                          </span>
                          {s.cardId && (
                            <button
                              onClick={() => handleCopyStudentId(s.cardId)}
                              title="Copiar ID"
                              className="p-1 hover:bg-gray-100 rounded-md text-gray-400 hover:text-gray-700 transition-colors"
                            >
                              {copiedStudentId === s.cardId ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div>
                          <p className="font-bold text-gray-800">{s.grade || '-'}</p>
                          <p className="text-[10px] text-gray-400 font-medium">{s.level}</p>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div>
                          <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-md text-[10px] font-bold">
                            {s.course || 'Geral'}
                          </span>
                          <p className="text-[10px] text-gray-400 font-mono mt-0.5">{s.academicYear || '-'}</p>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-gray-700">{s.fatherName || s.motherName || 'Encarregado'}</p>
                          {s.parentPhone && (
                            <a
                              href={`tel:${s.parentPhone}`}
                              className="text-[10px] font-mono text-emerald-600 hover:underline flex items-center gap-1 mt-0.5"
                            >
                              <Phone className="w-3 h-3" />
                              {s.parentPhone}
                            </a>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-center">
                        {isConfirmed ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800">
                            <CheckCircle className="w-3 h-3" />
                            Confirmado
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black bg-gray-100 text-gray-600">
                            Ativo
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedStudentForQr(s)}
                            title="Emitir Cartão Digital / QR Code"
                            className="px-2.5 py-1.5 bg-gray-900 hover:bg-black text-white rounded-lg text-[10px] font-black uppercase transition-all flex items-center gap-1 active:scale-95 shadow-sm"
                          >
                            <QrCode className="w-3 h-3" />
                            <span>QR</span>
                          </button>

                          <button
                            onClick={() => setLocalReceiptStudent(s)}
                            title="Visualizar Recibo Oficial de Matrícula"
                            className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg transition-colors"
                          >
                            <Receipt className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => setPrintData(s)}
                            title="Ver e Imprimir Ficha de Matrícula"
                            className="p-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => setEditingStudent(s)}
                            title="Editar dados do aluno"
                            className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => setDeletingStudent(s)}
                            title="Eliminar aluno do diretório"
                            className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : studentViewMode === 'cards' ? (
        /* CARDS GRID VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredStudentsList.map((s, index) => {
            const isConfirmed = confirmedStudentIds.includes(s.id);
            return (
              <div
                key={s.id || index}
                className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-black text-base flex items-center justify-center shadow-md uppercase">
                        {s.name ? s.name.charAt(0) : 'A'}
                      </div>
                      <div>
                        <h4 className="font-black text-gray-900 text-sm leading-snug">{s.name}</h4>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="font-mono text-xs font-bold text-emerald-700">{s.cardId}</span>
                          {s.cardId && (
                            <button
                              onClick={() => handleCopyStudentId(s.cardId)}
                              className="text-gray-400 hover:text-gray-600"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {isConfirmed ? (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-emerald-100 text-emerald-800">
                        Confirmado
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-gray-100 text-gray-600">
                        Ativo
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 bg-gray-50 p-3 rounded-2xl text-[11px]">
                    <div>
                      <span className="text-[9px] font-black uppercase text-gray-400 block">Nível / Classe</span>
                      <span className="font-bold text-gray-800">{s.grade} • {s.level}</span>
                    </div>
                    <div>
                      <span className="text-[9px] font-black uppercase text-gray-400 block">Curso / Ano</span>
                      <span className="font-bold text-indigo-700">{s.course || 'Geral'} ({s.academicYear || '-'})</span>
                    </div>
                    <div className="col-span-2 pt-1 border-t border-gray-200/60 flex justify-between items-center">
                      <span className="text-[9px] font-black uppercase text-gray-400">Encarregado:</span>
                      <span className="font-medium text-gray-700">{s.parentPhone || s.fatherName || 'Não informado'}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                  <button
                    onClick={() => setSelectedStudentForQr(s)}
                    className="flex-1 py-2 bg-gray-900 hover:bg-black text-white rounded-xl text-xs font-black uppercase transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>Cartão QR</span>
                  </button>
                  <button
                    onClick={() => setPrintData(s)}
                    title="Ficha Oficial"
                    className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-colors"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setEditingStudent(s)}
                    title="Editar"
                    className="p-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeletingStudent(s)}
                    title="Eliminar"
                    className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* GROUPED VIEW BY LEVEL & GRADE */
        <div className="space-y-4">
          {['Iniciação', 'Ensino Primário', 'Ensino Secundário', 'Médio'].map(level => {
            const isLevelExpanded = expandedSections.includes(level);
            const levelStds = filteredStudentsList.filter(s => normalizeEducationLevel(s.level) === normalizeEducationLevel(level));
            if (studentLevelFilter !== 'all' && normalizeEducationLevel(studentLevelFilter) !== normalizeEducationLevel(level)) {
              return null;
            }

            return (
              <div key={level} className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
                <button
                  onClick={() => toggleSection(level)}
                  className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black text-xs">
                      {levelStds.length}
                    </div>
                    <span className="font-black text-gray-900 uppercase text-sm">{level}</span>
                  </div>
                  <span className="text-gray-400 font-black text-lg">{isLevelExpanded ? '−' : '+'}</span>
                </button>

                {isLevelExpanded && (
                  <div className="p-6 bg-gray-50/50 space-y-4 border-t border-gray-100">
                    {getGrades(level).map(grade => {
                      const gradeKey = `${level}-${grade}`;
                      const isGradeExpanded = expandedSections.includes(gradeKey);
                      const gradeStds = levelStds.filter(s => s.grade === grade);
                      if (studentGradeFilter !== 'all' && studentGradeFilter !== grade) {
                        return null;
                      }

                      return (
                        <div key={grade} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                          <button
                            onClick={() => toggleSection(gradeKey)}
                            className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                          >
                            <span className="font-bold text-gray-800 text-sm">{grade}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-600">
                                {gradeStds.length} Alunos
                              </span>
                              <span className="text-gray-400 font-bold">{isGradeExpanded ? '▲' : '▼'}</span>
                            </div>
                          </button>

                          {isGradeExpanded && (
                            <div className="border-t border-gray-100 p-4">
                              {gradeStds.length === 0 ? (
                                <p className="text-xs text-gray-400 italic text-center py-4">Nenhum aluno registado nesta classe.</p>
                              ) : (
                                <div className="overflow-x-auto">
                                  <table className="w-full text-left text-xs">
                                    <thead>
                                      <tr className="text-[10px] font-black uppercase text-gray-400 border-b">
                                        <th className="pb-2">Nome</th>
                                        <th className="pb-2">ID Acesso</th>
                                        <th className="pb-2">Curso</th>
                                        <th className="pb-2">Encarregado</th>
                                        <th className="pb-2 text-right">Ações</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                      {gradeStds.map(s => (
                                        <tr key={s.id} className="hover:bg-gray-50">
                                          <td className="py-2.5 font-bold text-gray-900">{s.name}</td>
                                          <td className="py-2.5 font-mono text-emerald-600 font-bold">{s.cardId}</td>
                                          <td className="py-2.5">{s.course || 'Geral'}</td>
                                          <td className="py-2.5 text-gray-500">{s.parentPhone || '-'}</td>
                                          <td className="py-2.5 text-right space-x-1">
                                            <button
                                              onClick={() => setSelectedStudentForQr(s)}
                                              className="px-2 py-1 bg-gray-900 hover:bg-black text-white rounded-md text-[9px] font-black uppercase"
                                            >
                                              QR
                                            </button>
                                            <button
                                              onClick={() => setEditingStudent(s)}
                                              className="px-2 py-1 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-md text-[9px] font-black uppercase"
                                            >
                                              Editar
                                            </button>
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
