import React from 'react';
import { AuthContainer } from '@/containers/AuthContainer';
import SEO from '@/components/SEO';

/**
 * AuthPage - Page component for authentication
 *
 * This page component:
 * - Renders the AuthContainer which handles all auth logic
 * - Provides SEO metadata
 * - Acts as the route-level component
 *
 * Following Container/Presentational pattern:
 * - Page = Route-level, composes containers
 * - AuthContainer = Logic, state, context connections
 * - LoginForm/RegisterForm = Presentational, UI only
 */
export const AuthPage: React.FC = () => {
  return (
    <>
      <SEO
        title="Login | Limbus Company"
        description="Login or create an account to access Limbus Company features"
        path="/auth"
      />
      <AuthContainer />
    </>
  );
};
