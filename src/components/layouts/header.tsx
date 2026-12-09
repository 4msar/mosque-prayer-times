import { SettingsDialog } from '@/components/settings-dialog';
import { useT } from '@/i18n';
import { useSettingsStore } from '@/store/settings-store';
import { ArrowLeft, Bookmark, List } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { HelpDialog } from '../help-dialog';
import { Button } from '../ui/button';
import { cn } from '@/lib/utils';

interface HeaderProps {
  mosqueDetailsPage?: boolean;
  title?: string;
}

export const Header = ({ mosqueDetailsPage, title }: HeaderProps) => {
  const { bookmarks } = useSettingsStore();
  const location = useLocation();
  const isBookmarksPage = location.pathname === '/bookmarks';
  const navigate = useNavigate();
  const showBack = mosqueDetailsPage || !!title;
  const t = useT();

  const backHeader = (
    <>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => navigate(-1)}
        className="-ml-2 shrink-0 rounded-full"
        aria-label={t('common.back')}
      >
        <ArrowLeft className="h-5 w-5" />
      </Button>
      <h1 className="min-w-0 truncate text-base font-semibold">
        {title ?? location?.state?.name ?? t('header.mosqueDetails')}
      </h1>
    </>
  );

  const homeHeader = (
    <Link to="/" className="-ml-1 flex min-w-0 items-center gap-2.5 rounded-lg p-1">
      <img src="/icons/icon-512x512.png" alt="" className="h-9 w-9 shrink-0 rounded-full" />
      <div className="min-w-0">
        <h1 className="text-base font-semibold leading-tight">
          <span className="hidden md:inline">{t('app.name')}</span>
          <span className="md:hidden">
            <span className="sr-only">{t('app.name')} — </span>{t('app.shortName')}
          </span>
        </h1>
        <p className="truncate text-xs text-muted-foreground">
          <span className="hidden md:inline">{t('app.tagline')}</span>
          <span className="md:hidden">{t('app.taglineShort')}</span>
        </p>
      </div>
    </Link>
  );

  return (
    <header className="sticky top-0 z-40 flex items-center gap-2 border-b bg-card/95 px-4 py-2 backdrop-blur supports-backdrop-filter:bg-card/80">
      {showBack ? backHeader : homeHeader}

      <nav aria-label={t('header.mainNav')} className="ml-auto flex shrink-0 items-center gap-0.5">
        <Link
          to="/mosques"
          aria-label={t('header.directory')}
          aria-current={location.pathname.startsWith('/mosques') ? 'page' : undefined}
          className={cn(
            'inline-flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
            location.pathname.startsWith('/mosques') && 'text-primary'
          )}
        >
          <List className="h-5 w-5" aria-hidden />
        </Link>
        <Link
          to="/bookmarks"
          aria-label={`${t('header.bookmarks')}${bookmarks.length ? ` (${bookmarks.length})` : ''}`}
          aria-current={isBookmarksPage ? 'page' : undefined}
          className={cn(
            'relative inline-flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
            isBookmarksPage && 'text-primary'
          )}
        >
          <Bookmark className={cn('h-5 w-5', isBookmarksPage && 'fill-current')} aria-hidden />
          {bookmarks.length > 0 && (
            <span
              aria-hidden
              className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground"
            >
              {bookmarks.length > 9 ? '9+' : bookmarks.length}
            </span>
          )}
        </Link>
        {location.pathname === '/' && <HelpDialog />}
        <SettingsDialog />
      </nav>
    </header>
  );
};
