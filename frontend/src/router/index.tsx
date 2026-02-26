import { createBrowserRouter } from 'react-router';
import { Suspense, lazy } from 'react';
import Layout from '@/components/Layout';
import LoadingOverlay from '@/components/LoadingOverlay';

// Lazy load all pages
const Home = lazy(() => import('@/pages/Home'));
const SiteSupport = lazy(() => import('@/pages/SiteSupport'));
const MdBuilder = lazy(() => import('@/pages/MdBuilder'));
const Identities = lazy(() => import('@/pages/Identities'));
const IdentityDetail = lazy(() => import('@/pages/IdentityDetail'));
const Ego = lazy(() => import('@/pages/Ego'));
const GuidesSupports = lazy(() => import('@/pages/GuidesSupports'));
const MirrorDungeonPack = lazy(() => import('@/pages/MirrorDungeonPack'));
const Statuses = lazy(() => import('@/pages/Statuses'));
const AboutTheGame = lazy(() => import('@/pages/AboutTheGame'));
const SiteTeam = lazy(() => import('@/pages/SiteTeam'));
const NotFound = lazy(() => import('@/pages/NotFound'));
import { AuthPage } from '@/pages/AuthPage';
import { AccountPage } from '@/pages/AccountPage';
import { ProtectedRoute } from '@/components/ProtectedRoute';

// Loading component for Suspense fallback
const PageLoader = () => (
  <LoadingOverlay isLoading={true} message="Loading page..." />
);

export const router = createBrowserRouter([
  {
    Component: Layout,
    children: [
      {
        path: '/',
        element: (
          <Suspense fallback={<PageLoader />}>
            <Home />
          </Suspense>
        ),
      },
      {
        path: '/md-builder',
        element: (
          <Suspense fallback={<PageLoader />}>
            <MdBuilder />
          </Suspense>
        ),
      },
      {
        path: '/identities',
        element: (
          <Suspense fallback={<PageLoader />}>
            <Identities />
          </Suspense>
        ),
      },
      {
        path: '/identities/:id',
        element: (
          <Suspense fallback={<PageLoader />}>
            <IdentityDetail />
          </Suspense>
        ),
      },
      {
        path: '/ego',
        element: (
          <Suspense fallback={<PageLoader />}>
            <Ego />
          </Suspense>
        ),
      },
      {
        path: '/guides-supports',
        element: (
          <Suspense fallback={<PageLoader />}>
            <GuidesSupports />
          </Suspense>
        ),
      },
      {
        path: '/mirror-dungeon-pack',
        element: (
          <Suspense fallback={<PageLoader />}>
            <MirrorDungeonPack />
          </Suspense>
        ),
      },
      {
        path: '/statuses',
        element: (
          <Suspense fallback={<PageLoader />}>
            <Statuses />
          </Suspense>
        ),
      },
      {
        path: '/about-the-game',
        element: (
          <Suspense fallback={<PageLoader />}>
            <AboutTheGame />
          </Suspense>
        ),
      },
      {
        path: '/site-team',
        element: (
          <Suspense fallback={<PageLoader />}>
            <SiteTeam />
          </Suspense>
        ),
      },
      {
        path: '/site-support',
        element: (
          <Suspense fallback={<PageLoader />}>
            <SiteSupport />
          </Suspense>
        ),
      },
      {
        path: '/auth',
        Component: AuthPage,
      },
      {
        path: '/account',
        element: (
          <ProtectedRoute>
            <AccountPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '*',
        element: (
          <Suspense fallback={<PageLoader />}>
            <NotFound />
          </Suspense>
        ),
      },
    ],
  },
]);
