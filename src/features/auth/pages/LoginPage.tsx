
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { Eye, EyeOff, Mail, Lock, ArrowRight } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import AuthLayout from '../components/AuthLayout';
import { loginSchema, type LoginFormValues } from '../schemas/authSchema';
import { useAuth } from '../context/UseAuth';

const LoginPage = () => {
    const { login } = useAuth();

    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const [showPassword, setShowPassword] = useState(false);

    const returnTo = searchParams.get('returnTo');

    const redirectPath =
        returnTo?.startsWith('/') && !returnTo.startsWith('//')
            ? returnTo
            : '/app';

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: '',
            password: ''
        }
    });

    const onSubmit = async (data: LoginFormValues) => {
        try {
            await login(data);
            navigate(redirectPath, { replace: true });
        } catch (error) {
            console.error('Login failed:', error);
        }
    };

    return (
        <AuthLayout
            heading="Welcome back"
            description="Enter your credentials to access your workspace."
        >
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

                <div>
                    <label className="text-sm font-medium text-slate-700">
                        Email address
                    </label>

                    <div className="relative mt-2">
                        <Mail className="absolute left-3 top-3.5 text-slate-400" size={18} />

                        <input
                            {...register('email')}
                            type="email"
                            placeholder="you@company.com"
                            className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    {errors.email && (
                        <p className="mt-1 text-sm text-red-500">
                            {errors.email.message}
                        </p>
                    )}
                </div>

                <div>
                    <div className="flex justify-between">
                        <label className="text-sm font-medium text-slate-700">
                            Password
                        </label>

                        <button
                            type="button"
                            className="text-sm font-medium text-blue-600 hover:text-blue-700"
                        >
                            Forgot password?
                        </button>
                    </div>

                    <div className="relative mt-2">
                        <Lock className="absolute left-3 top-3.5 text-slate-400" size={18} />

                        <input
                            {...register('password')}
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Enter your password"
                            className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-12 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                        <button
                            type="button"
                            onClick={() => setShowPassword(prev => !prev)}
                            className="absolute right-3 top-3.5 text-slate-400"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>

                    {errors.password && (
                        <p className="mt-1 text-sm text-red-500">
                            {errors.password.message}
                        </p>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                >
                    {isSubmitting ? 'Signing in...' : 'Sign in'}
                    <ArrowRight size={18} />
                </button>

            </form>

            <div className="mt-5 rounded-lg border border-blue-100 bg-blue-50/50 p-3">
                <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-800">
                        Want to explore the application?
                    </p>
                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                        Demo access
                    </span>
                </div>

                <p className="mt-1 text-xs text-slate-500">
                    Use our preloaded demo account without creating a new account.
                </p>

                <div className="mt-3 flex items-center justify-between text-sm">
                    <div>
                        <p className="text-xs text-slate-500">Email</p>
                        <p className="font-medium text-slate-700">
                            aarav.deshmukh@aarohandigital.in
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-slate-500">Password</p>
                        <p className="font-medium text-slate-700">
                            rootadmin@1234
                        </p>
                    </div>
                </div>
            </div>

            <p className="mt-8 text-center text-sm text-slate-500">
                Don't have an account?{' '}
                <Link to="/register" className="font-semibold text-blue-600 hover:text-blue-700" >
                    Create an account
                </Link>
            </p>
        </AuthLayout>
    );
};

export default LoginPage;
