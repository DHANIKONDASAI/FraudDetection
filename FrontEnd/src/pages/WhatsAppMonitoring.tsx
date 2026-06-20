import React, { useState } from 'react';
import { Card } from '../components/Card';
import { useToast } from '../context/ToastContext';
import { useForm } from 'react-hook-form';
import api from '../services/api';
import { MessageCircle, Send, Terminal } from 'lucide-react';

interface WhatsAppStreamMessage {
  id: string;
  from: string;
  body: string;
  isScam: boolean;
  riskScore: number;
  reasons: string[];
  replyText: string;
  timestamp: string;
}

const timeOne = new Date(Date.now() - 3600000).toLocaleTimeString();
const timeTwo = new Date(Date.now() - 1800000).toLocaleTimeString();

const INITIAL_MESSAGES: WhatsAppStreamMessage[] = [
  {
    id: '1',
    from: '+1 (555) 019-2834',
    body: 'Urgent action: Your Netflix account has been suspended. Please confirm billing at: https://support-netflix-billing.com',
    isScam: true,
    riskScore: 90,
    reasons: ['Matches blacklisted domain', 'Urgency pressure triggers'],
    replyText: '🚨 *SMART SCAM DETECT ALERT* 🚨\nThis message has been flagged as a *HIGH RISK SCAM* (Score: 90%).\n⚠️ *DO NOT* click any links or provide personal information.',
    timestamp: timeOne,
  },
  {
    id: '2',
    from: '+1 (555) 012-3948',
    body: 'Hey there, did we still have our sync at 3 PM today?',
    isScam: false,
    riskScore: 5,
    reasons: [],
    replyText: '✅ *SMART SCAM DETECT VERDICT* ✅\nThis message appears to be *SAFE* (Score: 5%).\nHowever, always stay cautious with unsolicited messages.',
    timestamp: timeTwo,
  }
];

interface WhatsAppFormData {
  from: string;
  body: string;
}

export const WhatsAppMonitoring: React.FC = () => {
  const { showToast } = useToast();
  const [messages, setMessages] = useState<WhatsAppStreamMessage[]>(INITIAL_MESSAGES);
  const [simulating, setSimulating] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<WhatsAppFormData>({
    defaultValues: {
      from: '+1 (555) 019-9999',
      body: '',
    },
  });

  const onSubmitSimulation = async (data: WhatsAppFormData) => {
    setSimulating(true);
    try {
      // Trigger the backend WhatsApp webhook endpoint
      const response = await api.post('/public/whatsapp/webhook', {
        from: data.from,
        body: data.body,
      });

      const result = response.data;

      const newMsg: WhatsAppStreamMessage = {
        id: (messages.length + 1).toString(),
        from: data.from,
        body: data.body,
        isScam: result.isScam,
        riskScore: result.riskScore,
        reasons: result.reasons || [],
        replyText: result.replyText,
        timestamp: new Date().toLocaleTimeString(),
      };

      setMessages((prev) => [newMsg, ...prev]);
      showToast('Mock WhatsApp message processed and streamed.');
      reset({ from: data.from, body: '' });
    } catch (err) {
      console.error(err);
      showToast('Error processing mock webhook payload.', 'error');
    } finally {
      setSimulating(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 tracking-tight">WhatsApp Monitoring Stream</h1>
        <p className="text-slate-400 text-sm mt-1">Live webhook threat classifier and suggested auto-response manager.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        {/* Simulated Webhook Injector */}
        <Card className="lg:col-span-2" title="Webhook Payload Sandbox">
          <div className="mb-4 p-3 rounded-xl bg-slate-950/40 border border-slate-850 flex gap-2.5">
            <Terminal className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <p className="text-xs text-slate-500 leading-relaxed">
              Submit custom payloads below to simulate incoming WhatsApp webhooks processed by <code>/api/public/whatsapp/webhook</code>.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmitSimulation)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Sender Number
              </label>
              <input
                type="text"
                {...register('from', { required: 'Sender phone number is required' })}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
                placeholder="+1 (555) 000-0000"
              />
              {errors.from && (
                <span className="text-xs text-red-400 mt-1 block">{errors.from.message}</span>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Message Body
              </label>
              <textarea
                {...register('body', { required: 'Message body content is required' })}
                rows={4}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 resize-none"
                placeholder="Type messages (e.g. including 'lottery winner' or 'verify paypal')..."
              />
              {errors.body && (
                <span className="text-xs text-red-400 mt-1 block">{errors.body.message}</span>
              )}
            </div>

            <button
              type="submit"
              disabled={simulating}
              className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-600/50 text-slate-950 text-sm font-bold py-3 px-4 rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all"
            >
              <Send className="w-4 h-4" />
              {simulating ? 'Injecting webhook...' : 'Simulate Message'}
            </button>
          </form>
        </Card>

        {/* Live Stream List */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between px-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Live Message Log</span>
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              Stream Active
            </span>
          </div>

          <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
            {messages.length === 0 ? (
              <Card className="text-center py-16 text-slate-500">
                No active WhatsApp payloads registered.
              </Card>
            ) : (
              messages.map((msg) => (
                <Card key={msg.id} className="transition-all duration-300 hover:border-slate-700/60">
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-slate-800/60 pb-2.5">
                      <div className="flex items-center gap-2">
                        <MessageCircle className="w-4 h-4 text-emerald-400" />
                        <span className="text-xs font-bold text-slate-300">{msg.from}</span>
                      </div>
                      <span className="text-[10px] text-slate-500">{msg.timestamp}</span>
                    </div>

                    {/* Content Body */}
                    <p className="text-sm text-slate-200 font-medium leading-relaxed italic bg-slate-950/35 p-3 rounded-xl border border-slate-850">
                      "{msg.body}"
                    </p>

                    {/* Threat Details */}
                    <div className="flex flex-wrap items-center gap-3">
                      <span className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full border ${
                        msg.isScam
                          ? 'bg-red-500/10 border-red-500/30 text-red-400'
                          : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                      }`}>
                        Score: {msg.riskScore}% ({msg.isScam ? 'SCAM FLAGGED' : 'SAFE VERDICT'})
                      </span>

                      {msg.reasons.map((reason, index) => (
                        <span key={index} className="text-[10px] bg-slate-900 border border-slate-800 text-slate-400 px-2.5 py-1 rounded-full">
                          {reason}
                        </span>
                      ))}
                    </div>

                    {/* Auto Reply Suggested Output */}
                    <div className="bg-slate-950/60 border border-slate-850 rounded-xl p-4 space-y-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Suggested Auto-Reply response</span>
                      <pre className="text-xs font-mono text-slate-300 whitespace-pre-wrap leading-relaxed">
                        {msg.replyText}
                      </pre>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
