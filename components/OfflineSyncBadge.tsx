import React, { useState, useEffect } from 'react';
import { offlineStorage, OfflineQueueItem } from '../utils/offlineStorage';
import { Wifi, WifiOff, RefreshCw, CheckCircle2, Clock, AlertCircle, X, ChevronDown } from 'lucide-react';

interface Props {
  schoolId?: string;
  userId?: string;
  className?: string;
}

export const OfflineSyncBadge: React.FC<Props> = ({ schoolId, userId, className = '' }) => {
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [pendingCount, setPendingCount] = useState<number>(0);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [queueItems, setQueueItems] = useState<OfflineQueueItem[]>([]);
  const [lastSyncResult, setLastSyncResult] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = offlineStorage.subscribe((status) => {
      setIsOnline(status.isOnline);
      setPendingCount(status.pendingCount);
      setIsSyncing(status.isSyncing);
    });

    return () => unsubscribe();
  }, []);

  const loadQueueDetails = async () => {
    const items = await offlineStorage.getPendingQueue({ schoolId, userId });
    setQueueItems(items);
    setIsModalOpen(true);
  };

  const handleManualSync = async () => {
    if (!isOnline) {
      alert('Não é possível sincronizar sem ligação à Internet. As ações continuam salvas no dispositivo.');
      return;
    }
    setIsSyncing(true);
    const result = await offlineStorage.processSyncQueue();
    setIsSyncing(false);
    if (result.total > 0) {
      setLastSyncResult(`Sincronização concluída: ${result.synced} itens enviados com sucesso.`);
    } else {
      setLastSyncResult('Tudo atualizado! Nenhuma alteração pendente.');
    }
    const items = await offlineStorage.getPendingQueue({ schoolId, userId });
    setQueueItems(items);
    setTimeout(() => setLastSyncResult(null), 4000);
  };

  return (
    <>
      <div className={`inline-flex items-center gap-2 ${className}`}>
        {/* Status Indicator */}
        <button
          type="button"
          onClick={loadQueueDetails}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold transition-all border shadow-xs cursor-pointer ${
            isOnline
              ? pendingCount > 0
                ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
              : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100 animate-pulse'
          }`}
          title={isOnline ? 'Conectado à Internet' : 'Sem Conexão. Modo Offline Ativo'}
        >
          {isOnline ? (
            <Wifi className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          ) : (
            <WifiOff className="w-3.5 h-3.5 text-rose-600 shrink-0" />
          )}

          <span>
            {isOnline
              ? pendingCount > 0
                ? `Online (${pendingCount} pendente${pendingCount > 1 ? 's' : ''})`
                : 'Online'
              : `Offline (${pendingCount} local${pendingCount > 1 ? 's' : ''})`}
          </span>

          {pendingCount > 0 && (
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping ml-0.5" />
          )}
        </button>

        {/* Sync Trigger Button */}
        {pendingCount > 0 && (
          <button
            type="button"
            onClick={handleManualSync}
            disabled={isSyncing || !isOnline}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all shadow-xs ${
              isSyncing
                ? 'bg-indigo-100 text-indigo-700 cursor-wait'
                : isOnline
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
            title="Sincronizar dados pendentes agora"
          >
            <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{isSyncing ? 'A Sincronizar...' : 'Sincronizar'}</span>
          </button>
        )}
      </div>

      {/* Queue Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-scale-up space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <div className={`p-2 rounded-xl ${isOnline ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                  {isOnline ? <Wifi className="w-5 h-5" /> : <WifiOff className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 uppercase">
                    Estado do Motor Offline & Sincronização
                  </h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">
                    {isOnline ? 'Ligação Ativa com o Firestore Cloud' : 'Operações locais guardadas no IndexedDB'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {lastSyncResult && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{lastSyncResult}</span>
              </div>
            )}

            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-600">Ações na Fila de Envio:</span>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800 font-black text-[10px]">
                  {queueItems.length} {queueItems.length === 1 ? 'item' : 'itens'}
                </span>
              </div>

              {queueItems.length === 0 ? (
                <div className="py-8 text-center bg-slate-50 rounded-2xl border border-slate-100">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-80" />
                  <p className="text-xs font-bold text-slate-600">Todas as ações estão sincronizadas com o servidor.</p>
                  <p className="text-[10px] text-slate-400 mt-1">Trabalhos, notas e presenças podem ser submetidos mesmo sem internet.</p>
                </div>
              ) : (
                <div className="max-h-60 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                  {queueItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between text-xs gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase ${
                            item.type === 'SUBMIT_ACTIVITY'
                              ? 'bg-blue-100 text-blue-800'
                              : item.type === 'CREATE_TASK'
                              ? 'bg-amber-100 text-amber-800'
                              : item.type === 'SAVE_GRADES'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-purple-100 text-purple-800'
                          }`}>
                            {item.type.replace('_', ' ')}
                          </span>
                          <span className="text-[10px] text-slate-400 flex items-center gap-0.5">
                            <Clock className="w-3 h-3" />
                            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="font-bold text-slate-800 truncate mt-1">{item.title || item.type}</p>
                        <p className="text-[10px] text-slate-400 truncate">Por: {item.userName || item.userId}</p>
                      </div>

                      <div className="shrink-0 flex items-center gap-1.5">
                        <span className={`px-2 py-1 rounded-lg text-[9px] font-bold ${
                          item.status === 'pending'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : item.status === 'syncing'
                            ? 'bg-indigo-50 text-indigo-700 animate-pulse'
                            : 'bg-rose-50 text-rose-700'
                        }`}>
                          {item.status === 'pending' ? 'Pendente' : item.status === 'syncing' ? 'A enviar...' : 'Falha'}
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            await offlineStorage.removeQueueItem(item.id);
                            const updated = await offlineStorage.getPendingQueue({ schoolId, userId });
                            setQueueItems(updated);
                          }}
                          className="p-1 text-slate-300 hover:text-rose-500 rounded-md hover:bg-white"
                          title="Remover da fila"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={async () => {
                  if (confirm('Tem a certeza que deseja limpar a fila local? Ações não sincronizadas serão descartadas.')) {
                    await offlineStorage.clearQueue();
                    setQueueItems([]);
                  }
                }}
                disabled={queueItems.length === 0}
                className="text-[10px] font-bold text-rose-600 hover:text-rose-700 disabled:opacity-40 disabled:hover:text-rose-600 uppercase"
              >
                Limpar Fila
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Fechar
                </button>
                <button
                  type="button"
                  onClick={handleManualSync}
                  disabled={isSyncing || !isOnline || queueItems.length === 0}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                  <span>Sincronizar Agora</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
