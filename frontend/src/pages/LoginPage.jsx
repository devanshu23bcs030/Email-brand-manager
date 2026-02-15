import React, { useEffect } from 'react';
import { FiZap } from 'react-icons/fi';
// The useNavigate import is no longer needed for the auth check
// import { useNavigate } from 'react-router-dom';

const GoogleIcon = () => (
    <svg className="h-5 w-5" viewBox="0 0 48 48">
        <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039L38.802 9.92C34.553 6.08 29.623 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"></path>
        <path fill="#FF3D00" d="M6.306 14.691c-1.229 2.196-1.921 4.752-1.921 7.309s.692 5.113 1.921 7.309l-5.344 4.14C.602 30.563 0 27.42 0 24s.602-6.563 1.638-9.447l5.668 4.138z"></path>
        <path fill="#4CAF50" d="M24 48c5.623 0 10.553-1.92 14.198-5.195l-6.356-4.938c-2.361 1.583-5.38 2.525-8.842 2.525c-6.442 0-11.928-4.212-13.88-9.924l-6.402 4.93C9.042 41.593 15.961 48 24 48z"></path>
        <path fill="#1976D2" d="M43.611 20.083L43.595 20H24v8h11.303a12.012 12.012 0 0 1-5.132 8.356l6.356 4.938C44.477 37.151 48 31.023 48 24c0-2.646-.43-5.166-1.196-7.461L43.611 20.083z"></path>
    </svg>
);

const Keyframes = () => (
    <style dangerouslySetInnerHTML={{ __html: `
        @keyframes subtle-float {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-8px); }
        }
        @keyframes fade-in-up {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
    `}} />
);

const LoginPage = () => {
    // const navigate = useNavigate(); // No longer needed here

    // ✅ THIS useEffect for the mouse effect is perfectly fine to keep.
    useEffect(() => {
        const handleMouseMove = (e) => {
            document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`);
            document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`);
        };

        window.addEventListener('mousemove', handleMouseMove);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
        };
    }, []);
    
    const handleGoogleLogin = () => {
        window.location.href = "http://localhost:5000/auth";
    };

    return (
        <>
            <Keyframes />
            <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-slate-900 text-slate-200">
                
                <div 
                    className="pointer-events-none absolute -inset-px z-0 transition duration-300"
                    style={{
                        background: 'radial-gradient(600px at var(--mouse-x) var(--mouse-y), rgba(168, 85, 247, 0.15), transparent 80%)'
                    }}
                />

                <div className="relative z-10 w-full max-w-md animate-[subtle-float_5s_ease-in-out_infinite]">
                    <div className="relative rounded-2xl border border-slate-800/80 bg-slate-950/60 p-8 shadow-xl backdrop-blur-lg">
                        <div className="flex flex-col items-center text-center">

                            <div className="opacity-0 animate-[fade-in-up_0.7s_ease-out_forwards]">
                                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 shadow-lg">
                                    <FiZap className="h-8 w-8 text-white" />
                                </div>
                            </div>
                            
                            <h1 className="opacity-0 animate-[fade-in-up_0.7s_ease-out_forwards] [animation-delay:0.2s] text-3xl font-bold tracking-tight text-slate-50">
                                Access Your Brand Portal
                            </h1>
                            
                            <p className="opacity-0 animate-[fade-in-up_0.7s_ease-out_forwards] [animation-delay:0.4s] mt-2 max-w-xs text-base text-slate-400">
                                Sign in with your Google account to continue.
                            </p>

                            <div className="w-full mt-8 opacity-0 animate-[fade-in-up_0.7s_ease-out_forwards] [animation-delay:0.6s]">
                                <button
                                    onClick={handleGoogleLogin}
                                    className="group flex w-full items-center justify-center gap-2.5 rounded-lg bg-slate-50 px-4 py-3 font-semibold text-slate-900 transition-all duration-300 ease-in-out hover:bg-white/90 hover:shadow-lg hover:shadow-purple-500/30 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 focus:ring-offset-slate-900"
                                >
                                    <GoogleIcon />
                                    <span>Sign in with Google</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="absolute bottom-6 z-10 text-xs text-slate-600">
                    <p>&copy; {new Date().getFullYear()} BrandManager Inc.</p>
                </div>
            </div>
        </>
    );
};

export default LoginPage;