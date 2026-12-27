import { useCallback, useEffect, useState } from 'react';
import { AkdtuProvider } from './context/AkdtuContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppShell } from './components/AppShell';
import { DirectoryPage } from './pages/DirectoryPage';
import { MemberPortalPage } from './pages/MemberPortalPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { AppRoute } from './types/akdtu';

function normalizeRoute(pathname: string): AppRoute {
  const cleaned = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  if (cleaned === '/member' || cleaned.endsWith('/member')) return '/member';
  if (cleaned === '/admin' || cleaned.endsWith('/admin')) return '/admin';
  if (cleaned === '/privacy' || cleaned.endsWith('/privacy')) return '/privacy';
  return '/';
}

const ROUTE_SEO: Record<
  AppRoute,
  { title: string; description: string; robots: string }
> = {
  '/': {
    title: 'AKDTU – All Kerala Dish Trackers Trade Union',
    description:
      'Find verified DTH, AirFiber, CCTV, electronics, and electrical technicians across all 14 districts of Kerala with AKDTU. Call or book directly.',
    robots: 'index, follow',
  },
  '/member': {
    title: 'Member Portal & Digital ID – AKDTU',
    description:
      'Access your AKDTU Digital Union ID card, update live availability, edit your technician profile, and read official trade union notices.',
    robots: 'index, follow',
  },
  '/admin': {
    title: 'Admin Dashboard – AKDTU',
    description: 'Authorized administration console for AKDTU.',
    robots: 'noindex, nofollow',
  },
  '/privacy': {
    title: 'Privacy Policy – AKDTU (akdtu.in)',
    description:
      'Privacy policy for All Kerala Dish Trackers Trade Union covering directory data, Firebase security, direct Call/WhatsApp handling, and deletion rights.',
    robots: 'index, follow',
  },
};

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    normalizeRoute(window.location.pathname)
  );

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizeRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const meta = ROUTE_SEO[route];
    document.title = meta.title;

    const currentUrl = `${window.location.origin}${route}`;
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = currentUrl;

    const ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (ogUrl) ogUrl.content = currentUrl;

    const ogTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]');
    if (ogTitle) ogTitle.content = meta.title;

    const desc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (desc) desc.content = meta.description;

    const ogDesc = document.querySelector<HTMLMetaElement>('meta[property="og:description"]');
    if (ogDesc) ogDesc.content = meta.description;

    const robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (robots) robots.content = meta.robots;
  }, [route]);

  const navigate = useCallback((nextRoute: AppRoute) => {
    if (window.location.pathname !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <ErrorBoundary>
      <AkdtuProvider>
        <AppShell route={route} onNavigate={navigate}>
          {route === '/' && <DirectoryPage onNavigate={navigate} />}
          {route === '/member' && <MemberPortalPage />}
          {route === '/admin' && <AdminDashboardPage />}
          {route === '/privacy' && <PrivacyPolicyPage />}
        </AppShell>
      </AkdtuProvider>
    </ErrorBoundary>
  );
}
