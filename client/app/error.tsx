'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center bg-slate-900/60 backdrop-blur-md text-white">
      <h2 className="text-2xl font-bold mb-4">Something went wrong!</h2>
      <button
        className="px-6 py-2 bg-brand-500 hover:bg-brand-600 rounded-3xl transition"
        onClick={() => reset()}
      >
        Try again
      </button>
    </div>
  );
}
