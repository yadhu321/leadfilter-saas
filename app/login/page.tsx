'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Loader2, Lock, Mail, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setInfoMsg(null);

    if (isSignUp) {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setErrorMsg(error.message);
      } else {
        setInfoMsg('Account created! Check your email or try logging in.');
        setIsSignUp(false);
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setErrorMsg(error.message);
      } else {
        router.push('/dashboard');
      }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0E2428] flex items-center justify-center p-4 selection:bg-[#C9604B]/30">
      <div className="w-full max-w-md bg-[#132F35] rounded-3xl border border-[#224A52] p-8 md:p-10 space-y-7 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="w-11 h-11 rounded-xl bg-[#C9604B]/15 border border-[#C9604B]/40 flex items-center justify-center mx-auto mb-3">
            <span className="text-[#E88C78] font-bold text-lg">L</span>
          </div>
          <h1 className="text-2xl font-semibold text-[#FAF7F2] tracking-tight">LeadFilter</h1>
          <p className="text-xs text-[#9BB0B4]">
            {isSignUp ? 'Create your client workspace' : 'Sign in to access your qualified leads'}
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-[#C9604B]/15 border border-[#C9604B]/40 rounded-xl text-xs text-[#F5A897]">
            {errorMsg}
          </div>
        )}
        {infoMsg && (
          <div className="p-3 bg-[#1E4F58]/50 border border-[#3B7C87] rounded-xl text-xs text-[#DCE8EA]">
            {infoMsg}
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#B8CACC] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#7D999E] absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#0E2428] border border-[#224A52] focus:border-[#C9604B] outline-none rounded-xl pl-10 pr-3.5 py-3 text-base sm:text-sm text-[#FAF7F2] placeholder-[#5F7B80] transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#B8CACC] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#7D999E] absolute left-3.5 top-3.5" />
              <input
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#0E2428] border border-[#224A52] focus:border-[#C9604B] outline-none rounded-xl pl-10 pr-3.5 py-3 text-base sm:text-sm text-[#FAF7F2] placeholder-[#5F7B80] transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-[#C9604B] hover:bg-[#B24F3C] active:scale-[0.99] text-white font-semibold py-3.5 rounded-xl transition disabled:opacity-60 text-sm shadow-md"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                {isSignUp ? 'Create Workspace' : 'Sign In'}
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center text-xs text-[#8BA2A6]">
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setErrorMsg(null);
            }}
            className="font-semibold text-[#E88C78] hover:underline"
          >
            {isSignUp ? 'Sign in' : 'Sign up'}
          </button>
        </div>
      </div>
    </div>
  );
}