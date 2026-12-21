
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import {
  CheckCircle2,
  Loader2,
  Mail,
  Users,
  Eye,
  EyeOff,
} from 'lucide-react';

import { invitationService } from '../services/invitationService';
import { useAuth } from '../../auth/context/UseAuth';

function AcceptInvitationPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const { user, loading: authLoading } = useAuth();

  const [invitation, setInvitation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);

  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchInvitation = async () => {
      if (!token) {
        setError('Invalid invitation link.');
        setLoading(false);
        return;
      }

      try {
        const response = await invitationService.getInvitation(token);
        setInvitation(response);
      } catch {
        setError('This invitation is invalid, expired, or already used.');
      } finally {
        setLoading(false);
      }
    };

    fetchInvitation();
  }, [token]);

  const emailMismatch =
    !!user &&
    !!invitation &&
    user.email.toLowerCase() !== invitation.email.toLowerCase();

  const handleRegister = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!token || !fullName.trim() || password.length < 8) {
      setError('Enter your name and a password of at least 8 characters.');
      return;
    }

    try {
      setAccepting(true);
      setError('');

      await invitationService.registerAndAccept(token, {
        fullName: fullName.trim(),
        password,
      });

      // Reload application so AuthContext restores the new session.
      window.location.assign('/app');
    } catch (err: any) {
      const message = err.response?.data?.message;

      if (
        err.response?.status === 409 &&
        typeof message === 'string' &&
        message.toLowerCase().includes('account')
      ) {
        setMode('login');
        setError('An account already exists with this email. Please log in instead.');
      } else {
        setError(
          Array.isArray(message)
            ? message.join(', ')
            : message || 'Unable to create your account.',
        );
      }
    } finally {
      setAccepting(false);
    }
  };

  const handleAccept = async () => {
    if (!token || !user || emailMismatch) return;

    try {
      setAccepting(true);
      setError('');

      await invitationService.acceptInvitation(token);

      window.location.assign('/app');
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Unable to accept this invitation.',
      );
    } finally {
      setAccepting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

        <div className="mb-6 flex justify-center">
          <div className="rounded-2xl bg-indigo-50 p-4">
            <Users className="h-8 w-8 text-indigo-600" />
          </div>
        </div>

        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900">
            You're invited!
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Join your team and start collaborating on Vyntra.
          </p>
        </div>

        {invitation && (
          <div className="mt-7 rounded-xl border border-slate-200 bg-slate-50 p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Workspace
            </p>

            <h2 className="mt-1 text-lg font-semibold text-slate-900">
              {invitation.organizationId?.name || 'Your workspace'}
            </h2>

            <div className="mt-4 flex items-center gap-2 text-sm text-slate-600">
              <Mail size={16} />
              {invitation.email}
            </div>

            <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
              <CheckCircle2 size={16} />
              {invitation.role === 'admin' ? 'Administrator' : 'Member'}
            </div>
          </div>
        )}

        {error && (
          <div className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Authenticated user */}
        {invitation && user && !emailMismatch && (
          <button
            onClick={handleAccept}
            disabled={accepting}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {accepting && <Loader2 size={17} className="animate-spin" />}
            {accepting ? 'Accepting...' : 'Accept invitation'}
          </button>
        )}

        {/* Wrong authenticated account */}
        {invitation && emailMismatch && (
          <div className="mt-6 rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
            This invitation belongs to {invitation.email}, but you're logged in as {user?.email}.
            Please log out and log in using the invited email address.
          </div>
        )}

        {/* New user registration / existing user login */}
        {invitation && !user && (
          <div className="mt-6">

            {mode === 'register' ? (
              <form onSubmit={handleRegister} className="space-y-4">

                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Full name
                  </label>

                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    minLength={2}
                    placeholder="Enter your full name"
                    className="mt-2 w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Email address
                  </label>

                  <input
                    value={invitation.email}
                    readOnly
                    className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-100 px-4 py-3 text-slate-500"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Create password
                  </label>

                  <div className="relative mt-2">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      minLength={8}
                      maxLength={72}
                      required
                      placeholder="Minimum 8 characters"
                      className="w-full rounded-lg border border-slate-200 px-4 py-3 pr-12 outline-none focus:border-indigo-500"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3.5 text-slate-400"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={accepting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {accepting && <Loader2 size={17} className="animate-spin" />}
                  {accepting ? 'Creating account...' : 'Create account & join workspace'}
                </button>

              </form>
            ) : (
              <div className="space-y-3 text-center">
                <p className="text-sm text-slate-600">
                  Already have a Vyntra account? Log in using {invitation.email}.
                </p>

                <Link
                  to={`/login?returnTo=${encodeURIComponent(
                    `/accept-invitation?token=${token}`
                  )}`}
                  className="block w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700"
                >
                  Log in to continue
                </Link>
              </div>
            )}

            {mode === 'register' && (
              <p className="mt-5 text-center text-sm text-slate-500">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setMode('login');
                  }}
                  className="font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  Log in
                </button>
              </p>
            )}

            {mode === 'login' && (
              <p className="mt-5 text-center text-sm text-slate-500">
                New to Vyntra?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setMode('register');
                  }}
                  className="font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  Create account
                </button>
              </p>
            )}

          </div>
        )}

      </div>
    </div>
  );
}

export default AcceptInvitationPage;
