import { Header } from '@/components/layouts';
import { BookmarkCard } from '@/components/bookmark-card';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import { useSettingsStore } from '@/store/settings-store';
import { Bookmark, MoveRight } from 'lucide-react';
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

      <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900">
        <div className="mx-auto max-w-2xl px-4 py-6">
          <div className="mb-5 flex items-center gap-2">
            <Bookmark className="h-5 w-5 text-green-600" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
              {t('bookmarks.title')}
            </h2>
            {bookmarks.length > 0 && (
              <span className="ml-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900/40 dark:text-green-400">
                {bookmarks.length}
              </span>
            )}
          </div>

          {bookmarks.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center dark:border-gray-700 dark:bg-gray-800">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700">
                <Bookmark className="h-7 w-7 text-gray-400" />
              </div>
              <h3 className="mb-1 text-base font-medium text-gray-700 dark:text-gray-300">
                {t('bookmarks.emptyTitle')}
              </h3>
              <p className="mb-5 max-w-xs text-sm text-gray-500 dark:text-gray-400">
                {t('bookmarks.emptyBody')}
              </p>
              <Button asChild size="sm" variant="default">
                <Link to="/">
                  {t('bookmarks.findNearby')}
                  <MoveRight className="ml-1.5 h-4 w-4" />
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
