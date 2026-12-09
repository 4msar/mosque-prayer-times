import { Header } from '@/components/layouts';
import { CheckCircle2, Heart, Mail, ChevronRight } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useEffect, useMemo } from 'react';

const DEFAULT_PAYMENT_URL =
  'https://buy.polar.sh/polar_cl_1SeeNa4ZXfKkichP73cvNtZ2mKo9gYpITWAZ20gZult';

const BD_PAYMENT_URL = 'https://supportkori.com/msar';

function getLocaleRegion(): string | undefined {
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  if (timezone.includes('Asia/Dhaka')) {
    return 'BD';
  }

  return 'US';
}

function getPaymentConfig(region?: string) {
  const isBD = region === 'BD';
  const currency = isBD ? 'BDT' : 'USD';
  const locale = isBD ? 'bn-BD' : 'en-US';
  const amount = isBD ? 500 : 5;
  const formattedAmount = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);

  return {
    url: isBD ? BD_PAYMENT_URL : DEFAULT_PAYMENT_URL,
    label: `Contribute — ${formattedAmount}`,
    processor: isBD ? 'SupportKori' : 'International',
  };
}

export default function SupportPage() {
  const [searchParams] = useSearchParams();
  const payment = useMemo(() => getPaymentConfig(getLocaleRegion()), []);

  const status = searchParams.get('status');
  const pay = searchParams.get('pay');
  const showThankYou = status !== null && pay !== null;

  useEffect(() => {
    document.title = showThankYou ? 'Thank You - Prayer Times' : 'Support - Prayer Times';
  }, [showThankYou]);

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <Header title="Support" />

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6 sm:px-6 space-y-8">
        {showThankYou && (
          <div className="rounded-xl border border-primary/30 bg-accent p-5 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-primary" aria-hidden />
            <h2 className="mt-3 text-lg font-semibold text-accent-foreground">
              Thank you for your support!
            </h2>
            <p className="mt-2 text-sm text-accent-foreground/90 leading-relaxed">
              Your contribution helps keep Mosque Prayer Times running and improving. May Allah
              reward you for your generosity.
            </p>
          </div>
        )}

        <div className="flex flex-col items-center gap-4 pt-2 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md">
            <Heart className="h-8 w-8" aria-hidden />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-foreground">Support Mosque Prayer Times</h2>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground leading-relaxed">
              Mosque Prayer Times is free for everyone. If you find it useful, you can contribute to
              help cover server costs, API fees, and ongoing development.
            </p>
          </div>
        </div>

        <div className="border-t" />

        <section className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Why contribute?
          </h3>
          <ul className="space-y-2 text-sm text-foreground/85">
            {[
              'Keep the app free and ad-free for the community',
              'Cover Google Places and prayer times API costs',
              'Fund new features and improvements',
              'Support maintenance and bug fixes',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1.75 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <div className="border-t" />

        <section className="space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Contribute via payment
          </h3>
          <p className="text-sm text-foreground/85 leading-relaxed">
            Purchase an MPT Life premium subscription to support the project. Payments are processed
            securely through {payment.processor}.
          </p>
          <Button asChild className="w-full" size="lg">
            <a href={payment.url} target="_blank" rel="noopener noreferrer">
              {payment.label}
            </a>
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            You will be redirected to a secure checkout page.
          </p>
        </section>

        <div className="border-t" />

        <section className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Other ways to help
          </h3>
          <div className="flex flex-col gap-2">
            <a
              href="mailto:contact@mpt.life"
              className="flex min-h-12 items-center justify-between rounded-lg border bg-card px-4 py-3 text-sm font-medium transition-colors hover:bg-muted"
            >
              <span className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" aria-hidden />
                Email us with feedback
              </span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
            </a>
            <a
              href="https://github.com/4msar/mosque-prayer-times"
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-12 items-center justify-between rounded-lg border bg-card px-4 py-3 text-sm font-medium transition-colors hover:bg-muted"
            >
              Contribute on GitHub
              <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
            </a>
          </div>
        </section>

        <p className="pb-4 text-center text-xs text-muted-foreground">
          Contributions are voluntary and do not affect access to app features.
        </p>
      </main>
    </div>
  );
}
