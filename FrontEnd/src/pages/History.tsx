import React, { useEffect, useState } from 'react';
import { Card } from '../components/Card';
import { DataTable } from '../components/DataTable';
import { Modal } from '../components/Modal';
import { scanService, ScanResponse } from '../services/scanService';
import { useToast } from '../context/ToastContext';
import { Download, Eye, FileText } from 'lucide-react';
import { exportToCSV } from '../utils/csvExporter';

export const History: React.FC = () => {
  const { showToast } = useToast();
  const [history, setHistory] = useState<ScanResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedScan, setSelectedScan] = useState<ScanResponse | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setLoading(true);
      try {
        const data = await scanService.getUserHistory(page, 10);
        if (!active) return;
        setHistory(data.content || []);
        setTotalPages(data.totalPages || 1);
      } catch (err) {
        console.error(err);
        if (!active) return;
        showToast('Error loading personal scan history logs.', 'error');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [page, showToast]);

  const handleExport = () => {
    if (history.length === 0) {
      showToast('No history records available to export.', 'warning');
      return;
    }
    
    // Format headers and mapping values
    const headers = ['ID', 'Type', 'Target Content', 'Threat Level', 'Risk Score', 'Explanation', 'Date Scanned'];
    const rows = history.map(item => [
      item.id,
      item.type,
      item.content,
      item.threatLevel,
      item.riskScore,
      item.explanation?.replace(/(\r\n|\n|\r)/gm, " ") || '',
      new Date(item.createdAt).toLocaleString()
    ]);

    exportToCSV('scan-history-export', headers, rows);
    showToast('Scan history exported successfully.');
  };

  const columns = [
    {
      header: 'Scanned At',
      accessor: (row: ScanResponse) => (
        <span className="font-mono text-xs text-slate-400">
          {new Date(row.createdAt).toLocaleString()}
        </span>
      ),
    },
    {
      header: 'Category',
      accessor: (row: ScanResponse) => (
        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-900 border border-slate-850 text-slate-400">
          {row.type}
        </span>
      ),
    },
    {
      header: 'Target Content Preview',
      accessor: (row: ScanResponse) => (
        <p className="text-xs font-semibold text-slate-100 max-w-sm truncate">
          {row.content}
        </p>
      ),
    },
    {
      header: 'Threat Rating',
      accessor: (row: ScanResponse) => (
        <span className={`text-xs px-2 py-0.5 rounded-full font-bold border ${
          row.threatLevel === 'HIGH_RISK'
            ? 'bg-red-500/10 border-red-500/30 text-red-400'
            : row.threatLevel === 'MEDIUM_RISK'
            ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
            : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
        }`}>
          {row.riskScore}% ({row.threatLevel})
        </span>
      ),
    },
    {
      header: 'Actions',
      accessor: (row: ScanResponse) => (
        <button
          onClick={() => setSelectedScan(row)}
          className="flex items-center gap-1 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 hover:text-white px-2 py-1.5 rounded-lg text-xs transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Audit Report</span>
        </button>
      ),
      className: 'text-right',
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 tracking-tight">Personal Scan History</h1>
          <p className="text-slate-400 text-sm mt-1">Audit log of your scanned domains, job descriptions, and texts.</p>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20"
        >
          <Download className="w-4 h-4" />
          Export to CSV
        </button>
      </div>

      <Card>
        <DataTable
          columns={columns}
          data={history}
          isLoading={loading}
          emptyMessage="Your personal scan history logs are empty. Start scanning to populate."
          pagination={{
            currentPage: page,
            totalPages: totalPages,
            onPageChange: (newPage) => setPage(newPage),
            hasPrev: page > 0,
            hasNext: page < totalPages - 1,
          }}
        />
      </Card>

      <Modal
        isOpen={!!selectedScan}
        onClose={() => setSelectedScan(null)}
        title="Incident Audit Report"
        size="lg"
      >
        {selectedScan && (
          <div className="space-y-6">
            <div className="flex gap-4 items-center bg-slate-950/45 p-4 rounded-xl border border-slate-850">
              <FileText className="w-8 h-8 text-emerald-400 shrink-0" />
              <div>
                <h4 className="text-sm font-bold text-slate-200">Record #{selectedScan.id}</h4>
                <p className="text-xs text-slate-500">Log timestamp: {new Date(selectedScan.createdAt).toLocaleString()}</p>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Evaluation Payload</span>
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-850 text-xs font-mono break-all text-slate-300">
                {selectedScan.content}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-900/35 border border-slate-800/80 p-3.5 rounded-xl">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Scan Category</span>
                <p className="text-sm font-bold text-slate-200 mt-1">{selectedScan.type}</p>
              </div>

              <div className={`border p-3.5 rounded-xl ${
                selectedScan.threatLevel === 'HIGH_RISK'
                  ? 'bg-red-500/5 border-red-500/20 text-red-400'
                  : selectedScan.threatLevel === 'MEDIUM_RISK'
                  ? 'bg-amber-500/5 border-amber-500/20 text-amber-400'
                  : 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400'
              }`}>
                <span className="text-[10px] font-bold uppercase tracking-wider opacity-75">Threat Severity</span>
                <p className="text-sm font-bold mt-1 capitalize">{selectedScan.threatLevel.replace('_', ' ').toLowerCase()} ({selectedScan.riskScore}%)</p>
              </div>
            </div>

            <div className="bg-slate-950/45 p-4 rounded-xl border border-slate-850">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">AI Engine Analysis</span>
              <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap font-sans">
                {selectedScan.explanation}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
