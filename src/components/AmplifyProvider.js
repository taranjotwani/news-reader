'use client';

import { Authenticator } from '@aws-amplify/ui-react';
import { configureAmplify } from '@/lib/amplify-config';
import Header from './Header';
import '@aws-amplify/ui-react/styles.css';

configureAmplify();

export default function AmplifyProvider({ children }) {
  return (
    <Authenticator.Provider>
      <Header />
      {children}
    </Authenticator.Provider>
  );
}
