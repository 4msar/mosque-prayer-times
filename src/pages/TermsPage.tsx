import { ArrowLeft } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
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

export default function TermsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = `${t('pages.terms.title')} - Prayer Times`;
  }, [t]);

  return (
    <div className="flex min-h-dvh flex-col bg-slate-50 dark:bg-gray-950">
      <header className="flex items-center sticky top-0 z-10 gap-3 border-b border-gray-200 bg-white px-4 py-3 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="shrink-0">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="truncate text-base font-semibold text-gray-900 dark:text-gray-100">
          {t('pages.terms.title')}
        </h1>
      </header>

      <div className="flex-1 overflow-y-auto mx-auto w-full max-w-2xl p-6 space-y-6">
        <p className="text-xs text-muted-foreground">{t('pages.terms.lastUpdated')} {LAST_UPDATED}</p>

        <Section title={t('pages.terms.acceptance')}>
          <p>{t('pages.terms.acceptanceText')}</p>
        </Section>

        <div className="border-t" />

        <Section title={t('pages.terms.use')}>
          <p>{t('pages.terms.useText')}</p>
          <p>{t('pages.terms.youAgreeNot')}</p>
          <ul className="list-disc list-inside space-y-1 pl-1">
            <li>{t('pages.terms.reverseEngineer')}</li>
            <li>{t('pages.terms.damageApp')}</li>
            <li>{t('pages.terms.unauthorized')}</li>
            <li>{t('pages.terms.scrape')}</li>
          </ul>
        </Section>

        <div className="border-t" />

        <Section title={t('pages.terms.accuracy')}>
          <p>{t('pages.terms.accuracyText1')}</p>
          <p>{t('pages.terms.accuracyText2')}</p>
        </Section>

        <div className="border-t" />

        <Section title={t('pages.terms.ip')}>
          <p>{t('pages.terms.ipText')}</p>
        </Section>

        <div className="border-t" />

        <Section title={t('pages.terms.disclaimer')}>
          <p>{t('pages.terms.disclaimerText')}</p>
        </Section>

        <div className="border-t" />

        <Section title={t('pages.terms.liability')}>
          <p>{t('pages.terms.liabilityText')}</p>
        </Section>

        <div className="border-t" />

        <Section title={t('pages.terms.thirdPartyLinks')}>
          <p>{t('pages.terms.thirdPartyLinksText')}</p>
        </Section>

        <div className="border-t" />

        <Section title={t('pages.terms.changesTerms')}>
          <p>{t('pages.terms.changesTermsText')}</p>
        </Section>

        <div className="border-t" />

        <Section title={t('pages.terms.privacy')}>
          <p>
            {t('pages.terms.privacyText')}{' '}
            <Link to="/privacy" className="text-green-700 underline dark:text-green-400">
              {t('pages.about.privacyPolicy')}
            </Link>
            .
          </p>
        </Section>

        <p className="pb-4 text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} {t('pages.about.copyright')}
        </p>
      </div>
    </div>
  );
}
