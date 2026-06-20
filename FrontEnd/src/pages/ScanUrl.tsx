import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Card } from '../components/Card';
import { scanService, ScanResponse } from '../services/scanService';
import { useToast } from '../context/ToastContext';
import { Globe, ShieldAlert, CheckCircle, AlertTriangle, ArrowRight } from 'lucide-react';

export const ScanUrl: React.FC = () => {
  const { showToast } = useToast();
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<ScanResponse | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      url: '',
    },
  });

  const onSubmit = async (data: { url: string }) => {
    setScanning(true);
    setResult(null);
    try {
      const res = await scanService.scanUrl(data.url);
      setResult(res);
      showToast('URL scan finished.');
    } catch (err) {
      console.error(err);
      const axiosError = err as { response?: { data?: { message?: string } } };
      showToast(axiosError.response?.data?.message || 'Error processing URL scan.', 'error');
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 tracking-tight">Phishing URL Scanner</h1>
        <p className="text-slate-400 text-sm mt-1">Check structural domain paths for homograph mimicry and typosquatting.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {/* Input Card */}
        <Card className="md:col-span-1" title="Initiate Scan">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Target Link / URL
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                  <Globe className="w-5 h-5" />
                </span>
                <input
                  type="text"
                  {...register('url', { required: 'Please enter a URL to check' })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                  placeholder="e.g. paypal-secure-update.net"
                />
              </div>
              {errors.url && (
                <span className="text-xs text-red-400 mt-1 block">{errors.url.message}</span>
              )}
            </div>

            <button
              type="submit"
              disabled={scanning}
              className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-600/50 text-slate-950 text-sm font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              {scanning ? 'Analyzing Domain...' : 'Scan URL'}
              {!scanning && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </Card>

        {/* Results Card */}
        <div className="md:col-span-2 space-y-6">
          {scanning && (
            <Card>
              <div className="py-12 flex flex-col items-center justify-center gap-3">
                <div className="relative w-12 h-12">
                  <div className="absolute inset-0 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin"></div>
                </div>
                <p className="text-sm font-medium text-slate-400 animate-pulse">Running heuristic brand alignment checks...</p>
              </div>
            </Card>
          )}

          {!scanning && !result && (
            <Card className="border-dashed border-slate-800 py-16 text-center">
              <div className="max-w-xs mx-auto text-slate-500 space-y-2">
                <ShieldAlert className="w-12 h-12 mx-auto opacity-30 text-emerald-400" />
                <h4 className="text-sm font-bold text-slate-400">Scanner Standby</h4>
                <p className="text-xs leading-relaxed">Input an external domain link to check risk indicators and read AI explanations.</p>
              </div>
            </Card>
          )}

          {result && (
            <Card title="Assessment Report">
              <div className="space-y-6">
                {/* Risk Gauge Header */}
                <div className={`p-4 rounded-2xl flex items-center justify-between border ${
                  result.threatLevel === 'HIGH_RISK'
                    ? 'bg-red-500/5 border-red-500/25 text-red-400'
                    : result.threatLevel === 'MEDIUM_RISK'
                    ? 'bg-amber-500/5 border-amber-500/25 text-amber-400'
                    : 'bg-emerald-500/5 border-emerald-500/25 text-emerald-400'
                }`}>
                  <div className="flex items-center gap-3">
                    {result.threatLevel === 'HIGH_RISK' ? (
                      <AlertTriangle className="w-6 h-6 shrink-0" />
                    ) : result.threatLevel === 'MEDIUM_RISK' ? (
                      <ShieldAlert className="w-6 h-6 shrink-0" />
                    ) : (
                      <CheckCircle className="w-6 h-6 shrink-0" />
                    )}
                    <div>
                      <h4 className="text-sm font-bold capitalize">{result.threatLevel.replace('_', ' ').toLowerCase()}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">Calculated score: {result.riskScore}%</p>
                    </div>
                  </div>
                  <span className="text-2xl font-extrabold">{result.riskScore}%</span>
                </div>

                {/* AI Markdown Explanation */}
                <div className="bg-slate-950/45 border border-slate-800/60 p-5 rounded-2xl">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">AI Engine Reasoner</h4>
                  <div className="text-sm leading-relaxed text-slate-300 space-y-4 whitespace-pre-wrap font-sans">
                    {result.explanation}
                  </div>
                </div>

                <div className="text-xs text-slate-500 flex justify-between">
                  <span>ID: #{result.id}</span>
                  <span>Scanned at: {new Date(result.createdAt).toLocaleString()}</span>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
