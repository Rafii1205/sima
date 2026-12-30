import { Link } from 'react-router-dom';
import { buttonStyles } from '../ui/Button';
import { Icon } from '../ui/Icon';

export function MobileTopBar() {
  return (
    <header className="sticky top-0 z-40 border-b border-light-outline-variant bg-light-surface-container-lowest lg:hidden">
      <div className="flex h-14 items-center justify-between gap-3 px-4">
        <Link
          to="/"
          className="flex min-w-0 items-center gap-2.5 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-light-primary text-light-surface-container-lowest">
            <Icon name="eco" filled size={19} />
          </span>
          <span className="flex min-w-0 flex-col leading-none">
            <span className="truncate font-display text-body-sm font-bold tracking-tight text-light-on-surface">
              PPKO Manggihan
            </span>
            <span className="mt-1 text-caption font-medium text-light-on-surface-variant">
              Bambu Ledger
            </span>
          </span>
        </Link>

        <Link
          to="/kas"
          aria-label="Catat transaksi baru"
          className={buttonStyles({ variant: 'primary', size: 'sm', className: 'h-9 shrink-0 px-3' })}
        >
          <Icon name="add" size={18} />
          Catat
        </Link>
      </div>
    </header>
  );
}
