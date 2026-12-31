import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Lock, KeyRound, Stethoscope, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Spinner } from '../../components/ui/Spinner';

export function ForgotPasswordPage() {
  const [step,    setStep]    = useState(1); // 1 = request OTP, 2 = enter OTP + new password, 3 = done
  const [email,   setEmail]   = useState('');
  const [otp,     setOtp]     = useState('');
  const [newPwd,  setNewPwd]  = useState('');
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const { forgotPassword, resetPassword } = useAuth();

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await forgotPassword(email);
      setStep(2);
    } catch (err) {
      setError(err.message || 'Failed to send OTP.');
    }
    setLoading(false);
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    if (newPwd.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      await resetPassword(email, otp, newPwd);
      setStep(3);
    } catch (err) {
      setError(err.message || 'Failed to reset password.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#eefbf8] via-white to-[#f0f3bd]/40 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-primary-600 flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Stethoscope className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Reset Password</h1>
          <p className="text-gray-500 text-sm mt-1">We'll email a 6-digit OTP to your admin Gmail</p>
        </div>

        <div className="card p-8">
          {error && (
            <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl mb-6">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {step === 1 && (
            <form onSubmit={handleRequestOtp} className="space-y-5">
              <div>
                <label className="label">Admin Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="email" required className="input-field pl-11"
                    placeholder="Your admin email"
                    value={email} onChange={e => setEmail(e.target.value)} />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
                {loading ? <><Spinner size="sm" /> Sending OTP…</> : 'Send Reset OTP'}
              </button>
              <p className="text-center text-sm text-gray-500">
                <Link to="/admin/login" className="text-primary-600 hover:underline">← Back to Login</Link>
              </p>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleReset} className="space-y-5">
              <p className="text-sm text-gray-600">
                Enter the 6-digit OTP sent to <strong>{email}</strong> and choose a new password.
              </p>
              <div>
                <label className="label">6-Digit OTP</label>
                <div className="relative">
                  <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="text" required maxLength={6} className="input-field pl-11"
                    placeholder="123456"
                    value={otp} onChange={e => setOtp(e.target.value)} />
                </div>
              </div>
              <div>
                <label className="label">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="password" required minLength={6} className="input-field pl-11"
                    placeholder="Minimum 6 characters"
                    value={newPwd} onChange={e => setNewPwd(e.target.value)} />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
                {loading ? <><Spinner size="sm" /> Resetting…</> : 'Reset Password'}
              </button>
              <button type="button" onClick={() => setStep(1)} className="w-full text-center text-sm text-gray-500 hover:text-primary-600">
                ← Request new OTP
              </button>
            </form>
          )}

          {step === 3 && (
            <div className="text-center">
              <CheckCircle className="w-14 h-14 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Password Reset!</h3>
              <p className="text-gray-500 text-sm mb-6">Your password has been updated. You can now sign in.</p>
              <Link to="/admin/login" className="btn-primary w-full justify-center">Back to Login</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
