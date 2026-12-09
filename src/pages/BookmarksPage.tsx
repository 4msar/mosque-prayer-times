import { Header } from '@/components/layouts';
import { BookmarkCard } from '@/components/bookmark-card';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import { useSettingsStore } from '@/store/settings-store';
import { Bookmark, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function BookmarksPage() {
  const bookmarks = useSettingsStore((s) => s.bookmarks);
  const myMosqueId = useSettingsStore((s) => s.myMosqueId);
  const { t } = useI18n();
  const sortedBookmarks = [...bookmarks].sort(
    (a, b) => Number(b.placeId === myMosqueId) - Number(a.placeId === myMosqueId)
  );

  return (
    <div className="flex h-dvh min-h-dvh flex-col">
      <Header />

      <main className="flex-1 overflow-y-auto bg-background">
        <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6">
          <div className="mb-5 flex items-center gap-2">
            <Bookmark className="h-5 w-5 text-primary" aria-hidden />
            <h2 className="text-xl font-semibold">{t('bookmarks.title')}</h2>
            {bookmarks.length > 0 && (
              <span className="ml-1 rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">
                {bookmarks.length}
              </span>
            )}
          </div>

          {bookmarks.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                <Bookmark className="h-7 w-7 text-muted-foreground" aria-hidden />
              </div>
              <h3 className="mb-1 text-base font-medium">{t('bookmarks.emptyTitle')}</h3>
              <p className="mb-5 max-w-xs text-sm text-muted-foreground">
                {t('bookmarks.emptyBody')}
              </p>
              <Button asChild>
                <Link to="/">
                  {t('bookmarks.findNearby')}
                  <ChevronRight aria-hidden />
                </Link>
              </Button>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {sortedBookmarks.map((mosque) => (
                <BookmarkCard key={mosque.placeId} mosque={mosque} />
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}
