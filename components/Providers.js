'use client';

import { SessionProvider } from 'next-auth/react';
import { Toaster } from 'react-hot-toast';

export default function Providers({ children }) {
  return (
    <SessionProvider>
      {children}
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#14213D',
            color: '#F6F3EC',
            fontFamily: 'var(--font-body)',
            fontSize: '14px',
            borderRadius: '10px',
          },
        }}
      />
    </SessionProvider>
  );
}
