'use client';

import { useRouter } from 'next/navigation';
import React, { useEffect } from 'react';

export default function OAuthSuccessPage() {
  const router = useRouter();

  useEffect(() => {
    if (window.opener) {
      window.opener.postMessage({ type: 'BOOKNOOK_OAUTH_SUCCESS' }, window.location.origin);
      window.close();
    } else {
      router.replace('/my-shelf');
    }
  }, [router]);

  return (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-24 text-center">
      <h1 className="font-serif text-2xl font-semibold text-primary">
        Authentication Complete
      </h1>
      <p className="mt-2 text-sm text-base-content/75">
        Returning you to BookNook. You may close this window if it does not close
        automatically.
      </p>
    </div>
  );
}
