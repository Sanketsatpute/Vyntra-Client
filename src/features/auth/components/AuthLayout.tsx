
import type { ReactNode } from 'react';
import { CheckCircle2, Layers3 } from 'lucide-react';

interface AuthLayoutProps{
    children: ReactNode;
    heading: string;
    description: string;
}

const AuthLayout = ({children, heading, description }: AuthLayoutProps) => {
    return (
        <div className="min-h-screen grid lg:grid-cols-2 bg-white">

            {/* Left: Auth form */}
            <div className="flex flex-col px-6 py-8 sm:px-12 lg:px-20">

                <div className="flex items-center gap-2">
                    <div className="bg-blue-600 p-2 rounded-lg">
                        <Layers3 className="text-white" size={22} />
                    </div>
                    <span className="text-xl font-bold text-slate-900">
                        Vyntra
                    </span>
                </div>

                <div className="flex flex-1 items-center justify-center py-12">
                    <div className="w-full max-w-md">

                        <h1 className="text-3xl font-bold text-slate-900">
                            {heading}
                        </h1>

                        <p className="mt-2 text-slate-500">
                            {description}
                        </p>

                        <div className="mt-8">
                            {children}
                        </div>

                    </div>
                </div>

                <p className="text-sm text-slate-400 text-center">
                    © 2026 Vyntra. All rights reserved.
                </p>

            </div>

            {/* Right: Branding panel */}
            <div className="hidden lg:flex bg-slate-950 relative overflow-hidden items-center justify-center p-16">
                <div className="absolute w-96 h-96 bg-blue-600/20 blur-3xl rounded-full -top-20 -right-20" />
                <div className="relative max-w-lg">
                    <span className="text-blue-400 text-sm font-semibold uppercase tracking-widest">
                        Work smarter. Together.
                    </span>

                    <h2 className="text-5xl font-bold text-white mt-5 leading-tight">
                        Bring your team's work into focus.
                    </h2>
                    <p className="text-slate-400 mt-6 text-lg leading-relaxed">
                        Plan projects, manage tasks and collaborate
                        with your team, all in one place.
                    </p>
                    <div className="mt-10 space-y-4">

                        {[
                            'Keep every project organized',
                            'Track tasks and team progress',
                            'Collaborate without the chaos'
                        ].map(item => (
                            <div key={item} className="flex gap-3 items-center text-slate-300">
                                <CheckCircle2 className="text-blue-400" size={20} />
                                {item}
                            </div>
                        ))}

                    </div>

                    <div className="mt-14 border border-white/10 bg-white/5 rounded-2xl p-6">
                        <p className="text-slate-300 leading-relaxed">
                            "Great work happens when everyone knows
                            what needs to be done and where things stand."
                        </p>
                        <p className="text-white font-semibold mt-4">
                            Vyntra
                        </p>
                    </div>

                </div>
            </div>

        </div>
    );
};

export default AuthLayout;
