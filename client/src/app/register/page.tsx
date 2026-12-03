'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { Suspense, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Check, Eye, EyeOff, Loader2, X } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { GoogleOAuthButton } from '@/components/GoogleOAuthButton';
import { authClient, clearCachedJwt } from '@/lib/auth-client';
import { evaluatePassword } from '@/lib/password-validation';

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get('redirect');
  const redirectTo =
    redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//')
      ? redirectParam
      : '/my-shelf';

  const { user, refreshSession } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const passwordStatus = evaluatePassword(password);
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;

  useEffect(() => {
    if (user) {
      router.replace(redirectTo);
    }
  }, [user, router, redirectTo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (name.trim().length < 2) {
      setErrorMsg('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!passwordStatus.isValid) {
      setErrorMsg('Please satisfy all password security requirements below.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      if (error) {
        throw new Error(error.message || 'Unable to create account.');
      }

      clearCachedJwt();
      await refreshSession();
      toast.success('Account created! Welcome to BookNook.');
      router.push(redirectTo);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Registration failed.';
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
          Library Membership
        </p>
        <h1 className="mt-1.5 font-serif text-3xl font-semibold text-base-content">
          Create Your Account
        </h1>
        <p className="mt-2 text-sm text-base-content/75">
          Join BookNook to borrow editions, curate a wishlist, and add volumes.
        </p>

        <div className="mt-6">
          <GoogleOAuthButton redirectTo={redirectTo} label="Sign up with Google" />
        </div>

        <div className="my-6 flex items-center gap-3 text-xs text-base-content/55">
          <div className="h-px flex-1 bg-base-300" />
          <span>or register with email</span>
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
            <label htmlFor="name" className="block text-sm font-medium text-base-content mb-1.5">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Clara Vance"
              className="input input-bordered w-full bg-base-100"
            />
          </div>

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
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="password" className="block text-sm font-medium text-base-content">
                Password
              </label>
              {password.length > 0 && (
                <span
                  className={`text-xs font-medium ${
                    passwordStatus.score === 5
                      ? 'text-success'
                      : passwordStatus.score >= 3
                        ? 'text-warning'
                        : 'text-error'
                  }`}
                >
                  {passwordStatus.strengthLabel}
                </span>
              )}
            </div>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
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

            {/* Password strength bar & live validation rules */}
            <div className="mt-2.5 space-y-2 rounded-md border border-base-300 bg-base-200/50 p-3">
              <div className="grid grid-cols-5 gap-1">
                {[1, 2, 3, 4, 5].map((step) => (
                  <div
                    key={step}
                    className={`h-1 rounded-full transition-colors ${
                      passwordStatus.score >= step
                        ? passwordStatus.score === 5
                          ? 'bg-success'
                          : 'bg-accent'
                        : 'bg-base-300'
                    }`}
                  />
                ))}
              </div>
              <ul className="space-y-1 text-xs">
                {passwordStatus.checks.map((rule) => (
                  <li
                    key={rule.id}
                    className={`flex items-center gap-2 ${
                      rule.passed ? 'text-success' : 'text-base-content/65'
                    }`}
                  >
                    {rule.passed ? (
                      <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <X className="h-3.5 w-3.5 shrink-0 opacity-50" aria-hidden="true" />
                    )}
                    <span>{rule.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-base-content mb-1.5"
            >
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              className="input input-bordered w-full bg-base-100"
            />
            {confirmPassword.length > 0 && !passwordsMatch && (
              <p className="mt-1 text-xs text-error">Passwords do not match.</p>
            )}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full mt-2">
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating Account...
              </>
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-base-content/75">
          Already a member?{' '}
          <Link
            href={`/login${redirectParam ? `?redirect=${encodeURIComponent(redirectParam)}` : ''}`}
            className="font-medium text-primary underline decoration-accent underline-offset-4 hover:text-secondary"
          >
            Sign in instead
          </Link>
        </p>
      </div>
    </section>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-14">
          <div className="h-[520px] animate-pulse rounded-lg border border-base-300 bg-base-200/70" />
        </div>
      }
    >
      <RegisterFormContent />
    </Suspense>
  );
}
