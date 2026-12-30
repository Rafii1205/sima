import { Link, NavLink } from 'react-router-dom';
import { NAV_ITEMS } from '../../data/navigation';
import { cn } from '../../utils/cn';
import { buttonStyles } from '../ui/Button';
import { Icon } from '../ui/Icon';

export function DesktopNavbar() {
  return (
    <header className="sticky top-0 z-40 hidden h-16 border-b border-light-outline-variant bg-light-surface-container-lowest lg:block">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-gutter-lg">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-light-primary text-light-surface-container-lowest">
            <Icon name="eco" filled size={22} />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-body-sm font-bold tracking-tight text-light-on-surface xl:text-body">
              Sima
            </span>
            <span className="mt-1 text-caption font-medium text-light-on-surface-variant">
              Bambu Ledger UMKM
            </span>
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'inline-flex h-9 items-center whitespace-nowrap rounded-control px-2 text-label font-semibold transition duration-fast ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary xl:px-3',
                  isActive
                    ? 'bg-light-surface-variant text-light-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <Link to="/kas" className={buttonStyles({ variant: 'primary', size: 'sm', className: 'shrink-0' })}>
          <Icon name="add" size={18} />
          Catat Transaksi
        </Link>
      </div>
    </header>
  );
}
