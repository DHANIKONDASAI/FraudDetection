import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Card } from '../components/Card';
import { scanService, ScanResponse } from '../services/scanService';
import { useToast } from '../context/ToastContext';
import { MessageSquare, ShieldAlert, CheckCircle, AlertTriangle, ArrowRight } from 'lucide-react';

export const ScanMessage: React.FC = () => {
  const { showToast } = useToast();
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<ScanResponse | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      content: '',
      type: 'SMS' as 'SMS' | 'WHATSAPP' | 'EMAIL',
    },
  });

  interface ScanMessageFormData {
    content: string;
    type: 'SMS' | 'WHATSAPP' | 'EMAIL';
  }

  const onSubmit = async (data: ScanMessageFormData) => {
    setScanning(true);
    setResult(null);
    try {
      const res = await scanService.scanMessage(data.content, data.type);
      setResult(res);
      showToast('Message scan finished.');
    } catch (err) {
      console.error(err);
      const axiosError = err as { response?: { data?: { message?: string } } };
      showToast(axiosError.response?.data?.message || 'Error processing message scan.', 'error');
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 tracking-tight">Message Threat Scanner</h1>
        <p className="text-slate-400 text-sm mt-1">Scan text details for baiting signals, financial lures, and urgency keywords.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {/* Input Form */}
        <Card className="md:col-span-1" title="Analyze Message">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Origin Channel
              </label>
              <select
                {...register('type')}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
              >
                <option value="SMS">SMS Message</option>
                <option value="WHATSAPP">WhatsApp</option>
                <option value="EMAIL">Email Content</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Text / Message Body
              </label>
              <textarea
                {...register('content', { required: 'Please enter text content to analyze' })}
                rows={6}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all resize-none"
                placeholder="Paste the suspicious message text here..."
              />
              {errors.content && (
                <span className="text-xs text-red-400 mt-1 block">{errors.content.message}</span>
              )}
            </div>

            <button
              type="submit"
              disabled={scanning}
              className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-600/50 text-slate-950 text-sm font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              {scanning ? 'Analyzing text...' : 'Check Content'}
              {!scanning && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </Card>

        {/* Results view */}
        <div className="md:col-span-2 space-y-6">
          {scanning && (
            <Card>
              <div className="py-16 flex flex-col items-center justify-center gap-3">
                <div className="relative w-12 h-12">
                  <div className="absolute inset-0 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin"></div>
                </div>
                <p className="text-sm font-medium text-slate-400 animate-pulse">Deconstructive parser scanning for baits...</p>
              </div>
            </Card>
          )}

          {!scanning && !result && (
            <Card className="border-dashed border-slate-800 py-16 text-center">
              <div className="max-w-xs mx-auto text-slate-500 space-y-2">
                <MessageSquare className="w-12 h-12 mx-auto opacity-30 text-emerald-400" />
                <h4 className="text-sm font-bold text-slate-400">Scanner Standby</h4>
                <p className="text-xs leading-relaxed">Paste messages from suspicious sources to evaluate risk classification scores.</p>
              </div>
            </Card>
          )}

          {result && (
            <Card title="Threat Classification Report">
              <div className="space-y-6">
                {/* Score Alert panel */}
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

                {/* AI Explanation details */}
                <div className="bg-slate-950/45 border border-slate-800/60 p-5 rounded-2xl">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">AI Engine Reasoner</h4>
                  <div className="text-sm leading-relaxed text-slate-300 space-y-4 whitespace-pre-wrap font-sans">
                    {result.explanation}
                  </div>
                </div>

                <div className="text-xs text-slate-500 flex justify-between">
                  <span>ID: #{result.id}</span>
                  <span>Scanned: {new Date(result.createdAt).toLocaleString()}</span>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
