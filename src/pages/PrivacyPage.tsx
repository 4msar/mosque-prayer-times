import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

const LAST_UPDATED = 'April 29, 2026';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
      <div className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed space-y-2">
        {children}
      </div>
    </section>
  );
}

export default function PrivacyPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = `${t('pages.privacy.title')} - Prayer Times`;
  }, [t]);

  return (
    <div className="flex min-h-dvh flex-col bg-slate-50 dark:bg-gray-950">
      <header className="flex items-center sticky top-0 z-10 gap-3 border-b border-gray-200 bg-white px-4 py-3 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="shrink-0">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="truncate text-base font-semibold text-gray-900 dark:text-gray-100">
          {t('pages.privacy.title')}
        </h1>
      </header>

      <div className="flex-1 overflow-y-auto mx-auto w-full max-w-2xl p-6 space-y-6">
        <p className="text-xs text-muted-foreground">
          {t('pages.privacy.lastUpdated')} {LAST_UPDATED}
        </p>

        <Section title={t('pages.privacy.overview')}>
          <p>{t('pages.privacy.overviewText')}</p>
        </Section>

        <div className="border-t" />

        <Section title={t('pages.privacy.infoWeCollect')}>
          <p>
            <strong>{t('pages.privacy.locationData').split('.')[0]}.</strong>{' '}
            {t('pages.privacy.locationData').split('.').slice(1).join('.')}
          </p>
          <p>
            <strong>{t('pages.privacy.bookmarksPrefs').split('.')[0]}.</strong>{' '}
            {t('pages.privacy.bookmarksPrefs').split('.').slice(1).join('.')}
          </p>
          <p>
            <strong>{t('pages.privacy.noAccount').split('.')[0]}.</strong>{' '}
            {t('pages.privacy.noAccount').split('.').slice(1).join('.')}
          </p>
        </Section>

        <div className="border-t" />

        <Section title={t('pages.privacy.thirdParty')}>
          <p>{t('pages.privacy.thirdPartyText')}</p>
          <ul className="list-disc list-inside space-y-1 pl-1">
            <li>
              <strong>Google Maps Platform</strong> — {t('pages.privacy.googleMaps')}{' '}
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-green-700 underline dark:text-green-400"
              >
                Google&rsquo;s Privacy Policy
              </a>
              .
            </li>
            <li>
              <strong>Aladhan API</strong> — {t('pages.privacy.aladhan')}
            </li>
            <li>
              <strong>Firebase / Firestore</strong> — {t('pages.privacy.firebase')}
            </li>
          </ul>
        </Section>

        <div className="border-t" />

        <Section title={t('pages.privacy.cookies')}>
          <p>{t('pages.privacy.cookiesText')}</p>
        </Section>

        <div className="border-t" />

        <Section title={t('pages.privacy.children')}>
          <p>{t('pages.privacy.childrenText')}</p>
        </Section>

        <div className="border-t" />

        <Section title={t('pages.privacy.changes')}>
          <p>{t('pages.privacy.changesText')}</p>
        </Section>

        <div className="border-t" />

        <Section title={t('pages.privacy.contact')}>
          <p>{t('pages.privacy.contactText')}</p>
        </Section>

        <p className="pb-4 text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} {t('pages.about.copyright')}
        </p>
      </div>
    </div>
  );
}
