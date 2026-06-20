import React, { useEffect, useState } from 'react';
import { Card } from '../components/Card';
import { DataTable } from '../components/DataTable';
import { Modal } from '../components/Modal';
import { adminService } from '../services/adminService';
import { useToast } from '../context/ToastContext';
import { User, ScamPattern } from '../types';
import { useForm } from 'react-hook-form';
import { Trash2, Edit2, Plus, Users, ShieldAlert } from 'lucide-react';

export const Admin: React.FC = () => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'users' | 'patterns'>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [patterns, setPatterns] = useState<ScamPattern[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPattern, setEditingPattern] = useState<ScamPattern | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      type: 'KEYWORD' as 'KEYWORD' | 'REGEX' | 'DOMAIN',
      pattern: '',
      riskWeight: 10,
      description: '',
    },
  });

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setLoading(true);
      try {
        if (activeTab === 'users') {
          const data = await adminService.getAllUsers();
          if (!active) return;
          setUsers(data);
        } else {
          const data = await adminService.getAllScamPatterns();
          if (!active) return;
          setPatterns(data);
        }
      } catch (err) {
        console.error(err);
        if (!active) return;
        showToast(`Error fetching ${activeTab} records.`, 'error');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [activeTab, showToast]);

  const handleDeleteUser = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await adminService.deleteUser(id);
      showToast('User deleted successfully.');
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      console.error(err);
      showToast('Error deleting user.', 'error');
    }
  };

  const handleDeletePattern = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this scam pattern?')) return;
    try {
      await adminService.deleteScamPattern(id);
      showToast('Scam pattern deleted successfully.');
      setPatterns((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error(err);
      showToast('Error deleting scam pattern.', 'error');
    }
  };

  const handleOpenAddModal = () => {
    setEditingPattern(null);
    reset({
      type: 'KEYWORD',
      pattern: '',
      riskWeight: 10,
      description: '',
    });
    setModalOpen(true);
  };

  const handleOpenEditModal = (pattern: ScamPattern) => {
    setEditingPattern(pattern);
    setValue('type', pattern.type);
    setValue('pattern', pattern.pattern);
    setValue('riskWeight', pattern.riskWeight);
    setValue('description', pattern.description || '');
    setModalOpen(true);
  };

  interface PatternFormData {
    type: 'KEYWORD' | 'REGEX' | 'DOMAIN';
    pattern: string;
    riskWeight: number;
    description: string;
  }

  const onSubmitPattern = async (data: PatternFormData) => {
    try {
      const payload = {
        type: data.type,
        pattern: data.pattern,
        riskWeight: Number(data.riskWeight),
        description: data.description,
      };

      if (editingPattern) {
        const updated = await adminService.updateScamPattern(editingPattern.id, payload);
        showToast('Scam pattern updated.');
        setPatterns((prev) => prev.map((p) => (p.id === editingPattern.id ? updated : p)));
      } else {
        const created = await adminService.createScamPattern(payload);
        showToast('Scam pattern created.');
        setPatterns((prev) => [...prev, created]);
      }
      setModalOpen(false);
    } catch (err) {
      console.error(err);
      showToast('Error saving scam pattern. Make sure pattern is unique.', 'error');
    }
  };

  const userColumns = [
    {
      header: 'Username',
      accessor: (row: User) => <span className="font-bold text-slate-200">{row.username}</span>,
    },
    {
      header: 'Email Address',
      accessor: (row: User) => <span className="text-slate-400">{row.email}</span>,
    },
    {
      header: 'Role',
      accessor: (row: User) => (
        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold select-none border ${
          row.role === 'ADMIN'
            ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
            : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
        }`}>
          {row.role}
        </span>
      ),
    },
    {
      header: 'Date Created',
      accessor: (row: User) => (
        <span className="text-xs text-slate-500">
          {new Date(row.createdAt).toLocaleDateString()}
        </span>
      ),
    },
    {
      header: 'Actions',
      accessor: (row: User) => (
        <button
          onClick={() => handleDeleteUser(row.id)}
          className="text-red-400 hover:text-red-300 p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
          title="Delete User"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      ),
      className: 'text-right',
    },
  ];

  const patternColumns = [
    {
      header: 'Pattern Target',
      accessor: (row: ScamPattern) => (
        <div>
          <span className="font-mono text-xs font-bold text-slate-200 bg-slate-950/40 px-2 py-1 rounded border border-slate-850">
            {row.pattern}
          </span>
        </div>
      ),
    },
    {
      header: 'Type',
      accessor: (row: ScamPattern) => (
        <span className="text-[10px] font-semibold bg-slate-900 border border-slate-800 text-slate-400 px-2 py-0.5 rounded uppercase">
          {row.type}
        </span>
      ),
    },
    {
      header: 'Weight',
      accessor: (row: ScamPattern) => (
        <span className="font-bold text-slate-300">{row.riskWeight}</span>
      ),
    },
    {
      header: 'Description',
      accessor: (row: ScamPattern) => (
        <span className="text-xs text-slate-500 truncate max-w-xs block">
          {row.description || 'No details provided'}
        </span>
      ),
    },
    {
      header: 'Actions',
      accessor: (row: ScamPattern) => (
        <div className="flex gap-2 justify-end">
          <button
            onClick={() => handleOpenEditModal(row)}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
            title="Edit Pattern"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDeletePattern(row.id)}
            className="text-red-400 hover:text-red-300 p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
            title="Delete Pattern"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
      className: 'text-right',
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 tracking-tight">Security Administration</h1>
          <p className="text-slate-400 text-sm mt-1">Configure registered scam indicators and audit system users.</p>
        </div>
        {activeTab === 'patterns' && (
          <button
            onClick={handleOpenAddModal}
            className="flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-lg"
          >
            <Plus className="w-4 h-4" />
            Add Scam Pattern
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800">
        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 text-sm font-semibold transition-all ${
            activeTab === 'users'
              ? 'border-emerald-500 text-emerald-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          User Management
        </button>
        <button
          onClick={() => setActiveTab('patterns')}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 text-sm font-semibold transition-all ${
            activeTab === 'patterns'
              ? 'border-emerald-500 text-emerald-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          Pattern Settings
        </button>
      </div>

      <Card>
        {activeTab === 'users' ? (
          <DataTable columns={userColumns} data={users} isLoading={loading} emptyMessage="No users registered in system." />
        ) : (
          <DataTable columns={patternColumns} data={patterns} isLoading={loading} emptyMessage="No scam patterns registered." />
        )}
      </Card>

      {/* Add / Edit Pattern Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingPattern ? 'Modify Scam Pattern Rule' : 'Register New Scam Pattern'}
        size="md"
      >
        <form onSubmit={handleSubmit(onSubmitPattern)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Pattern Category Type
            </label>
            <select
              {...register('type')}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              <option value="KEYWORD">Keyword Match</option>
              <option value="DOMAIN">Blacklisted Domain</option>
              <option value="REGEX">Regular Expression</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Scam Pattern String
            </label>
            <input
              type="text"
              {...register('pattern', { required: 'Pattern string is required' })}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
              placeholder="e.g. claim-giftcard or paypal-secure-login.net"
            />
            {errors.pattern && (
              <span className="text-xs text-red-400 mt-1 block">{errors.pattern.message}</span>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Risk Weight Factor (1-100)
            </label>
            <input
              type="number"
              {...register('riskWeight', {
                required: 'Risk weight is required',
                min: { value: 1, message: 'Weight must be at least 1' },
                max: { value: 100, message: 'Weight cannot exceed 100' },
              })}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
              placeholder="50"
            />
            {errors.riskWeight && (
              <span className="text-xs text-red-400 mt-1 block">{errors.riskWeight.message}</span>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Heuristic Description
            </label>
            <input
              type="text"
              {...register('description')}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              placeholder="e.g. PayPal impersonation keywords"
            />
          </div>

          <div className="flex gap-2 justify-end pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-bold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 rounded-xl text-xs font-bold transition-colors"
            >
              {editingPattern ? 'Save Changes' : 'Register Rule'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
