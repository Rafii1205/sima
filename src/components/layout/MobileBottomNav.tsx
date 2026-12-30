import { NavLink } from 'react-router-dom';
import { NAV_ITEMS } from '../../data/navigation';
import { cn } from '../../utils/cn';
import { Icon } from '../ui/Icon';

export function MobileBottomNav() {
  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-light-outline-variant bg-light-surface-container-lowest pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <div className="grid h-16 grid-cols-5">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'relative flex h-full min-w-0 flex-col items-center justify-center gap-1 px-1 transition duration-fast ease-out focus-visible:bg-light-surface-container-low focus-visible:outline-none',
                isActive
                  ? 'text-light-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface',
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 h-0.5 w-8 rounded-full bg-light-primary"
                  />
                )}
                <span
                  className={cn(
                    'flex h-7 w-11 items-center justify-center rounded-full transition duration-fast ease-out',
                    isActive && 'bg-light-surface-variant',
                  )}
                >
                  <Icon name={item.icon} filled={isActive} size={21} />
                </span>
                <span
                  className={cn(
                    'max-w-full truncate text-[11px] leading-none',
                    isActive ? 'font-semibold' : 'font-medium',
                  )}
                >
                  {item.mobileLabel}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
