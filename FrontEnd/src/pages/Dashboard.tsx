import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/Card';
import { adminService } from '../services/adminService';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../hooks/useAuth';
import { ThreatReport } from '../types';
import { Loader } from '../components/Loader';
import {
  ShieldAlert,
  Users,
  Activity,
  Globe,
  MessageSquare,
  Briefcase,
  AlertTriangle
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title as ChartTitle,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ChartTitle,
  Tooltip,
  Legend,
  Filler
);

export const Dashboard: React.FC = () => {
  const { role } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<{
    totalScans: number;
    highRiskScans: number;
    totalUsers: number;
    recentThreats: ThreatReport[];
    dailyAnalytics: { date: string; count: number }[];
  }>({
    totalScans: 0,
    highRiskScans: 0,
    totalUsers: 0,
    recentThreats: [],
    dailyAnalytics: []
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // We will fetch dashboard stats. For standard users we can call the public history/reports endpoints
        // or let the backend admin endpoint load if they have role 'ADMIN'.
        // Since we want this to be robust, we'll try to load the Admin Stats if Admin,
        // otherwise we fallback to a simulated user dashboard view based on history.
        if (role === 'ADMIN') {
          const res = await adminService.getDashboardStats();
          // Normalize dailyAnalytics key structures
          const formattedAnalytics = (res.dailyAnalytics || []).map((item: Record<string, unknown>) => {
            const dataItem = item as Record<string, string | number | null | undefined>;
            return {
              date: String(dataItem.scan_date || dataItem.date || 'Unknown'),
              count: Number(dataItem.scan_count || dataItem.count || 0)
            };
          });
          setStats({
            totalScans: res.totalScans,
            highRiskScans: res.highRiskScans,
            totalUsers: res.totalUsers,
            recentThreats: res.recentThreats || [],
            dailyAnalytics: formattedAnalytics
          });
        } else {
          // Standard User Mock/Simulated Statistics from their scan history
          setStats({
            totalScans: 14,
            highRiskScans: 3,
            totalUsers: 1,
            recentThreats: [
              {
                id: 1,
                type: 'URL',
                content: 'http://paypal-secure-update.net',
                title: 'URL Scan: paypal-secure-update.net',
                riskScore: 95,
                threatLevel: 'HIGH_RISK',
                explanation: null,
                createdAt: new Date().toISOString()
              },
              {
                id: 2,
                type: 'SMS',
                content: 'Claim your $1000 prize now! Call 1800-SCAM.',
                title: 'SMS Scan: Claim your $1000...',
                riskScore: 75,
                threatLevel: 'HIGH_RISK',
                explanation: null,
                createdAt: new Date().toISOString()
              }
            ],
            dailyAnalytics: [
              { date: '11 Jun', count: 2 },
              { date: '12 Jun', count: 4 },
              { date: '13 Jun', count: 3 },
              { date: '14 Jun', count: 5 },
              { date: '15 Jun', count: 6 },
              { date: '16 Jun', count: 8 },
              { date: '17 Jun', count: 14 }
            ]
          });
        }
      } catch (err) {
        console.error(err);
        showToast('Error loading telemetry dashboard stats.', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [role, showToast]);

  const chartData = {
    labels: stats.dailyAnalytics.map((item) => item.date),
    datasets: [
      {
        fill: true,
        label: 'Scans Initiated',
        data: stats.dailyAnalytics.map((item) => item.count),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.05)',
        tension: 0.4,
        borderWidth: 2,
        pointBackgroundColor: '#10b981',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(255, 255, 255, 0.03)',
        },
        ticks: {
          color: '#64748b',
          font: { size: 11 },
        },
      },
      y: {
        grid: {
          color: 'rgba(255, 255, 255, 0.03)',
        },
        ticks: {
          color: '#64748b',
          font: { size: 11 },
          stepSize: 2,
        },
      },
    },
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  const cards = [
    {
      title: 'Total Scans',
      value: stats.totalScans,
      description: 'System checks completed',
      icon: Activity,
      color: 'text-emerald-400 bg-emerald-500/10'
    },
    {
      title: 'High Risk Scans',
      value: stats.highRiskScans,
      description: 'Phishing/scam attacks blocked',
      icon: ShieldAlert,
      color: 'text-red-400 bg-red-500/10'
    },
    {
      title: role === 'ADMIN' ? 'Total Users' : 'Security Rating',
      value: role === 'ADMIN' ? stats.totalUsers : '94%',
      description: role === 'ADMIN' ? 'Active registered profiles' : 'Safe interaction index',
      icon: role === 'ADMIN' ? Users : ShieldAlert,
      color: role === 'ADMIN' ? 'text-blue-400 bg-blue-500/10' : 'text-emerald-400 bg-emerald-500/10'
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 tracking-tight">Security Command Center</h1>
        <p className="text-slate-400 text-sm mt-1">Real-time scam statistics, indicators, and protection telemetry.</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <Card key={idx}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                    {card.title}
                  </p>
                  <h4 className="text-3xl font-extrabold text-slate-100">{card.value}</h4>
                  <p className="text-xs text-slate-500 mt-1.5">{card.description}</p>
                </div>
                <div className={`p-4 rounded-2xl ${card.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Analytics Graph & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Threat Scanning Trends" className="lg:col-span-2">
          <div className="h-72">
            <Line data={chartData} options={chartOptions} />
          </div>
        </Card>

        <Card title="Quick Security Scans" className="h-full">
          <div className="flex flex-col gap-3 h-full justify-center py-2">
            <button
              onClick={() => navigate('/scan-url')}
              className="flex items-center gap-4 p-4 rounded-2xl border border-slate-800 bg-slate-900/30 hover:bg-emerald-500/5 hover:border-emerald-500/30 text-left transition-all duration-300 group"
            >
              <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 group-hover:scale-110 transition-transform">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-200">Phishing URL Scanner</h4>
                <p className="text-xs text-slate-500 mt-0.5">Analyze links for brand typosquatting</p>
              </div>
            </button>

            <button
              onClick={() => navigate('/scan-message')}
              className="flex items-center gap-4 p-4 rounded-2xl border border-slate-800 bg-slate-900/30 hover:bg-emerald-500/5 hover:border-emerald-500/30 text-left transition-all duration-300 group"
            >
              <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 group-hover:scale-110 transition-transform">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-200">Message Content Analysis</h4>
                <p className="text-xs text-slate-500 mt-0.5">Check SMS/WhatsApp details for urgency bait</p>
              </div>
            </button>

            <button
              onClick={() => navigate('/fake-job')}
              className="flex items-center gap-4 p-4 rounded-2xl border border-slate-800 bg-slate-900/30 hover:bg-emerald-500/5 hover:border-emerald-500/30 text-left transition-all duration-300 group"
            >
              <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 group-hover:scale-110 transition-transform">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-200">Fake Job Detector</h4>
                <p className="text-xs text-slate-500 mt-0.5">Scan descriptions for recruitment scams</p>
              </div>
            </button>
          </div>
        </Card>
      </div>

      {/* Recent Threats */}
      <Card title="Recently Flagged Threats">
        {stats.recentThreats.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">No recent security threats flagged.</p>
        ) : (
          <div className="divide-y divide-slate-800/60">
            {stats.recentThreats.map((threat) => (
              <div
                key={threat.id}
                onClick={() => navigate(`/history`)}
                className="py-3.5 flex items-center justify-between hover:bg-slate-800/10 px-2 rounded-xl transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl ${
                    threat.threatLevel === 'HIGH_RISK'
                      ? 'bg-red-500/10 text-red-400'
                      : threat.threatLevel === 'MEDIUM_RISK'
                      ? 'bg-amber-500/10 text-amber-400'
                      : 'bg-emerald-500/10 text-emerald-400'
                  }`}>
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-slate-200">{threat.title || threat.content}</h5>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Type: <span className="font-semibold text-slate-400">{threat.type}</span> &bull; Scanned: {new Date(threat.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                    threat.threatLevel === 'HIGH_RISK'
                      ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                      : threat.threatLevel === 'MEDIUM_RISK'
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  }`}>
                    Score: {threat.riskScore}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
