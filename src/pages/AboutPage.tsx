import { Header } from '@/components/layouts';
import { Mosque, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEffect } from 'react';
import { RichText } from '@/components/rich-text';
import { useI18n, usePageContent } from '@/i18n';
import { useContactMailto } from '@/hooks/use-contact-mailto';
import { APP_VERSION } from '@/lib/app-info';

export default function AboutPage() {
  const { about, copyright } = usePageContent();
  const { t, fill } = useI18n();
  const mailto = useContactMailto('support');

  useEffect(() => {
    document.title = `${about.title} - ${t('app.name')}`;
  }, [about.title, t]);

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <Header title={about.title} />

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6 sm:px-6 space-y-8">
        {/* App identity */}
        <div className="flex flex-col items-center gap-4 pt-4 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md">
            <Mosque className="h-10 w-10" aria-hidden />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-foreground">{t('app.name')}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{fill(about.version, { version: APP_VERSION })}</p>
          </div>
          <p className="max-w-sm text-sm text-muted-foreground leading-relaxed">
            {about.intro}
          </p>
        </div>

        <div className="border-t" />

        {/* Features */}
        <section className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {about.featuresTitle}
          </h3>
          <ul className="space-y-2 text-sm text-foreground/85">
            {about.features.map((feature) => (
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
            {about.dataTitle}
          </h3>
          <p className="text-sm text-foreground/85 leading-relaxed">
            <RichText text={about.data} />
          </p>
        </section>

        <div className="border-t" />

        {/* Legal */}
        <section className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {about.legalTitle}
          </h3>
          <div className="flex flex-col gap-2">
            <Link
              to="/privacy"
              className="flex min-h-12 items-center justify-between rounded-lg border bg-card px-4 py-3 text-sm font-medium transition-colors hover:bg-muted"
            >
              {about.privacy}
              <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
            </Link>
            <Link
              to="/terms"
              className="flex min-h-12 items-center justify-between rounded-lg border bg-card px-4 py-3 text-sm font-medium transition-colors hover:bg-muted"
            >
              {about.terms}
              <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
            </Link>
            <Link
              to="/support"
              className="flex min-h-12 items-center justify-between rounded-lg border bg-card px-4 py-3 text-sm font-medium transition-colors hover:bg-muted"
            >
              {about.support}
              <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
            </Link>
            <a
              href={mailto}
              className="flex min-h-12 items-center justify-between rounded-lg border bg-card px-4 py-3 text-sm font-medium transition-colors hover:bg-muted"
            >
              {about.email}
              <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
            </a>
            <a
              href="https://github.com/4msar/mosque-prayer-times"
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-12 items-center justify-between rounded-lg border bg-card px-4 py-3 text-sm font-medium transition-colors hover:bg-muted"
            >
              {about.github}
              <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
            </a>
          </div>
        </section>

        <div className="border-t" />

        <p className="pb-4 text-center text-xs text-muted-foreground">
          {fill(copyright, { year: new Date().getFullYear() })}
        </p>
      </main>
    </div>
  );
}
