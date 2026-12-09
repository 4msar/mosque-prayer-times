import { Header } from '@/components/layouts';
import { Button } from '@/components/ui/button';
import { useSettingsStore } from '@/store/settings-store';
import { Bookmark, BookmarkX, ChevronRight, MapPin, Mosque } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function BookmarksPage() {
  const { bookmarks, removeBookmark } = useSettingsStore();

  return (
    <div className="flex h-dvh min-h-dvh flex-col">
      <Header />

      <main className="flex-1 overflow-y-auto bg-background">
        <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6">
          <div className="mb-5 flex items-center gap-2">
            <Bookmark className="h-5 w-5 text-primary" aria-hidden />
            <h2 className="text-xl font-semibold">Bookmarked mosques</h2>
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
              <h3 className="mb-1 text-base font-medium">No bookmarks yet</h3>
              <p className="mb-5 max-w-xs text-sm text-muted-foreground">
                Bookmark mosques from their detail page so you can find them quickly later.
              </p>
              <Button asChild>
                <Link to="/">
                  Find nearby mosques
                  <ChevronRight aria-hidden />
                </Link>
              </Button>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {bookmarks.map((mosque) => (
                <li
                  key={mosque.placeId}
                  className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3 shadow-sm transition-shadow hover:shadow-md"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
                    <Mosque className="h-5 w-5" aria-hidden />
                  </span>

                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/mosque/${mosque.placeId}`}
                      state={{ name: mosque.name, address: mosque.address }}
                      className="block truncate rounded-sm text-sm font-semibold hover:text-primary"
                    >
                      {mosque.name}
                    </Link>
                    {mosque.address && (
                      <p className="mt-0.5 flex items-start gap-1 text-xs text-muted-foreground">
                        <MapPin className="mt-0.5 h-3 w-3 shrink-0" aria-hidden />
                        <span className="truncate">{mosque.address}</span>
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      asChild
                      size="sm"
                      variant="ghost"
                      className="text-primary hover:text-primary"
                    >
                      <Link
                        to={`/?placeId=${mosque.placeId}`}
                        aria-label={`Show ${mosque.name} on map`}
                      >
                        <MapPin aria-hidden />
                        Map
                      </Link>
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => removeBookmark(mosque.placeId)}
                      aria-label={`Remove ${mosque.name} from bookmarks`}
                      className="rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    >
                      <BookmarkX aria-hidden />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}
