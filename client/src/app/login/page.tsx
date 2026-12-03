'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { Suspense, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { GoogleOAuthButton } from '@/components/GoogleOAuthButton';
import { authClient, clearCachedJwt } from '@/lib/auth-client';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get('redirect');
  const redirectTo =
    redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//')
      ? redirectParam
      : '/my-shelf';

  const { user, refreshSession } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      router.replace(redirectTo);
    }
  }, [user, router, redirectTo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg('Please enter both your email address and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (error) {
        throw new Error(error.message || 'Invalid email or password.');
      }

      clearCachedJwt();
      await refreshSession();
      toast.success('Welcome back to BookNook.');
      router.push(redirectTo);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-lg border border-base-300 bg-base-100 p-7 shadow-sm sm:p-8">
        <p className="text-xs font-medium tracking-[0.18em] uppercase text-accent">
          Member Access
        </p>
        <h1 className="mt-1.5 font-serif text-3xl font-semibold text-base-content">
          Sign In to BookNook
        </h1>
        <p className="mt-2 text-sm text-base-content/75">
          Access your borrowed books, reading wishlist, and catalog management tools.
        </p>

        <div className="mt-6">
          <GoogleOAuthButton redirectTo={redirectTo} label="Continue with Google" />
        </div>

        <div className="my-6 flex items-center gap-3 text-xs text-base-content/55">
          <div className="h-px flex-1 bg-base-300" />
          <span>or sign in with email</span>
          <div className="h-px flex-1 bg-base-300" />
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mb-4 rounded-md border border-error/30 bg-error/10 px-3.5 py-2.5 text-sm text-error"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-base-content mb-1.5">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="reader@example.com"
              className="input input-bordered w-full bg-base-100"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-base-content mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="input input-bordered w-full bg-base-100 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-base-content/60 hover:text-primary"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full mt-2">
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing In...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-base-content/75">
          New to BookNook?{' '}
          <Link
            href={`/register${redirectParam ? `?redirect=${encodeURIComponent(redirectParam)}` : ''}`}
            className="font-medium text-primary underline decoration-accent underline-offset-4 hover:text-secondary"
          >
            Create a reader account
          </Link>
        </p>
      </div>
    </section>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-14">
          <div className="h-96 animate-pulse rounded-lg border border-base-300 bg-base-200/70" />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
