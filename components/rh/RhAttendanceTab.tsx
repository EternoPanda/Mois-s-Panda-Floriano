import React, { useState } from 'react';
import { Clock, Calendar, CheckCircle2, AlertCircle, XCircle, FileText, Download, Check, Plus } from 'lucide-react';
import { AttendanceRecord, RH_Employee } from './RhTypes';

interface RhAttendanceTabProps {
  attendance: AttendanceRecord[];
  employees: RH_Employee[];
  onSaveAttendance: (record: AttendanceRecord) => void;
  onBulkMarkPresent: (date: string) => void;
}

export const RhAttendanceTab: React.FC<RhAttendanceTabProps> = ({
  attendance,
  employees,
  onSaveAttendance,
  onBulkMarkPresent
}) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showPunchModal, setShowPunchModal] = useState(false);
  const [showJustifyModal, setShowJustifyModal] = useState(false);
  const [selectedEmp, setSelectedEmp] = useState<RH_Employee | null>(null);

  const [punchForm, setPunchForm] = useState({
    employeeId: '',
    entryTime: '07:45',
    exitTime: '15:30',
    status: 'Presente' as AttendanceRecord['status']
  });

  const [justifyForm, setJustifyForm] = useState({
    justification: ''
  });

  const currentRecords = attendance.filter(a => a.date === selectedDate);

  const handleOpenPunch = (emp?: RH_Employee) => {
    if (emp) {
      const existing = currentRecords.find(r => r.employeeId === emp.id);
      setPunchForm({
        employeeId: emp.id,
        entryTime: existing?.entryTime !== '--:--' ? existing?.entryTime || '07:45' : '07:45',
        exitTime: existing?.exitTime !== '--:--' ? existing?.exitTime || '15:30' : '15:30',
        status: existing?.status || 'Presente'
      });
    } else {
      setPunchForm({
        employeeId: employees[0]?.id || '',
        entryTime: '07:45',
        exitTime: '15:30',
        status: 'Presente'
      });
    }
    setShowPunchModal(true);
  };

  const handleSavePunch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!punchForm.employeeId) return;
    const existing = attendance.find(a => a.employeeId === punchForm.employeeId && a.date === selectedDate);
    const newRecord: AttendanceRecord = {
      id: existing ? existing.id : `att-${Date.now()}`,
      employeeId: punchForm.employeeId,
      date: selectedDate,
      entryTime: punchForm.entryTime,
      exitTime: punchForm.exitTime,
      status: punchForm.status,
      justification: existing?.justification
    };
    onSaveAttendance(newRecord);
    setShowPunchModal(false);
  };

  const handleOpenJustify = (emp: RH_Employee) => {
    setSelectedEmp(emp);
    const existing = currentRecords.find(r => r.employeeId === emp.id);
    setJustifyForm({
      justification: existing?.justification || ''
    });
    setShowJustifyModal(true);
  };

  const handleSaveJustify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmp) return;
    const existing = attendance.find(a => a.employeeId === selectedEmp.id && a.date === selectedDate);
    const newRecord: AttendanceRecord = {
      id: existing ? existing.id : `att-${Date.now()}`,
      employeeId: selectedEmp.id,
      date: selectedDate,
      entryTime: existing?.entryTime || '--:--',
      exitTime: existing?.exitTime || '--:--',
      status: 'Justificado',
      justification: justifyForm.justification
    };
    onSaveAttendance(newRecord);
    setShowJustifyModal(false);
  };

  const quickChangeStatus = (empId: string, status: AttendanceRecord['status']) => {
    const existing = attendance.find(a => a.employeeId === empId && a.date === selectedDate);
    const newRecord: AttendanceRecord = {
      id: existing ? existing.id : `att-${Date.now()}`,
      employeeId: empId,
      date: selectedDate,
      entryTime: status === 'Presente' ? '07:45' : status === 'Atraso' ? '08:15' : '--:--',
      exitTime: status === 'Presente' || status === 'Atraso' ? '15:30' : '--:--',
      status
    };
    onSaveAttendance(newRecord);
  };

  const exportAttendanceCSV = () => {
    const headers = ['Data', 'Nº Mecanográfico', 'Funcionário', 'Cargo', 'Hora Entrada', 'Hora Saída', 'Estado', 'Justificação'];
    const rows = employees.map(emp => {
      const rec = currentRecords.find(r => r.employeeId === emp.id) || {
        date: selectedDate,
        entryTime: '--:--',
        exitTime: '--:--',
        status: 'Falta',
        justification: ''
      };
      return [
        selectedDate,
        emp.employeeNum,
        `"${emp.name}"`,
        `"${emp.role}"`,
        rec.entryTime,
        rec.exitTime,
        rec.status,
        `"${rec.justification || ''}"`
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Presencas_${selectedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const presentTotal = currentRecords.filter(r => r.status === 'Presente').length;
  const lateTotal = currentRecords.filter(r => r.status === 'Atraso').length;
  const absentTotal = employees.length - presentTotal - lateTotal - currentRecords.filter(r => r.status === 'Justificado').length;

  return (
    <div className="space-y-6 animate-fade-in" id="rh-attendance-tab">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl">
        <div>
          <h2 className="text-xl font-black text-gray-900 uppercase tracking-tight">Controle Diário de Presenças (Ponto)</h2>
          <p className="text-xs text-gray-400 font-bold uppercase mt-0.5">
            Folha diária de assiduidade, atrasos e justificações médicas
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            className="px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800 outline-none focus:bg-white cursor-pointer"
          />

          <button
            onClick={() => onBulkMarkPresent(selectedDate)}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase rounded-xl transition-all shadow-sm flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" /> Marcar Todos Presentes
          </button>

          <button
            onClick={() => handleOpenPunch()}
            className="px-4 py-2.5 bg-gray-900 hover:bg-black text-white text-xs font-black uppercase rounded-xl transition-all shadow-md flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Picagem de Ponto
          </button>

          <button
            onClick={exportAttendanceCSV}
            className="px-3 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-black uppercase rounded-xl transition-all flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
        </div>
      </div>

      {/* DAILY STATS SUMMARY */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase">Presentes</p>
            <p className="text-2xl font-black text-emerald-600">{presentTotal}</p>
          </div>
          <CheckCircle2 className="w-7 h-7 text-emerald-500 opacity-70" />
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase">Atrasos</p>
            <p className="text-2xl font-black text-amber-500">{lateTotal}</p>
          </div>
          <AlertCircle className="w-7 h-7 text-amber-500 opacity-70" />
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase">Faltas</p>
            <p className="text-2xl font-black text-red-500">{Math.max(0, absentTotal)}</p>
          </div>
          <XCircle className="w-7 h-7 text-red-500 opacity-70" />
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase">Taxa do Dia</p>
            <p className="text-2xl font-black text-indigo-950">
              {employees.length > 0 ? Math.round(((presentTotal + lateTotal) / employees.length) * 100) : 100}%
            </p>
          </div>
          <Clock className="w-7 h-7 text-indigo-500 opacity-70" />
        </div>
      </div>

      {/* ATTENDANCE SHEET TABLE */}
      <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">Colaborador</th>
              <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">Cargo</th>
              <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">Entrada</th>
              <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">Saída</th>
              <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">Situação</th>
              <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">Observações / Justificação</th>
              <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider text-right">Ação Rápida</th>
            </tr>
          </thead>
          <tbody>
            {employees.map(emp => {
              const record = currentRecords.find(a => a.employeeId === emp.id) || {
                id: '',
                employeeId: emp.id,
                date: selectedDate,
                entryTime: '--:--',
                exitTime: '--:--',
                status: 'Falta' as const
              };
              return (
                <tr key={emp.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="p-4">
                    <div className="flex items-center gap-2.5">
                      <img src={emp.photoUrl} alt="" className="w-7 h-7 rounded-lg object-cover" />
                      <div>
                        <p className="font-black text-gray-900 text-xs uppercase">{emp.name}</p>
                        <p className="text-[9px] text-gray-400">{emp.employeeNum}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-xs font-bold text-gray-500 uppercase">{emp.role}</td>
                  <td className="p-4 font-bold text-xs text-gray-700">{record.entryTime}</td>
                  <td className="p-4 font-bold text-xs text-gray-700">{record.exitTime}</td>
                  <td className="p-4">
                    <span
                      className={`text-[8px] font-black uppercase px-2.5 py-1 rounded-full ${
                        record.status === 'Presente'
                          ? 'bg-emerald-500 text-white'
                          : record.status === 'Atraso'
                          ? 'bg-amber-500 text-white'
                          : record.status === 'Justificado'
                          ? 'bg-blue-500 text-white'
                          : 'bg-red-500 text-white'
                      }`}
                    >
                      {record.status}
                    </span>
                  </td>
                  <td className="p-4 text-xs text-gray-500">
                    {record.justification ? (
                      <span className="italic text-gray-600 bg-blue-50 px-2 py-0.5 rounded text-[11px]">
                        "{record.justification}"
                      </span>
                    ) : (
                      <button
                        onClick={() => handleOpenJustify(emp)}
                        className="text-[10px] text-indigo-600 hover:underline uppercase font-bold"
                      >
                        + Justificar
                      </button>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => quickChangeStatus(emp.id, 'Presente')}
                        className={`p-1.5 rounded-lg text-xs transition-all ${
                          record.status === 'Presente' ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                        title="Marcar Presente"
                      >
                        ✓
                      </button>
                      <button
                        onClick={() => quickChangeStatus(emp.id, 'Atraso')}
                        className={`p-1.5 rounded-lg text-xs transition-all ${
                          record.status === 'Atraso' ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                        }`}
                        title="Marcar Atraso"
                      >
                        ⏰
                      </button>
                      <button
                        onClick={() => quickChangeStatus(emp.id, 'Falta')}
                        className={`p-1.5 rounded-lg text-xs transition-all ${
                          record.status === 'Falta' ? 'bg-red-600 text-white' : 'bg-red-50 text-red-700 hover:bg-red-100'
                        }`}
                        title="Marcar Falta"
                      >
                        ✕
                      </button>
                      <button
                        onClick={() => handleOpenPunch(emp)}
                        className="p-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs"
                        title="Editar Ponto Detalhado"
                      >
                        ✏️
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* PUNCH MODAL */}
      {showPunchModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 max-w-md w-full p-8 relative space-y-6">
            <div>
              <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">Registo de Ponto</h3>
              <p className="text-xs text-gray-400 font-bold uppercase mt-0.5">Data: {selectedDate}</p>
            </div>

            <form onSubmit={handleSavePunch} className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Funcionário *</label>
                <select
                  value={punchForm.employeeId}
                  onChange={e => setPunchForm({ ...punchForm, employeeId: e.target.value })}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white cursor-pointer"
                >
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.role})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Hora de Entrada</label>
                  <input
                    type="time"
                    value={punchForm.entryTime}
                    onChange={e => setPunchForm({ ...punchForm, entryTime: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Hora de Saída</label>
                  <input
                    type="time"
                    value={punchForm.exitTime}
                    onChange={e => setPunchForm({ ...punchForm, exitTime: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Estado de Presença</label>
                <select
                  value={punchForm.status}
                  onChange={e => setPunchForm({ ...punchForm, status: e.target.value as any })}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white cursor-pointer"
                >
                  <option value="Presente">🟢 Presente</option>
                  <option value="Atraso">🟡 Atraso</option>
                  <option value="Falta">🔴 Falta</option>
                  <option value="Justificado">🔵 Justificado</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowPunchModal(false)}
                  className="px-5 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-black text-xs uppercase"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 bg-gray-900 hover:bg-black text-white rounded-xl font-black text-xs uppercase tracking-wider shadow-md"
                >
                  Gravar Ponto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* JUSTIFY MODAL */}
      {showJustifyModal && selectedEmp && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 max-w-md w-full p-8 relative space-y-6">
            <div>
              <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">Justificar Falta / Atraso</h3>
              <p className="text-xs text-indigo-600 font-bold uppercase mt-0.5">
                {selectedEmp.name} • {selectedDate}
              </p>
            </div>

            <form onSubmit={handleSaveJustify} className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-1">Motivo da Justificação *</label>
                <textarea
                  required
                  rows={3}
                  value={justifyForm.justification}
                  onChange={e => setJustifyForm({ justification: e.target.value })}
                  placeholder="Ex: Consulta médica comprovada com atestado nº 412, luto de familiar direto, trânsito extraordinário..."
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 text-xs outline-none focus:bg-white"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowJustifyModal(false)}
                  className="px-5 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-black text-xs uppercase"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black text-xs uppercase tracking-wider shadow-md"
                >
                  Salvar Justificação
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
