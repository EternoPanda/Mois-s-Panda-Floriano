import React, { useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { Student } from '../types';
import { X, Download, Printer, QrCode, ShieldCheck } from 'lucide-react';

interface StudentQrModalProps {
  student: Student | null;
  onClose: () => void;
}

export const StudentQrModal: React.FC<StudentQrModalProps> = ({ student, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (student && canvasRef.current) {
      QRCode.toCanvas(
        canvasRef.current,
        student.cardId,
        {
          width: 200,
          margin: 2,
          color: {
            dark: '#0f172a', // Slate 900
            light: '#ffffff', // White
          },
        },
        (error) => {
          if (error) console.error('Erro ao gerar QR Code:', error);
        }
      );
    }
  }, [student]);

  if (!student) return null;

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Por favor, permita pop-ups para imprimir o cartão do estudante.');
      return;
    }

    const qrDataUrl = canvasRef.current?.toDataURL() || '';

    printWindow.document.write(`
      <html>
        <head>
          <title>Cartão do Estudante - ${student.name}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap');
            body {
              font-family: 'Inter', sans-serif;
              display: flex;
              justify-content: center;
              align-items: center;
              height: 100vh;
              margin: 0;
              background-color: #f1f5f9;
            }
            .card {
              width: 320px;
              background: white;
              border-radius: 20px;
              box-shadow: 0 10px 25px -5px rgba(0,0,0,0.1);
              overflow: hidden;
              border: 1px solid #e2e8f0;
              text-align: center;
            }
            .header {
              background: #0f172a;
              color: white;
              padding: 24px 16px;
            }
            .header h1 {
              margin: 0;
              font-size: 18px;
              font-weight: 900;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .header p {
              margin: 4px 0 0;
              font-size: 10px;
              font-weight: 700;
              color: #94a3b8;
              text-transform: uppercase;
            }
            .content {
              padding: 24px;
            }
            .qr-container {
              display: flex;
              justify-content: center;
              margin-bottom: 20px;
            }
            .qr-image {
              width: 180px;
              height: 180px;
            }
            .name {
              font-size: 16px;
              font-weight: 900;
              color: #0f172a;
              margin: 0 0 8px;
            }
            .details {
              font-size: 11px;
              color: #475569;
              font-weight: 700;
              margin: 4px 0;
              text-transform: uppercase;
            }
            .footer {
              background: #f8fafc;
              padding: 12px;
              font-size: 9px;
              font-weight: 900;
              color: #10b981;
              border-top: 1px solid #f1f5f9;
              letter-spacing: 0.5px;
            }
          </style>
        </head>
        <body onload="window.print(); window.close();">
          <div class="card">
            <div class="header">
              <h1>Teu Futuro Colégio</h1>
              <p>Cartão de Acesso Escolar</p>
            </div>
            <div class="content">
              <div class="qr-container">
                <img class="qr-image" src="${qrDataUrl}" />
              </div>
              <h2 class="name">${student.name}</h2>
              <p class="details">ID: ${student.cardId}</p>
              ${student.processNumber ? `<p class="details">Processo: ${student.processNumber}</p>` : ''}
              <p class="details">Classe: ${student.grade} | ${student.level}</p>
              ${student.course ? `<p class="details">Curso: ${student.course}</p>` : ''}
            </div>
            <div class="footer">
              🛡️ SISTEMA DE SEGURANÇA E PORTARIA
            </div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `cartao_qr_${student.name.toLowerCase().replace(/\s+/g, '_')}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-[2.5rem] w-full max-w-md overflow-hidden shadow-2xl border border-gray-100 flex flex-col animate-scale-up">
        {/* Modal Header */}
        <div className="p-6 bg-slate-900 text-white flex justify-between items-center border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-slate-800 rounded-lg text-emerald-400">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-sm uppercase tracking-wider">Código QR de Acesso</h3>
              <p className="text-[9px] text-slate-400 font-bold uppercase">Teu Futuro - Segurança Integrada</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-full transition-colors"
          >
            <X className="w-4 h-4 text-slate-300" />
          </button>
        </div>

        {/* Modal Body / Student Card Badge */}
        <div className="p-8 flex flex-col items-center justify-center text-center space-y-6">
          {/* Card Border frame */}
          <div className="border border-gray-150 rounded-[2rem] p-6 bg-gray-50/50 shadow-inner w-full flex flex-col items-center">
            {/* The canvas for QR code */}
            <div className="bg-white p-4 rounded-2xl shadow-md border border-gray-100 flex items-center justify-center">
              <canvas ref={canvasRef} className="w-[180px] h-[180px]"></canvas>
            </div>

            <div className="mt-5 space-y-1">
              <h4 className="text-base font-black text-slate-900">{student.name}</h4>
              <p className="text-[10px] text-indigo-600 font-black uppercase tracking-widest font-mono">
                ID: {student.cardId}
              </p>
              {student.processNumber && (
                <p className="text-[10px] text-slate-400 font-bold uppercase">
                  Processo: {student.processNumber}
                </p>
              )}
              <p className="text-xs text-slate-500 font-medium">
                {student.grade} • {student.level} {student.course ? `(${student.course})` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] font-black text-emerald-600 uppercase bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100">
            <ShieldCheck className="w-4 h-4" /> Cartão pronto para leitura de portaria
          </div>
        </div>

        {/* Modal Footer / Actions */}
        <div className="p-6 bg-gray-50 border-t border-gray-100 flex gap-4">
          <button
            onClick={handleDownload}
            className="flex-1 py-3 px-4 bg-white hover:bg-gray-100 border border-gray-200 text-slate-700 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Download className="w-4 h-4" /> Guardar Imagem
          </button>
          <button
            onClick={handlePrint}
            className="flex-1 py-3 px-4 bg-slate-900 hover:bg-black text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Printer className="w-4 h-4" /> Imprimir Cartão
          </button>
        </div>
      </div>
    </div>
  );
};
