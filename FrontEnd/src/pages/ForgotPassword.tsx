import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { authService } from '../services/authService';
import { useToast } from '../context/ToastContext';
import { Mail, ArrowLeft } from 'lucide-react';

export const ForgotPassword: React.FC = () => {
  const { showToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (data: { email: string }) => {
    setIsSubmitting(true);
    try {
      const msg = await authService.forgotPassword(data.email);
      showToast(msg);
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      showToast('Something went wrong. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-bold text-slate-100 mb-2">Reset Password</h2>
      
      {submitted ? (
        <div className="space-y-4">
          <p className="text-slate-300 text-sm">
            We have sent a reset password link to your email address. Please follow the instructions to set up your new credentials.
          </p>
          <Link
            to="/login"
            className="w-full flex items-center justify-center gap-2 border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-200 text-sm font-semibold py-3.5 px-4 rounded-xl transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Login
          </Link>
        </div>
      ) : (
        <>
          <p className="text-slate-400 text-sm mb-6">
            Enter your registered email below, and we will send you instructions to reset your password.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                  <Mail className="w-5 h-5" />
                </span>
                <input
                  type="email"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+$/i, message: 'Invalid email address format' },
                  })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                  placeholder="name@example.com"
                />
              </div>
              {errors.email && (
                <span className="text-xs text-red-400 mt-1 block">{errors.email.message}</span>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-600/50 text-slate-950 text-sm font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20 active:scale-[0.98] transition-all"
            >
              {isSubmitting ? 'Requesting Link...' : 'Request Reset Link'}
            </button>
          </form>

          <p className="text-slate-400 text-xs text-center mt-6">
            <Link to="/login" className="inline-flex items-center gap-1 hover:text-white font-semibold">
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Sign In
            </Link>
          </p>
        </>
      )}
    </div>
  );
};
