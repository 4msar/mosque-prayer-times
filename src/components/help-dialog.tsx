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

const steps = [
  {
    icon: <Navigation className="h-5 w-5 text-primary" />,
    title: 'Allow Location Access',
    description:
      'Grant location permission when prompted so the app can find mosques near you. You can also pin a custom location from the Settings.',
  },
  {
    icon: <Search className="h-5 w-5 text-primary" />,
    title: 'Browse Nearby Mosques',
    description:
      'The map and list show mosques within your selected search radius. Tap any mosque to see its details and prayer times.',
  },
  {
    icon: <MapPin className="h-5 w-5 text-primary" />,
    title: 'View Prayer Times',
    description:
      "Open a mosque card to see today's Fajr, Dhuhr, Asr, Maghrib, and Isha times. Times are calculated using your chosen method in Settings.",
  },
  {
    icon: <Bookmark className="h-5 w-5 text-primary" />,
    title: 'Bookmark Mosques',
    description:
      'Tap the bookmark icon on any mosque to save it. Access your saved mosques at any time from the Bookmarks tab in Settings.',
  },
  {
    icon: <Settings2 className="h-5 w-5 text-primary" />,
    title: 'Customise Settings',
    description:
      'Open Settings to change the search radius, prayer calculation method, Asr school, sort order, and theme.',
  },
];

const faq = [
  {
    question: 'What is this app?',
    answer:
      'This app is a simple prayer time tracker for mosques. It shows the prayer times for the mosques near you.',
  },
  {
    question: 'How do I add a bookmark?',
    answer:
      'Tap the bookmark icon on any mosque to save it. Access your saved mosques at any time from the Bookmarks tab in Settings.',
  },
  {
    question: 'How the location is determined?',
    answer:
      'Initially the location is detect from your device GPS if it is failed then the location is determined by your IP address (approximated location), if it is also failed then the location is determined by the map.',
  },
  {
    question: 'Showing wrong location or no location found?',
    answer:
      'If the location is wrong or no location found, please try to change the location in the Settings.',
  },
  {
    question: 'How do I add a custom location?',
    answer: 'Open Settings and tap the "Custom Location" button to add a custom location.',
  },
  {
    question: 'How do I change the search radius?',
    answer: 'Open Settings and change the search radius to your desired distance.',
  },
  {
    question: 'How do I change the prayer calculation method?',
    answer: 'Open Settings and change the prayer calculation method to your desired method.',
  },
  {
    question: 'How do I change the Asr school?',
    answer: 'Open Settings and change the Asr school to your desired school.',
  },
];
export const HelpDialog = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full text-muted-foreground hover:text-foreground"
          aria-label="Help"
        >
          <HelpCircle className="h-5 w-5" aria-hidden />
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto no-scrollbar">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <HelpCircle className="h-4 w-4" />
            How to use Mosque Prayer Times
          </DialogTitle>
        </DialogHeader>

        <ol className="mt-2 flex flex-col gap-5">
          {steps.map((step, index) => (
            <li key={index} className="flex gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent">
                {step.icon}
              </div>
              <div>
                <h3 className="text-sm font-medium text-foreground">
                  {index + 1}. {step.title}
                </h3>
                <p className="mt-0.5 text-sm text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>

        {/* FAQ Section */}
        <div className="mt-4">
          <Accordion type="single" collapsible className="mt-2 w-full border rounded-md p-2">
            <AccordionItem value="faq">
              <AccordionTrigger className="text-sm font-medium text-foreground p-0">
                Frequently Asked Questions
              </AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground leading-relaxed mt-4 flex flex-col gap-1">
                <dl className="divide-y">
                  {faq.map((faqItem) => (
                    <div key={faqItem.question} className="flex flex-col py-2">
                      <dt className="font-semibold text-foreground">{faqItem.question}</dt>
                      <dd className="text-muted-foreground">{faqItem.answer}</dd>
                    </div>
                  ))}
                </dl>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          Prayer times are provided for informational purposes only.
        </p>
      </DialogContent>
    </Dialog>
  );
};
