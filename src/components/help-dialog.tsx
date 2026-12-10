import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useI18n, usePageContent } from '@/i18n';
import {
  Bookmark,
  ChevronRight,
  HelpCircle,
  MapPin,
  Navigation,
  Search,
  Settings2,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const STEP_ICONS = [Navigation, Search, MapPin, Bookmark, Settings2];

export const HelpDialog = () => {
  const { help } = usePageContent();
  const { formatNumber, t } = useI18n();
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full text-muted-foreground hover:text-foreground"
          aria-label={help.trigger}
        >
          <HelpCircle className="h-5 w-5" aria-hidden />
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto no-scrollbar">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <HelpCircle className="h-4 w-4" />
            {help.title}
          </DialogTitle>
        </DialogHeader>

        <ol className="mt-2 flex flex-col gap-5">
          {help.steps.map((step, index) => {
            const Icon = STEP_ICONS[index] ?? HelpCircle;
            return (
              <li key={index} className="flex gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-foreground">
                    {formatNumber(index + 1)}. {step.title}
                  </h3>
                  <p className="mt-0.5 text-sm text-muted-foreground leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>

        {/* FAQ Section */}
        <div className="mt-4">
          <Accordion type="single" collapsible className="mt-2 w-full border rounded-md p-2">
            <AccordionItem value="faq">
              <AccordionTrigger className="text-sm font-medium text-foreground p-0">
                {help.faqTitle}
              </AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground leading-relaxed mt-4 flex flex-col gap-1">
                <dl className="divide-y">
                  {help.faq.map((faqItem) => (
                    <div key={faqItem.question} className="flex flex-col py-2">
                      <dt className="font-semibold text-foreground">{faqItem.question}</dt>
                      <dd className="text-muted-foreground">
                        {faqItem.answer}
                        {faqItem.link && (
                          <DialogClose asChild>
                            <Link
                              to={faqItem.link.to}
                              className="mt-1 flex w-fit items-center gap-0.5 font-medium text-primary hover:underline"
                            >
                              {faqItem.link.label}
                              <ChevronRight className="h-3.5 w-3.5" aria-hidden />
                            </Link>
                          </DialogClose>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        <p className="mt-4 text-center text-xs text-muted-foreground">{help.disclaimer}</p>

        <nav
          aria-label={t('settings.links')}
          className="flex items-center justify-center gap-1 text-xs text-muted-foreground"
        >
          {(
            [
              ['/about', t('settings.about')],
              ['/privacy', t('settings.privacy')],
              ['/terms', t('settings.terms')],
            ] as const
          ).map(([to, label], i) => (
            <span key={to} className="flex items-center gap-1">
              {i > 0 && <span aria-hidden="true">&middot;</span>}
              <DialogClose asChild>
                <Link
                  to={to}
                  className="inline-flex min-h-11 items-center rounded px-2 transition-colors hover:text-foreground"
                >
                  {label}
                </Link>
              </DialogClose>
            </span>
          ))}
        </nav>
      </DialogContent>
    </Dialog>
  );
};
