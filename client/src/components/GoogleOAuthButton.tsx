'use client';

import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Loader2 } from 'lucide-react';
import { useAuth } from './AuthProvider';
import { fetchAuthProviders } from '@/lib/api-client';
import { authClient, clearCachedJwt } from '@/lib/auth-client';

interface GoogleOAuthButtonProps {
  redirectTo?: string;
  label?: string;
}

export function GoogleOAuthButton({
  redirectTo = '/my-shelf',
  label = 'Continue with Google',
}: GoogleOAuthButtonProps) {
  const router = useRouter();
  const { refreshSession } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isConfigured, setIsConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    fetchAuthProviders()
      .then((res) => setIsConfigured(res.googleOAuth))
      .catch(() => setIsConfigured(false));
  }, []);

  const handleGoogleSignIn = async () => {
    if (isConfigured === false) {
      toast.error(
        'Google OAuth credentials (GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET) are not configured yet. Please use email and password or configure Google OAuth in environment secrets.'
      );
      return;
    }

    setIsLoading(true);
    try {
      const callbackURL = `${window.location.origin}/oauth-success`;
      const { data, error } = await authClient.signIn.social({
        provider: 'google',
        callbackURL,
        disableRedirect: true,
      });

      if (error || !data?.url) {
        throw new Error(error?.message || 'Unable to start Google sign-in.');
      }

      const width = 520;
      const height = 640;
      const left = window.screenX + (window.outerWidth - width) / 2;
      const top = window.screenY + (window.outerHeight - height) / 2;

      const popup = window.open(
        data.url,
        'booknook_google_oauth',
        `width=${width},height=${height},left=${left},top=${top}`
      );

      if (!popup) {
        toast.error('Popup was blocked. Please allow popups for this site to sign in with Google.');
        setIsLoading(false);
        return;
      }

      const handleMessage = async (event: MessageEvent) => {
        if (event.origin !== window.location.origin) return;
        if (event.data?.type === 'BOOKNOOK_OAUTH_SUCCESS') {
          window.removeEventListener('message', handleMessage);
          clearInterval(pollClosed);
          try {
            popup.close();
          } catch {
            // ignore cross-origin close check
          }
          clearCachedJwt();
          await refreshSession();
          toast.success('Signed in with Google.');
          setIsLoading(false);
          router.push(redirectTo);
        }
      };

      const pollClosed = window.setInterval(async () => {
        if (popup.closed) {
          window.clearInterval(pollClosed);
          window.removeEventListener('message', handleMessage);
          await refreshSession();
          setIsLoading(false);
        }
      }, 600);

      window.addEventListener('message', handleMessage);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      toast.error(msg);
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleGoogleSignIn}
      disabled={isLoading}
      className="btn btn-outline w-full border-base-300 bg-base-100 text-base-content hover:border-primary hover:bg-base-200"
    >
      {isLoading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Connecting to Google...
        </>
      ) : (
        <>
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
