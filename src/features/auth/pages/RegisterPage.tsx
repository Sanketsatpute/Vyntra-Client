
import { useState } from 'react';
import { Link } from 'react-router';
import { Eye, EyeOff, User, Mail, Building2, Lock, ArrowRight } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router';
import AuthLayout from '../components/AuthLayout';
import {
    registerFormSchema,
    type RegisterFormValues
} from '../schemas/registerFormSchema';
import { useAuth } from '../context/UseAuth';

const RegisterPage = () => {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const { register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm<RegisterFormValues>({
        resolver: zodResolver(registerFormSchema),
        defaultValues: {
            fullName: '',
            email: '',
            organizationName: '',
            password: '',
            confirmPassword: ''
        }
    });
    const { register: registerUser  } = useAuth();


    const onSubmit = async (data: RegisterFormValues) => {
        try {
            const { confirmPassword, ...registrationData } = data;
            await registerUser(registrationData);
            navigate('/login', { replace: true });
        } catch (error) {
            console.error('Registration failed:', error);
        }
    };

    return (
        <AuthLayout
            heading="Create your workspace"
            description="Start organizing your team's work with Vyntra."
        >

            <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-4"
            >

                {/* Full Name */}
                <div>
                    <label className="text-sm font-medium text-slate-700">
                        Full name
                    </label>

                    <div className="relative mt-2">
                        <User className="absolute left-3 top-3.5 text-slate-400" size={18} />

                        <input
                            {...register('fullName')}
                            placeholder="Your full name"
                            className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    {errors.fullName && (
                        <p className="text-sm text-red-500 mt-1">
                            {errors.fullName.message}
                        </p>
                    )}
                </div>

                {/* Email */}
                <div>
                    <label className="text-sm font-medium text-slate-700">
                        Work email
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
                        <p className="text-sm text-red-500 mt-1">
                            {errors.email.message}
                        </p>
                    )}
                </div>

                {/* Organization */}
                <div>
                    <label className="text-sm font-medium text-slate-700">
                        Organization name
                    </label>

                    <div className="relative mt-2">
                        <Building2 className="absolute left-3 top-3.5 text-slate-400" size={18} />

                        <input
                            {...register('organizationName')}
                            placeholder="Your company"
                            className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    {errors.organizationName && (
                        <p className="text-sm text-red-500 mt-1">
                            {errors.organizationName.message}
                        </p>
                    )}
                </div>

                {/* Password */}
                <div>
                    <label className="text-sm font-medium text-slate-700">
                        Password
                    </label>

                    <div className="relative mt-2">
                        <Lock className="absolute left-3 top-3.5 text-slate-400" size={18} />

                        <input
                            {...register('password')}
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Minimum 8 characters"
                            className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-12 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                        <button
                            type="button"
                            onClick={() => setShowPassword(p => !p)}
                            className="absolute right-3 top-3.5 text-slate-400"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>

                    {errors.password && (
                        <p className="text-sm text-red-500 mt-1">
                            {errors.password.message}
                        </p>
                    )}
                </div>

                {/* Confirm Password */}
                <div>
                    <label className="text-sm font-medium text-slate-700">
                        Confirm password
                    </label>

                    <div className="relative mt-2">
                        <Lock className="absolute left-3 top-3.5 text-slate-400" size={18} />

                        <input
                            {...register('confirmPassword')}
                            type={showConfirmPassword ? 'text' : 'password'}
                            placeholder="Re-enter your password"
                            className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-12 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                        <button
                            type="button"
                            onClick={() => setShowConfirmPassword(p => !p)}
                            className="absolute right-3 top-3.5 text-slate-400"
                            aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                        >
                            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>

                    {errors.confirmPassword && (
                        <p className="text-sm text-red-500 mt-1">
                            {errors.confirmPassword.message}
                        </p>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition"
                >
                    {isSubmitting ? 'Creating workspace...' : 'Create workspace'}
                    <ArrowRight size={18} />
                </button>

            </form>

            <p className="text-center text-sm text-slate-500 mt-7">
                Already have an account?{' '}
                <Link
                    to="/login"
                    className="font-semibold text-blue-600 hover:text-blue-700"
                >
                    Sign in
                </Link>
            </p>

        </AuthLayout>
    );
};

export default RegisterPage;
