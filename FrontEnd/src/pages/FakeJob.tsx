import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Card } from '../components/Card';
import { scanService, JobScanResponse } from '../services/scanService';
import { useToast } from '../context/ToastContext';
import { Briefcase, ShieldAlert, CheckCircle, AlertTriangle, ArrowRight, Info } from 'lucide-react';

export const FakeJob: React.FC = () => {
  const { showToast } = useToast();
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<JobScanResponse | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: '',
      description: '',
      contactEmail: '',
      salaryInfo: '',
    },
  });

  interface JobFormData {
    title: string;
    description: string;
    contactEmail: string;
    salaryInfo: string;
  }

  const onSubmit = async (data: JobFormData) => {
    setScanning(true);
    setResult(null);
    try {
      const res = await scanService.scanJobOffer({
        title: data.title,
        description: data.description,
        contactEmail: data.contactEmail,
        salaryInfo: data.salaryInfo,
      });
      setResult(res);
      showToast('Recruitment offer evaluation complete.');
    } catch (err) {
      console.error(err);
      const axiosError = err as { response?: { data?: { message?: string } } };
      showToast(axiosError.response?.data?.message || 'Error processing recruitment scan.', 'error');
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 tracking-tight">Recruitment Fraud Detector</h1>
        <p className="text-slate-400 text-sm mt-1">Scan remote job postings for fake training requests and upfront deposits.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        {/* Form container */}
        <Card className="lg:col-span-2" title="Job Information details">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Job Offer Title
              </label>
              <input
                type="text"
                {...register('title', { required: 'Job title is required' })}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                placeholder="e.g. Remote Data Entry Assistant"
              />
              {errors.title && (
                <span className="text-xs text-red-400 mt-1 block">{errors.title.message}</span>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Recruiter Contact Email
              </label>
              <input
                type="text"
                {...register('contactEmail')}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                placeholder="e.g. careers-firm@gmail.com"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Salary / Wage Information
              </label>
              <input
                type="text"
                {...register('salaryInfo')}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                placeholder="e.g. $45 per hour or $5000 a week"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Post / Description Details
              </label>
              <textarea
                {...register('description', { required: 'Description is required' })}
                rows={6}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all resize-none"
                placeholder="Paste the job advertisement text body..."
              />
              {errors.description && (
                <span className="text-xs text-red-400 mt-1 block">{errors.description.message}</span>
              )}
            </div>

            <button
              type="submit"
              disabled={scanning}
              className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-600/50 text-slate-950 text-sm font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              {scanning ? 'Evaluating offer...' : 'Check Job Offer'}
              {!scanning && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </Card>

        {/* Results layout */}
        <div className="lg:col-span-3 space-y-6">
          {scanning && (
            <Card>
              <div className="py-20 flex flex-col items-center justify-center gap-3">
                <div className="relative w-12 h-12">
                  <div className="absolute inset-0 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin"></div>
                </div>
                <p className="text-sm font-medium text-slate-400 animate-pulse">Running domain and fee trigger analytics...</p>
              </div>
            </Card>
          )}

          {!scanning && !result && (
            <Card className="border-dashed border-slate-800 py-24 text-center">
              <div className="max-w-xs mx-auto text-slate-500 space-y-2">
                <Briefcase className="w-12 h-12 mx-auto opacity-30 text-emerald-400" />
                <h4 className="text-sm font-bold text-slate-400">Scanner Standby</h4>
                <p className="text-xs leading-relaxed">Submit the recruiter contact and job posting parameters to review fraud indicators.</p>
              </div>
            </Card>
          )}

          {result && (
            <Card title="Recruitment Evaluation Audit">
              <div className="space-y-6">
                {/* Risk score panel */}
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
                      <p className="text-xs text-slate-400 mt-0.5">Verdict: <span className="font-semibold text-slate-300">{result.verdict}</span></p>
                    </div>
                  </div>
                  <span className="text-2xl font-extrabold">{result.riskScore}%</span>
                </div>

                {/* Audit reasons list */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Identified Risk Factors</h4>
                  {result.reasons.length === 0 ? (
                    <div className="flex items-start gap-2.5 bg-slate-900/30 border border-slate-800/80 p-3.5 rounded-xl text-slate-400 text-xs">
                      <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <p>No immediate scam indicators found in this job posting. Free domain checks and upfront training fee cues are clean.</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {result.reasons.map((reason, idx) => (
                        <div key={idx} className="flex items-start gap-2.5 bg-slate-900/40 border border-slate-800/60 p-3.5 rounded-xl text-sm text-slate-300">
                          <AlertTriangle className={`w-4 h-4 shrink-0 mt-0.5 ${
                            result.threatLevel === 'HIGH_RISK' ? 'text-red-400' : 'text-amber-400'
                          }`} />
                          <p className="text-xs leading-relaxed">{reason}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Secure notice box */}
                <div className="bg-slate-950/45 p-4 rounded-xl border border-slate-800/80 flex gap-3">
                  <Info className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="text-xs font-bold text-slate-200">Security Recommendation</h5>
                    <p className="text-xs text-slate-500 leading-relaxed mt-1">
                      Legitimate employers will never ask for security deposits, onboarding package fees, or request interviews to be conducted entirely via Telegram or Whatsapp.
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
