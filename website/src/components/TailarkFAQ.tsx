import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';

const faqItems = [
  {
    id: 'item-1',
    question: 'Is Forca free?',
    answer: 'Yes. Forca is free and open source under the MIT License. There are no paid plans, subscriptions, or premium features; the app and browser extensions are free.',
  },
  {
    id: 'item-2',
    question: 'Which browsers are supported?',
    answer: 'Forca provides a Firefox extension available on AMO. Chromium-based browsers (Chrome, Edge, Brave, Arc, Vivaldi, Opera) are supported via Developer Mode installation. The extension blocks websites during active focus sessions across all supported browsers.',
  },
  {
    id: 'item-3',
    question: 'Does Forca require an account?',
    answer: 'No. Forca runs on your machine with no account or cloud service. Your focus data stays on your device.',
  },
  {
    id: 'item-4',
    question: 'Does my data leave my device?',
    answer: 'Not by default. All focus session data, zone configurations, usage statistics, and local onboarding diagnostics stay on your machine. The only network requests are for checking the latest version and, if you enable them, calendar integration or multi-device sync.',
  },
  {
    id: 'item-5',
    question: 'Does automatic activation require Google Calendar?',
    answer: 'Automatic activation works with both Google Calendar and iCal. You can choose which calendar to integrate. If you prefer, you can also start focus zones manually at any time — calendar integration is completely optional.',
  },
  {
    id: 'item-6',
    question: 'Does Forca support Linux?',
    answer: 'Yes. Forca supports Linux alongside Windows and macOS, with the desktop app and browser extensions working on all three.',
  },
  {
    id: 'item-7',
    question: 'How does Forca protect my privacy?',
    answer: 'All data, including focus sessions, zone configurations, usage stats, and onboarding diagnostics, is stored locally on your device. No accounts and no external telemetry. The only network requests are for checking version updates, optional calendar sync, and optional multi-device sync.',
  },
  {
    id: 'item-8',
    question: 'What platforms does Forca support?',
    answer: 'Forca runs on Windows, macOS, and Linux. The desktop app is available on all three platforms, and browser extensions work across Firefox and Chromium-based browsers (Chrome, Edge, Brave, Arc, Vivaldi, Opera).',
  },
];

export default function TailarkFAQ() {
  return (
    <section className="py-16 md:py-24" id="faq">
      <div className="mx-auto max-w-5xl px-6 md:px-12">
        <div>
          <h2 className="text-foreground text-4xl font-semibold tracking-tight">Frequently asked questions</h2>
          <p className="text-muted-foreground mt-4 text-balance text-lg max-w-xl">
            Quick answers to common questions about Forca, its features, and how it works.
          </p>
        </div>

        <div className="mt-12">
          <Accordion
            type="single"
            collapsible
            className="bg-card w-full rounded-[var(--radius)] border border-border px-8 py-3 shadow-sm"
          >
            {faqItems.map((item) => (
              <AccordionItem
                key={item.id}
                value={item.id}
                className="border-dotted border-border"
              >
                <AccordionTrigger className="cursor-pointer text-base hover:no-underline data-[state=open]:text-accent">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.answer}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          <p className="text-muted-foreground mt-6 text-center">
            Can't find what you're looking for?{' '}
            <a
              href="https://github.com/3iiik/forca/discussions"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground font-medium hover:underline"
            >
              Open a discussion on GitHub
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
