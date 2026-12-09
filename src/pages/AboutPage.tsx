import { Header } from '@/components/layouts';
import { Mosque, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEffect } from 'react';

const APP_VERSION = '1.0.0';

export default function AboutPage() {
  useEffect(() => {
    document.title = 'About - Prayer Times';
  }, []);

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <Header title="About" />

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6 sm:px-6 space-y-8">
        {/* App identity */}
        <div className="flex flex-col items-center gap-4 pt-4 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md">
            <Mosque className="h-10 w-10" aria-hidden />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-foreground">Mosque Prayer Times</h2>
            <p className="mt-1 text-sm text-muted-foreground">Version {APP_VERSION}</p>
          </div>
          <p className="max-w-sm text-sm text-muted-foreground leading-relaxed">
            Find nearby mosques and get accurate prayer times based on your location. Built for
            Muslims who want a fast, simple, and reliable way to stay on schedule with their daily
            prayers.
          </p>
        </div>

        <div className="border-t" />

        {/* Features */}
        <section className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Features
          </h3>
          <ul className="space-y-2 text-sm text-foreground/85">
            {[
              'Find mosques near your current location',
              'View accurate prayer times for each mosque',
              'Bookmark your favourite mosques',
              'Sort by distance or popularity',
              'Adjustable search radius',
              'Light, dark and system themes',
              'Works as an installable PWA',
            ].map((feature) => (
              <li key={feature} className="flex items-start gap-2">
                <span className="mt-1.75 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                {feature}
              </li>
            ))}
          </ul>
        </section>

        <div className="border-t" />

        {/* Data sources */}
        <section className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Data Sources
          </h3>
          <p className="text-sm text-foreground/85 leading-relaxed">
            Mosque locations and details are powered by the{' '}
            <span className="font-medium text-primary">Google Places API</span>. Prayer times are
            calculated using established Islamic astronomical methods via the{' '}
            <span className="font-medium text-primary">Aladhan Prayer Times API</span>.
          </p>
        </section>

        <div className="border-t" />

        {/* Legal */}
        <section className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Legal &amp; Support
          </h3>
          <div className="flex flex-col gap-2">
            <Link
              to="/privacy"
              className="flex min-h-12 items-center justify-between rounded-lg border bg-card px-4 py-3 text-sm font-medium transition-colors hover:bg-muted"
            >
              Privacy Policy
              <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
            </Link>
            <Link
              to="/terms"
              className="flex min-h-12 items-center justify-between rounded-lg border bg-card px-4 py-3 text-sm font-medium transition-colors hover:bg-muted"
            >
              Terms of Service
              <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
            </Link>
            <Link
              to="/support"
              className="flex min-h-12 items-center justify-between rounded-lg border bg-card px-4 py-3 text-sm font-medium transition-colors hover:bg-muted"
            >
              Support &amp; Contribute
              <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
            </Link>
            <Link
              to="mailto:contact@mpt.life"
              className="flex min-h-12 items-center justify-between rounded-lg border bg-card px-4 py-3 text-sm font-medium transition-colors hover:bg-muted"
            >
              Email Support
              <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
            </Link>
            <a
              href="https://github.com/4msar/mosque-prayer-times"
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-12 items-center justify-between rounded-lg border bg-card px-4 py-3 text-sm font-medium transition-colors hover:bg-muted"
            >
              GitHub Repository
              <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
            </a>
          </div>
        </section>

        <div className="border-t" />

        <p className="pb-4 text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} Mosque Prayer Times. All rights reserved.
        </p>
      </main>
    </div>
  );
}
