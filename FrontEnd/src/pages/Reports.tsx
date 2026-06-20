import React, { useEffect, useState } from 'react';
import { Card } from '../components/Card';
import { DataTable } from '../components/DataTable';
import { Modal } from '../components/Modal';
import { scanService, ScanResponse } from '../services/scanService';
import { useToast } from '../context/ToastContext';
import { Search, Filter, Eye } from 'lucide-react';

export const Reports: React.FC = () => {
  const { showToast } = useToast();
  const [reports, setReports] = useState<ScanResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterLevel, setFilterLevel] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedReport, setSelectedReport] = useState<ScanResponse | null>(null);
  const [searchTrigger, setSearchTrigger] = useState(0);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setLoading(true);
      try {
        const data = await scanService.searchReports(
          searchQuery || undefined,
          filterLevel || undefined,
          page,
          10
        );
        if (!active) return;
        setReports(data.content || []);
        setTotalPages(data.totalPages || 1);
      } catch (err) {
        console.error(err);
        if (!active) return;
        showToast('Error retrieving global threat reports database.', 'error');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filterLevel, searchTrigger, showToast]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    setSearchTrigger((prev) => prev + 1);
  };

  const columns = [
    {
      header: 'Scan Target',
      accessor: (row: ScanResponse) => (
        <div>
          <span className="font-bold text-slate-100">{row.title || row.content}</span>
          <p className="text-xs text-slate-500 mt-0.5 truncate max-w-sm">{row.content}</p>
        </div>
      ),
    },
    {
      header: 'Category',
      accessor: (row: ScanResponse) => (
        <span className="text-xs font-semibold px-2 py-1 rounded bg-slate-900 border border-slate-800 text-slate-400">
          {row.type}
        </span>
      ),
    },
    {
      header: 'Threat level',
      accessor: (row: ScanResponse) => (
        <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold select-none border ${
          row.threatLevel === 'HIGH_RISK'
            ? 'bg-red-500/10 border-red-500/30 text-red-400'
            : row.threatLevel === 'MEDIUM_RISK'
            ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
            : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
        }`}>
          {row.threatLevel}
        </span>
      ),
    },
    {
      header: 'Score',
      accessor: (row: ScanResponse) => (
        <span className="font-mono text-xs font-bold text-slate-200">{row.riskScore}%</span>
      ),
    },
    {
      header: 'Actions',
      accessor: (row: ScanResponse) => (
        <button
          onClick={() => setSelectedReport(row)}
          className="flex items-center gap-1 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-lg text-xs transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Audit Details</span>
        </button>
      ),
      className: 'text-right',
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 tracking-tight">Threat Intelligence Reports</h1>
        <p className="text-slate-400 text-sm mt-1">Explore all reported scan incidents and heuristic audit profiles.</p>
      </div>

      <Card>
        {/* Filter controls row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <form onSubmit={handleSearchSubmit} className="flex flex-1 items-center gap-2 max-w-md">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 pl-9 pr-4 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                placeholder="Search threats by content..."
              />
            </div>
            <button
              type="submit"
              className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors"
            >
              Search
            </button>
          </form>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 flex items-center gap-1 font-semibold">
              <Filter className="w-3.5 h-3.5" />
              Filter Severity:
            </span>
            <select
              value={filterLevel}
              onChange={(e) => {
                setFilterLevel(e.target.value);
                setPage(0);
              }}
              className="bg-slate-900 border border-slate-800 rounded-xl py-2.5 px-3 text-xs text-slate-300 focus:outline-none focus:border-emerald-500"
            >
              <option value="">All Severities</option>
              <option value="HIGH_RISK">High Risk</option>
              <option value="MEDIUM_RISK">Medium Risk</option>
              <option value="LOW_RISK">Low Risk</option>
            </select>
          </div>
        </div>

        {/* Data Table */}
        <DataTable
          columns={columns}
          data={reports}
          isLoading={loading}
          emptyMessage="No matching threat reports found."
          pagination={{
            currentPage: page,
            totalPages: totalPages,
            onPageChange: (newPage) => setPage(newPage),
            hasPrev: page > 0,
            hasNext: page < totalPages - 1,
          }}
        />
      </Card>

      {/* Audit Modal */}
      <Modal
        isOpen={!!selectedReport}
        onClose={() => setSelectedReport(null)}
        title="Threat Incident Audit Summary"
        size="lg"
      >
        {selectedReport && (
          <div className="space-y-6">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Report Title</span>
              <h4 className="text-base font-bold text-slate-200">{selectedReport.title || 'Threat Scan'}</h4>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Target Content</span>
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-850 text-xs font-mono break-all text-slate-300 select-all">
                {selectedReport.content}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-900/35 border border-slate-800/80 p-3.5 rounded-xl">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Incident Category</span>
                <p className="text-sm font-bold text-slate-200 mt-1">{selectedReport.type}</p>
              </div>

              <div className={`border p-3.5 rounded-xl ${
                selectedReport.threatLevel === 'HIGH_RISK'
                  ? 'bg-red-500/5 border-red-500/20 text-red-400'
                  : selectedReport.threatLevel === 'MEDIUM_RISK'
                  ? 'bg-amber-500/5 border-amber-500/20 text-amber-400'
                  : 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400'
              }`}>
                <span className="text-[10px] font-bold uppercase tracking-wider opacity-75">Threat Level Assessment</span>
                <p className="text-sm font-bold mt-1 capitalize">{selectedReport.threatLevel.replace('_', ' ').toLowerCase()} ({selectedReport.riskScore}%)</p>
              </div>
            </div>

            <div className="bg-slate-950/45 p-4 rounded-xl border border-slate-850">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">AI Engine Analysis</span>
              <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap font-sans">
                {selectedReport.explanation}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
