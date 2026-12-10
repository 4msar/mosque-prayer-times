import { useI18n, usePageContent } from '@/i18n';
import { APP_VERSION, buildMailto } from '@/lib/app-info';

export function useContactMailto(kind: 'support' | 'feedback'): string {
  const { contactEmail } = usePageContent();
  const { fill } = useI18n();
  const subject = kind === 'support' ? contactEmail.supportSubject : contactEmail.feedbackSubject;
  const body = fill(contactEmail.body, {
    version: APP_VERSION,
    page: window.location.href,
    device: navigator.userAgent,
  });
  return buildMailto(subject, body);
}
