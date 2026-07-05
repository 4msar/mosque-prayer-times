import { ArrowLeft, CheckCircle2, Heart, Mail } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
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
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const payment = useMemo(() => getPaymentConfig(getLocaleRegion()), []);

  const status = searchParams.get('status');
  const pay = searchParams.get('pay');
  const showThankYou = status !== null && pay !== null;

  useEffect(() => {
    document.title = showThankYou
      ? 'Thank You - Prayer Times'
      : 'Support - Prayer Times';
  }, [showThankYou]);

  return (
    <div className="flex min-h-dvh flex-col bg-slate-50 dark:bg-gray-950">
      <header className="flex items-center sticky top-0 z-10 gap-3 border-b border-gray-200 bg-white px-4 py-3 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="shrink-0">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="truncate text-base font-semibold text-gray-900 dark:text-gray-100">
          Support
        </h1>
      </header>

      <div className="flex-1 overflow-y-auto mx-auto w-full max-w-2xl p-6 space-y-8">
        {showThankYou && (
          <div className="rounded-xl border border-green-200 bg-green-50 p-5 text-center dark:border-green-900 dark:bg-green-950/50">
            <CheckCircle2 className="mx-auto h-10 w-10 text-green-600 dark:text-green-400" />
            <h2 className="mt-3 text-lg font-semibold text-green-900 dark:text-green-100">
              Thank you for your support!
            </h2>
            <p className="mt-2 text-sm text-green-800 dark:text-green-200 leading-relaxed">
              Your contribution helps keep Mosque Prayer Times running and improving.
              May Allah reward you for your generosity.
            </p>
          </div>
        )}

        <div className="flex flex-col items-center gap-4 pt-2 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-green-600 shadow-md">
            <Heart className="h-8 w-8 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              Support Mosque Prayer Times
            </h2>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground leading-relaxed">
              Mosque Prayer Times is free for everyone. If you find it useful, you can
              contribute to help cover server costs, API fees, and ongoing development.
            </p>
          </div>
        </div>

        <div className="border-t" />

        <section className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Why contribute?
          </h3>
          <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
            {[
              'Keep the app free and ad-free for the community',
              'Cover Google Places and prayer times API costs',
              'Fund new features and improvements',
              'Support maintenance and bug fixes',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1.75 h-1.5 w-1.5 shrink-0 rounded-full bg-green-600" />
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
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            Purchase an MPT Life premium subscription to support the project. Payments are
            processed securely through {payment.processor}.
          </p>
          <Button asChild className="w-full bg-green-600 hover:bg-green-700">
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
              className="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-800 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800 transition-colors"
            >
              <span className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                Email us with feedback
              </span>
              <ArrowLeft className="h-4 w-4 rotate-180 text-muted-foreground" />
            </a>
            <a
              href="https://github.com/4msar/mosque-prayer-times"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-800 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800 transition-colors"
            >
              Contribute on GitHub
              <ArrowLeft className="h-4 w-4 rotate-180 text-muted-foreground" />
            </a>
          </div>
        </section>

        <p className="pb-4 text-center text-xs text-muted-foreground">
          Contributions are voluntary and do not affect access to app features.
        </p>
      </div>
    </div>
  );
}
