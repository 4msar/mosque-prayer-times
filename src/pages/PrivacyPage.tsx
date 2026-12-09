import { Header } from '@/components/layouts';
import { useEffect } from 'react';

const LAST_UPDATED = 'April 29, 2026';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-base font-semibold text-foreground">{title}</h2>
      <div className="text-sm text-foreground/85 leading-relaxed space-y-2">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  useEffect(() => {
    document.title = 'Privacy Policy - Prayer Times';
  }, []);

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <Header title="Privacy Policy" />

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6 sm:px-6 space-y-6">
        <p className="text-xs text-muted-foreground">Last updated: {LAST_UPDATED}</p>

        <Section title="Overview">
          <p>
            Mosque Prayer Times (&ldquo;the App&rdquo;) is committed to protecting your privacy.
            This policy explains what information we collect, how we use it, and your rights
            regarding your data.
          </p>
        </Section>

        <div className="border-t" />

        <Section title="Information We Collect">
          <p>
            <strong>Location data.</strong> When you use the App, we request access to your
            device&rsquo;s geolocation to find mosques near you. Location data is used solely to
            query the Google Places API and is never stored on our servers.
          </p>
          <p>
            <strong>Bookmarks and preferences.</strong> Your saved bookmarks, dark mode setting,
            search radius, and sort preference are stored locally in your browser&rsquo;s
            localStorage. This data never leaves your device.
          </p>
          <p>
            <strong>No account required.</strong> The App does not require you to create an account
            or provide any personally identifiable information.
          </p>
        </Section>

        <div className="border-t" />

        <Section title="Third-Party Services">
          <p>
            The App integrates with the following third-party services, each governed by their own
            privacy policies:
          </p>
          <ul className="list-disc list-inside space-y-1 pl-1">
            <li>
              <strong>Google Maps Platform</strong> — used for displaying maps, finding nearby
              mosques, and retrieving place details. See{' '}
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline underline-offset-2"
              >
                Google&rsquo;s Privacy Policy
              </a>
              .
            </li>
            <li>
              <strong>Aladhan API</strong> — used to calculate prayer times. No personal data is
              sent to this service.
            </li>
            <li>
              <strong>Firebase / Firestore</strong> — used to store general mosque data. No personal
              information is stored.
            </li>
          </ul>
        </Section>

        <div className="border-t" />

        <Section title="Cookies and Local Storage">
          <p>
            The App uses browser localStorage to persist your settings and bookmarks between
            sessions. We do not use cookies for tracking or advertising purposes.
          </p>
        </Section>

        <div className="border-t" />

        <Section title="Children's Privacy">
          <p>
            The App is not directed at children under the age of 13. We do not knowingly collect
            personal information from children.
          </p>
        </Section>

        <div className="border-t" />

        <Section title="Changes to This Policy">
          <p>
            We may update this Privacy Policy from time to time. Changes will be reflected by an
            updated &ldquo;Last updated&rdquo; date above. We encourage you to review this page
            periodically.
          </p>
        </Section>

        <div className="border-t" />

        <Section title="Contact">
          <p>
            If you have any questions about this Privacy Policy, please open an issue on the project
            repository or contact the maintainer directly.
          </p>
        </Section>

        <p className="pb-4 text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} Mosque Prayer Times. All rights reserved.
        </p>
      </main>
    </div>
  );
}
