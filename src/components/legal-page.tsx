import { Header } from '@/components/layouts';
import { RichText } from '@/components/rich-text';
import { useI18n, usePageContent } from '@/i18n';
import type { LegalPage as LegalPageContent } from '@/i18n/pages';
import { useEffect } from 'react';

const LAST_UPDATED = '2026-04-29';

export function LegalPage({ page }: { page: (c: ReturnType<typeof usePageContent>) => LegalPageContent }) {
  const content = usePageContent();
  const { t, fill, date } = useI18n();
  const { title, updated, sections } = page(content);

  useEffect(() => {
    document.title = `${title} - ${t('app.name')}`;
  }, [title, t]);

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <Header title={title} />

      <main className="mx-auto w-full max-w-2xl flex-1 space-y-6 px-4 py-6 sm:px-6">
        <p className="text-xs text-muted-foreground">
          {fill(updated, { date: date(LAST_UPDATED).format('D MMMM YYYY') })}
        </p>

        {sections.map((section, i) => (
          <div key={section.title} className="space-y-6">
            {i > 0 && <div className="border-t" />}
            <section className="space-y-2">
              <h2 className="text-base font-semibold text-foreground">{section.title}</h2>
              <div className="space-y-2 text-sm leading-relaxed text-foreground/85">
                {section.paragraphs?.map((p) => (
                  <p key={p}>
                    <RichText text={p} />
                  </p>
                ))}
                {section.list && (
                  <ul className="list-inside list-disc space-y-1 pl-1">
                    {section.list.map((item) => (
                      <li key={item}>
                        <RichText text={item} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </div>
        ))}

        <p className="pb-4 text-center text-xs text-muted-foreground">
          {fill(content.copyright, { year: new Date().getFullYear() })}
        </p>
      </main>
    </div>
  );
}
