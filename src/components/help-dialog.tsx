import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Bookmark, HelpCircle, MapPin, Navigation, Search, Settings2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const HelpDialog = () => {
  const { t } = useTranslation();

  const steps = [
    {
      icon: <Navigation className="h-5 w-5 text-green-600" />,
      title: t('help.steps.step1.title'),
      description: t('help.steps.step1.description'),
    },
    {
      icon: <Search className="h-5 w-5 text-blue-600" />,
      title: t('help.steps.step2.title'),
      description: t('help.steps.step2.description'),
    },
    {
      icon: <MapPin className="h-5 w-5 text-red-500" />,
      title: t('help.steps.step3.title'),
      description: t('help.steps.step3.description'),
    },
    {
      icon: <Bookmark className="h-5 w-5 text-yellow-500" />,
      title: t('help.steps.step4.title'),
      description: t('help.steps.step4.description'),
    },
    {
      icon: <Settings2 className="h-5 w-5 text-gray-500" />,
      title: t('help.steps.step5.title'),
      description: t('help.steps.step5.description'),
    },
  ];

  const faq = [
    {
      question: t('help.faqs.q1'),
      answer: t('help.faqs.a1'),
    },
    {
      question: t('help.faqs.q2'),
      answer: t('help.faqs.a2'),
    },
    {
      question: t('help.faqs.q3'),
      answer: t('help.faqs.a3'),
    },
    {
      question: t('help.faqs.q4'),
      answer: t('help.faqs.a4'),
    },
    {
      question: t('help.faqs.q5'),
      answer: t('help.faqs.a5'),
    },
    {
      question: t('help.faqs.q6'),
      answer: t('help.faqs.a6'),
    },
    {
      question: t('help.faqs.q7'),
      answer: t('help.faqs.a7'),
    },
    {
      question: t('help.faqs.q8'),
      answer: t('help.faqs.a8'),
    },
  ];

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
          aria-label="Help"
        >
          <HelpCircle className="h-5 w-5" />
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto no-scrollbar">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <HelpCircle className="h-4 w-4" />
            {t('help.title')}
          </DialogTitle>
        </DialogHeader>

        <ol className="mt-2 flex flex-col gap-5">
          {steps.map((step, index) => (
            <li key={index} className="flex gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
                {step.icon}
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-gray-100 text-sm">
                  {index + 1}. {step.title}
                </p>
                <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>

        {/* FAQ Section */}
        <div className="mt-4">
          <Accordion
            type="single"
            collapsible
            className="mt-2 w-full border border-gray-200 dark:border-gray-700 rounded-md p-2"
          >
            <AccordionItem value="faq">
              <AccordionTrigger className="text-sm font-medium text-gray-900 dark:text-gray-100 p-0">
                {t('help.faqs.title')}
              </AccordionTrigger>
              <AccordionContent className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed mt-4 flex flex-col gap-1">
                {faq.map((faqItem) => (
                  <>
                    <div key={faqItem.question} className="flex flex-col py-1">
                      <p className="font-semibold text-gray-800 dark:text-gray-200">
                        {faqItem.question}
                      </p>
                      <p className="italic text-gray-500 dark:text-gray-400">{faqItem.answer}</p>
                    </div>
                    <hr className="m-0" />
                  </>
                ))}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        <p className="mt-4 text-center text-xs text-gray-400 dark:text-gray-600">
          Prayer times are provided for informational purposes only.
        </p>
      </DialogContent>
    </Dialog>
  );
};
