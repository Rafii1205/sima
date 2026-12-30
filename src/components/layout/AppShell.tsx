import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { DesktopNavbar } from './DesktopNavbar';
import { MobileBottomNav } from './MobileBottomNav';
import { MobileTopBar } from './MobileTopBar';

export function AppShell() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0 });
  }, [pathname]);

  return (
    <div className="min-h-screen bg-light-surface">
      <DesktopNavbar />
      <MobileTopBar />
      <main className="mx-auto w-full max-w-7xl px-4 pb-24 pt-5 sm:px-gutter-lg sm:pt-gutter-lg lg:pb-gutter-xl lg:pt-gutter-xl">
        <Outlet />
      </main>
      <MobileBottomNav />
    </div>
  );
}
