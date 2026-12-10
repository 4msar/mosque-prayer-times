import type { Language } from './languages';

export interface LegalSection {
  title: string;
  paragraphs?: string[];
  list?: string[];
  after?: string[];
}

export interface LegalPage {
  title: string;
  updated: string;
  sections: LegalSection[];
}

interface PageContent {
  copyright: string;
  contactEmail: {
    supportSubject: string;
    feedbackSubject: string;
    body: string;
  };
  help: {
    trigger: string;
    title: string;
    steps: { title: string; description: string }[];
    faqTitle: string;
    faq: { question: string; answer: string; link?: { to: string; label: string } }[];
    disclaimer: string;
  };
  about: {
    title: string;
    version: string;
    intro: string;
    featuresTitle: string;
    features: string[];
    dataTitle: string;
    data: string;
    legalTitle: string;
    privacy: string;
    terms: string;
    support: string;
    email: string;
    github: string;
  };
  support: {
    title: string;
    thankYouDocTitle: string;
    thankYouTitle: string;
    thankYouBody: string;
    heading: string;
    intro: string;
    whyTitle: string;
    why: string[];
    payTitle: string;
    payBody: string;
    contribute: string;
    redirect: string;
    otherTitle: string;
    other: string[];
    emailFeedback: string;
    github: string;
    footnote: string;
  };
  privacy: LegalPage;
  terms: LegalPage;
}

const en: PageContent = {
  copyright: '© {year} Mosque Prayer Times. All rights reserved.',
  contactEmail: {
    supportSubject: 'Support request: Mosque Prayer Times',
    feedbackSubject: 'Feedback: Mosque Prayer Times',
    body: 'Assalamu alaikum,\n\n[Write your question, feedback or the problem you faced here. If it is about a specific mosque, please include its name and area.]\n\n\n---\nApp version: {version}\nPage: {page}\nDevice: {device}',
  },
  help: {
    trigger: 'Help',
    title: 'How to use Mosque Prayer Times',
    steps: [
      {
        title: 'Allow location access',
        description:
          'Grant location permission so the app can find mosques near you. You can also search a place or pick a spot on the map.',
      },
      {
        title: 'Browse nearby mosques',
        description:
          'The map and list show mosques within your search radius. Tap any mosque to see its details and prayer times.',
      },
      {
        title: 'View prayer times',
        description:
          "Each mosque shows today's iqamah (jama'ah) times shared by the community. When none are shared yet, calculated adhan times are shown instead.",
      },
      {
        title: 'Save your mosques',
        description:
          'Tap the bookmark icon to save a mosque, and set one as your mosque. Find saved mosques from the Bookmarks button in the header.',
      },
      {
        title: 'Customise settings',
        description:
          'Open Settings to change the language, theme, search radius, calculation method, Asr school and reminders.',
      },
    ],
    faqTitle: 'Frequently asked questions',
    faq: [
      {
        question: 'What is this app?',
        answer:
          'A simple way to find nearby mosques and their jama’ah times, kept up to date by the community.',
      },
      {
        question: 'How is my location found?',
        answer:
          'First from your device GPS. If that fails, from your IP address (approximate). If both fail, you can pick a location on the map.',
      },
      {
        question: 'The location is wrong or not found',
        answer: 'Search a place in the search box or use “Pick on map” in Settings.',
      },
      {
        question: 'How do I add or fix prayer times?',
        answer:
          'Open a mosque and tap the edit button to update its times. You can also confirm times that are still correct.',
      },
      {
        question: 'How do I change the search radius or calculation method?',
        answer: 'Open Settings and choose the radius, calculation method and Asr school you want.',
      },
      {
        question: 'How can I support the app?',
        answer:
          'The app is free and ad-free. You can contribute from the Support page to help cover server and API costs, keep mosque times up to date, share it with your community, or send feedback.',
        link: { to: '/support', label: 'Go to Support page' },
      },
    ],
    disclaimer: 'Prayer times are provided for informational purposes only.',
  },
  about: {
    title: 'About',
    version: 'Version {version}',
    intro:
      'Find nearby mosques and their jama’ah times, kept up to date by the community. Free, ad-free and built to help you reach the congregation on time.',
    featuresTitle: 'Features',
    features: [
      'Nearby mosques on a map and in a list, with an adjustable search radius',
      'Next jama’ah countdown and walking route to the nearest mosque',
      'Add, update or confirm iqamah times, or report a problem',
      'Calculated adhan times when a mosque has no saved times',
      'Bookmarks and prayer reminders',
      'Printable weekly and monthly timetables',
      'QR code cards linking to a mosque’s live times',
      'Full-screen display mode for screens inside a mosque',
      'Mosque directory, filterable by area',
      'English and Bangla, with light, dark and system themes',
      'Installable app that opens even when offline',
    ],
    dataTitle: 'Data sources',
    data: 'Mosque locations and details come from the **Google Places API**. Iqamah (jama’ah) times are added and verified by the community. When a mosque has no saved times, calculated adhan times are shown from the **AlAdhan Prayer Times API**.',
    legalTitle: 'Legal & support',
    privacy: 'Privacy Policy',
    terms: 'Terms of Service',
    support: 'Support & contribute',
    email: 'Email support',
    github: 'GitHub repository',
  },
  support: {
    title: 'Support',
    thankYouDocTitle: 'Thank you',
    thankYouTitle: 'Thank you for your support!',
    thankYouBody:
      'Your contribution helps keep Mosque Prayer Times running and improving. May Allah reward you for your generosity.',
    heading: 'Support Mosque Prayer Times',
    intro:
      'Mosque Prayer Times is free for everyone, with no ads and no account required. If it helps you, a contribution keeps it running and growing.',
    whyTitle: 'Where your contribution goes',
    why: [
      'Google Maps and Places API usage',
      'Hosting and database costs',
      'New features and improvements',
      'Maintenance and bug fixes',
    ],
    payTitle: 'Make a contribution',
    payBody:
      'Your contribution supports the project directly. Payments are processed securely by {processor}.',
    contribute: 'Contribute {amount}',
    redirect: 'You will be redirected to a secure checkout page.',
    otherTitle: 'Other ways to help',
    other: [
      'Add or update the jama’ah times of your local mosque',
      'Confirm times that are still correct, or report a problem',
      'Print a QR code card or timetable for your mosque’s notice board',
      'Share the app with family, friends and your mosque committee',
    ],
    emailFeedback: 'Email us with feedback',
    github: 'Contribute on GitHub',
    footnote: 'Contributions are voluntary and do not affect access to app features.',
  },
  privacy: {
    title: 'Privacy Policy',
    updated: 'Last updated: {date}',
    sections: [
      {
        title: 'Overview',
        paragraphs: [
          'Mosque Prayer Times (“the App”) is committed to protecting your privacy. This policy explains what information we collect, how we use it, and your rights regarding your data.',
        ],
      },
      {
        title: 'Information we collect',
        paragraphs: [
          '**Location data.** When you use the App, we request access to your device’s geolocation to find mosques near you. Location data is used solely to query the Google Places API and is never stored on our servers.',
          '**Bookmarks and preferences.** Your saved bookmarks, theme, language, search radius and sort preference are stored locally in your browser’s localStorage. This data never leaves your device.',
          '**No account required.** The App does not require you to create an account or provide any personally identifiable information.',
        ],
      },
      {
        title: 'Third-party services',
        paragraphs: [
          'The App integrates with the following third-party services, each governed by their own privacy policies:',
        ],
        list: [
          '**Google Maps Platform** — used for displaying maps, finding nearby mosques, and retrieving place details. See [Google’s Privacy Policy](https://policies.google.com/privacy).',
          '**Aladhan API** — used to calculate prayer times. No personal data is sent to this service.',
          '**Firebase / Firestore** — used to store general mosque data. No personal information is stored.',
        ],
      },
      {
        title: 'Cookies and local storage',
        paragraphs: [
          'The App uses browser localStorage to keep your settings and bookmarks between sessions. We do not use cookies for tracking or advertising.',
        ],
      },
      {
        title: 'Children’s privacy',
        paragraphs: [
          'The App is not directed at children under the age of 13. We do not knowingly collect personal information from children.',
        ],
      },
      {
        title: 'Changes to this policy',
        paragraphs: [
          'We may update this Privacy Policy from time to time. Changes will be reflected by an updated “Last updated” date above. We encourage you to review this page periodically.',
        ],
      },
      {
        title: 'Contact',
        paragraphs: [
          'If you have any questions about this Privacy Policy, please open an issue on the project repository or contact the maintainer directly.',
        ],
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    updated: 'Last updated: {date}',
    sections: [
      {
        title: 'Acceptance of terms',
        paragraphs: [
          'By accessing or using Mosque Prayer Times (“the App”), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the App.',
        ],
      },
      {
        title: 'Use of the App',
        paragraphs: [
          'The App is provided free of charge for personal, non-commercial use. You agree to use the App only for lawful purposes and in a manner that does not infringe the rights of others.',
          'You agree not to:',
        ],
        list: [
          'Reverse-engineer, decompile, or disassemble any part of the App.',
          'Use the App in a way that could damage, disable, or impair its operation.',
          'Attempt to gain unauthorised access to any systems connected to the App.',
          'Scrape, crawl, or extract data in bulk from the App or its data sources.',
        ],
      },
      {
        title: 'Accuracy of information',
        paragraphs: [
          'Prayer times are shared by the community or calculated using established astronomical methods. While we strive for accuracy, times may vary. Always verify prayer times with your local mosque or authority.',
          'Mosque location and details are provided by Google Places. We do not guarantee the accuracy, completeness, or currency of this information.',
        ],
      },
      {
        title: 'Intellectual property',
        paragraphs: [
          'The App and its original content, features, and functionality are owned by the developers and are protected by applicable intellectual property laws. Third-party data (Google Maps, Aladhan) remains the property of their respective owners.',
        ],
      },
      {
        title: 'Disclaimer of warranties',
        paragraphs: [
          'The App is provided “as is” and “as available” without warranties of any kind, express or implied. We do not warrant that the App will be uninterrupted, error-free, or free of viruses or other harmful components.',
        ],
      },
      {
        title: 'Limitation of liability',
        paragraphs: [
          'To the fullest extent permitted by law, the developers of this App shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of, or inability to use, the App.',
        ],
      },
      {
        title: 'Third-party links and services',
        paragraphs: [
          'The App relies on third-party services (Google Maps, Aladhan, Firebase). We are not responsible for the content, policies, or practices of these services. Please review their respective terms and policies.',
        ],
      },
      {
        title: 'Changes to terms',
        paragraphs: [
          'We reserve the right to modify these Terms at any time. Continued use of the App after changes constitutes your acceptance of the revised Terms. The “Last updated” date above reflects the most recent revision.',
        ],
      },
      {
        title: 'Privacy',
        paragraphs: [
          'Your use of the App is also governed by our [Privacy Policy](/privacy), which is incorporated into these Terms by reference.',
        ],
      },
    ],
  },
};

const bn: PageContent = {
  copyright: '© {year} মসজিদের নামাজের সময়। সর্বস্বত্ব সংরক্ষিত।',
  contactEmail: {
    supportSubject: 'সহায়তার অনুরোধ: মসজিদের নামাজের সময়',
    feedbackSubject: 'মতামত: মসজিদের নামাজের সময়',
    body: 'আসসালামু আলাইকুম,\n\n[আপনার প্রশ্ন, মতামত বা যে সমস্যায় পড়েছেন তা এখানে লিখুন। নির্দিষ্ট কোনো মসজিদ নিয়ে হলে তার নাম ও এলাকা উল্লেখ করুন।]\n\n\n---\nঅ্যাপ সংস্করণ: {version}\nপেজ: {page}\nডিভাইস: {device}',
  },
  help: {
    trigger: 'সাহায্য',
    title: 'কীভাবে ব্যবহার করবেন',
    steps: [
      {
        title: 'লোকেশন চালু করুন',
        description:
          'লোকেশনের অনুমতি দিলে অ্যাপটি আপনার কাছের মসজিদ খুঁজে দেবে। চাইলে কোনো জায়গা খুঁজতে বা ম্যাপে একটি জায়গা বেছে নিতে পারেন।',
      },
      {
        title: 'কাছের মসজিদ দেখুন',
        description:
          'ম্যাপ ও তালিকায় আপনার নির্ধারিত দূরত্বের মধ্যের মসজিদগুলো দেখা যায়। যেকোনো মসজিদে ট্যাপ করে বিস্তারিত ও নামাজের সময় দেখুন।',
      },
      {
        title: 'নামাজের সময় দেখুন',
        description:
          'প্রতিটি মসজিদে কমিউনিটির দেওয়া আজকের জামাতের সময় দেখা যায়। সময় দেওয়া না থাকলে হিসাব করা আজানের সময় দেখানো হয়।',
      },
      {
        title: 'মসজিদ সংরক্ষণ করুন',
        description:
          'বুকমার্ক আইকনে ট্যাপ করে মসজিদ সংরক্ষণ করুন এবং একটিকে আপনার মসজিদ হিসেবে বেছে নিন। হেডারের বুকমার্ক বাটন থেকে সংরক্ষিত মসজিদগুলো পাবেন।',
      },
      {
        title: 'সেটিংস বদলান',
        description:
          'সেটিংসে ভাষা, থিম, খোঁজার দূরত্ব, হিসাবের পদ্ধতি, আসরের মাযহাব ও রিমাইন্ডার বদলাতে পারবেন।',
      },
    ],
    faqTitle: 'সাধারণ প্রশ্ন',
    faq: [
      {
        question: 'এই অ্যাপটি কী?',
        answer:
          'কাছের মসজিদ ও তাদের জামাতের সময় খুঁজে পাওয়ার একটি সহজ উপায়, যা কমিউনিটি হালনাগাদ রাখে।',
      },
      {
        question: 'আমার অবস্থান কীভাবে নির্ধারণ হয়?',
        answer:
          'প্রথমে ডিভাইসের GPS থেকে। তা না হলে IP ঠিকানা থেকে (আনুমানিক)। দুটোই ব্যর্থ হলে ম্যাপ থেকে জায়গা বেছে নিতে পারেন।',
      },
      {
        question: 'অবস্থান ভুল দেখাচ্ছে বা পাওয়া যাচ্ছে না',
        answer: 'সার্চ বক্সে জায়গা খুঁজুন অথবা সেটিংসে “ম্যাপে বেছে নিন” ব্যবহার করুন।',
      },
      {
        question: 'নামাজের সময় কীভাবে যোগ বা ঠিক করব?',
        answer:
          'মসজিদ খুলে এডিট বাটনে ট্যাপ করে সময় হালনাগাদ করুন। সময় ঠিক থাকলে তা নিশ্চিতও করতে পারেন।',
      },
      {
        question: 'খোঁজার দূরত্ব বা হিসাবের পদ্ধতি কীভাবে বদলাব?',
        answer: 'সেটিংসে গিয়ে পছন্দমতো দূরত্ব, হিসাবের পদ্ধতি ও আসরের মাযহাব বেছে নিন।',
      },
      {
        question: 'অ্যাপটিকে কীভাবে সহায়তা করতে পারি?',
        answer:
          'অ্যাপটি বিনামূল্যে ও বিজ্ঞাপনমুক্ত। সার্ভার ও API খরচ মেটাতে সহায়তা পাতা থেকে অবদান রাখতে পারেন, মসজিদের সময় হালনাগাদ রাখতে পারেন, কমিউনিটির সাথে শেয়ার করতে পারেন বা মতামত পাঠাতে পারেন।',
        link: { to: '/support', label: 'সহায়তা পাতায় যান' },
      },
    ],
    disclaimer: 'নামাজের সময় শুধুমাত্র তথ্যের জন্য দেওয়া হয়েছে।',
  },
  about: {
    title: 'পরিচিতি',
    version: 'সংস্করণ {version}',
    intro:
      'কাছের মসজিদ ও তাদের জামাতের সময় খুঁজুন, যা কমিউনিটি নিয়মিত হালনাগাদ রাখে। বিনামূল্যে, বিজ্ঞাপনমুক্ত এবং সময়মতো জামাতে পৌঁছাতে সাহায্য করার জন্য তৈরি।',
    featuresTitle: 'ফিচারসমূহ',
    features: [
      'ম্যাপ ও তালিকায় কাছের মসজিদ, খোঁজার দূরত্ব নিজে ঠিক করা যায়',
      'পরবর্তী জামাতের কাউন্টডাউন ও কাছের মসজিদে হাঁটার পথ',
      'জামাতের সময় যোগ, হালনাগাদ বা নিশ্চিত করুন, কিংবা সমস্যা জানান',
      'সংরক্ষিত সময় না থাকলে হিসাব করা আজানের সময়',
      'বুকমার্ক ও নামাজের রিমাইন্ডার',
      'প্রিন্টযোগ্য সাপ্তাহিক ও মাসিক সময়সূচি',
      'মসজিদের লাইভ সময়ের লিংকসহ QR কোড কার্ড',
      'মসজিদের ভেতরের স্ক্রিনের জন্য ফুল-স্ক্রিন ডিসপ্লে মোড',
      'এলাকাভিত্তিক মসজিদ ডিরেক্টরি',
      'ইংরেজি ও বাংলা, লাইট, ডার্ক ও সিস্টেম থিমসহ',
      'ইনস্টলযোগ্য অ্যাপ, অফলাইনেও খোলে',
    ],
    dataTitle: 'তথ্যের উৎস',
    data: 'মসজিদের অবস্থান ও তথ্য আসে **Google Places API** থেকে। জামাতের (ইকামতের) সময় কমিউনিটি যোগ ও যাচাই করে। কোনো মসজিদের সংরক্ষিত সময় না থাকলে **AlAdhan Prayer Times API** থেকে হিসাব করা আজানের সময় দেখানো হয়।',
    legalTitle: 'আইনি তথ্য ও সহায়তা',
    privacy: 'গোপনীয়তা নীতি',
    terms: 'ব্যবহারের শর্তাবলি',
    support: 'সহায়তা ও অবদান',
    email: 'ইমেইলে যোগাযোগ',
    github: 'GitHub রিপোজিটরি',
  },
  support: {
    title: 'সহায়তা',
    thankYouDocTitle: 'ধন্যবাদ',
    thankYouTitle: 'আপনার সহায়তার জন্য ধন্যবাদ!',
    thankYouBody:
      'আপনার অবদান অ্যাপটি চালু রাখতে ও উন্নত করতে সাহায্য করে। আল্লাহ আপনার উদারতার উত্তম প্রতিদান দিন।',
    heading: 'মসজিদের নামাজের সময়কে সহায়তা করুন',
    intro:
      'অ্যাপটি সবার জন্য বিনামূল্যে, কোনো বিজ্ঞাপন নেই, অ্যাকাউন্টও লাগে না। কাজে লাগলে আপনার অবদান এটিকে চালু রাখতে ও আরও উন্নত করতে সাহায্য করবে।',
    whyTitle: 'আপনার অবদান যেখানে যায়',
    why: [
      'Google Maps ও Places API ব্যবহারের খরচ',
      'হোস্টিং ও ডাটাবেসের খরচ',
      'নতুন ফিচার ও উন্নয়ন',
      'রক্ষণাবেক্ষণ ও বাগ ঠিক করা',
    ],
    payTitle: 'অবদান রাখুন',
    payBody:
      'আপনার অবদান সরাসরি প্রজেক্টকে সহায়তা করে। পেমেন্ট নিরাপদে {processor}-এর মাধ্যমে হয়।',
    contribute: '{amount} অবদান রাখুন',
    redirect: 'আপনাকে একটি নিরাপদ চেকআউট পেজে নিয়ে যাওয়া হবে।',
    otherTitle: 'অন্যভাবে সাহায্য করুন',
    other: [
      'আপনার এলাকার মসজিদের জামাতের সময় যোগ বা হালনাগাদ করুন',
      'সঠিক সময় নিশ্চিত করুন, অথবা কোনো সমস্যা জানান',
      'মসজিদের নোটিশ বোর্ডের জন্য QR কোড কার্ড বা সময়সূচি প্রিন্ট করুন',
      'পরিবার, বন্ধু ও মসজিদ কমিটির সাথে অ্যাপটি শেয়ার করুন',
    ],
    emailFeedback: 'ইমেইলে মতামত জানান',
    github: 'GitHub-এ অবদান রাখুন',
    footnote: 'অবদান স্বেচ্ছামূলক এবং এতে অ্যাপের কোনো ফিচার ব্যবহারে প্রভাব পড়ে না।',
  },
  privacy: {
    title: 'গোপনীয়তা নীতি',
    updated: 'সর্বশেষ হালনাগাদ: {date}',
    sections: [
      {
        title: 'সংক্ষিপ্ত বিবরণ',
        paragraphs: [
          'মসজিদের নামাজের সময় (“অ্যাপ”) আপনার গোপনীয়তা রক্ষায় প্রতিশ্রুতিবদ্ধ। আমরা কী তথ্য সংগ্রহ করি, কীভাবে ব্যবহার করি এবং আপনার তথ্যের ওপর আপনার অধিকার কী, তা এই নীতিতে ব্যাখ্যা করা হয়েছে।',
        ],
      },
      {
        title: 'আমরা যে তথ্য সংগ্রহ করি',
        paragraphs: [
          '**অবস্থানের তথ্য।** কাছের মসজিদ খুঁজতে অ্যাপটি আপনার ডিভাইসের লোকেশন ব্যবহারের অনুমতি চায়। এই তথ্য শুধু Google Places API-তে খোঁজার জন্য ব্যবহার হয় এবং আমাদের সার্ভারে কখনো সংরক্ষণ করা হয় না।',
          '**বুকমার্ক ও পছন্দসমূহ।** আপনার বুকমার্ক, থিম, ভাষা, খোঁজার দূরত্ব ও সাজানোর পছন্দ আপনার ব্রাউজারের localStorage-এ সংরক্ষিত থাকে। এই তথ্য আপনার ডিভাইসের বাইরে যায় না।',
          '**অ্যাকাউন্ট লাগে না।** অ্যাপটি ব্যবহারে কোনো অ্যাকাউন্ট খুলতে বা ব্যক্তিগত শনাক্তযোগ্য তথ্য দিতে হয় না।',
        ],
      },
      {
        title: 'তৃতীয় পক্ষের সেবা',
        paragraphs: [
          'অ্যাপটি নিচের তৃতীয় পক্ষের সেবাগুলো ব্যবহার করে, যার প্রতিটি নিজস্ব গোপনীয়তা নীতি অনুসরণ করে:',
        ],
        list: [
          '**Google Maps Platform** — ম্যাপ দেখানো, কাছের মসজিদ খোঁজা ও জায়গার তথ্য আনার জন্য। দেখুন [Google-এর গোপনীয়তা নীতি](https://policies.google.com/privacy)।',
          '**Aladhan API** — নামাজের সময় হিসাবের জন্য। এই সেবায় কোনো ব্যক্তিগত তথ্য পাঠানো হয় না।',
          '**Firebase / Firestore** — মসজিদের সাধারণ তথ্য সংরক্ষণের জন্য। কোনো ব্যক্তিগত তথ্য রাখা হয় না।',
        ],
      },
      {
        title: 'কুকি ও লোকাল স্টোরেজ',
        paragraphs: [
          'সেটিংস ও বুকমার্ক মনে রাখতে অ্যাপটি ব্রাউজারের localStorage ব্যবহার করে। ট্র্যাকিং বা বিজ্ঞাপনের জন্য আমরা কুকি ব্যবহার করি না।',
        ],
      },
      {
        title: 'শিশুদের গোপনীয়তা',
        paragraphs: [
          'অ্যাপটি ১৩ বছরের কম বয়সী শিশুদের উদ্দেশ্যে তৈরি নয়। আমরা জেনেশুনে শিশুদের কাছ থেকে কোনো ব্যক্তিগত তথ্য সংগ্রহ করি না।',
        ],
      },
      {
        title: 'এই নীতির পরিবর্তন',
        paragraphs: [
          'আমরা সময়ে সময়ে এই নীতি হালনাগাদ করতে পারি। পরিবর্তন হলে উপরের “সর্বশেষ হালনাগাদ” তারিখ বদলে যাবে। মাঝে মাঝে এই পেজটি দেখে নেওয়ার অনুরোধ রইল।',
        ],
      },
      {
        title: 'যোগাযোগ',
        paragraphs: [
          'এই নীতি নিয়ে কোনো প্রশ্ন থাকলে প্রজেক্টের রিপোজিটরিতে একটি issue খুলুন অথবা সরাসরি রক্ষণাবেক্ষণকারীর সাথে যোগাযোগ করুন।',
        ],
      },
    ],
  },
  terms: {
    title: 'ব্যবহারের শর্তাবলি',
    updated: 'সর্বশেষ হালনাগাদ: {date}',
    sections: [
      {
        title: 'শর্তাবলি গ্রহণ',
        paragraphs: [
          'মসজিদের নামাজের সময় (“অ্যাপ”) ব্যবহার করলে আপনি এই শর্তাবলি মেনে নিচ্ছেন। শর্তাবলিতে সম্মত না হলে অনুগ্রহ করে অ্যাপটি ব্যবহার করবেন না।',
        ],
      },
      {
        title: 'অ্যাপের ব্যবহার',
        paragraphs: [
          'অ্যাপটি ব্যক্তিগত ও অবাণিজ্যিক ব্যবহারের জন্য বিনামূল্যে দেওয়া হয়। আপনি শুধু বৈধ উদ্দেশ্যে এবং অন্যের অধিকার লঙ্ঘন না করে অ্যাপটি ব্যবহার করতে সম্মত হচ্ছেন।',
          'আপনি যা করবেন না:',
        ],
        list: [
          'অ্যাপের কোনো অংশ রিভার্স-ইঞ্জিনিয়ার, ডিকম্পাইল বা বিচ্ছিন্ন করা।',
          'এমনভাবে ব্যবহার করা যাতে অ্যাপের ক্ষতি হয় বা তা অচল হয়ে পড়ে।',
          'অ্যাপের সাথে যুক্ত কোনো সিস্টেমে অননুমোদিত প্রবেশের চেষ্টা করা।',
          'অ্যাপ বা এর তথ্যসূত্র থেকে বিপুল পরিমাণে তথ্য সংগ্রহ (স্ক্র্যাপ) করা।',
        ],
      },
      {
        title: 'তথ্যের নির্ভুলতা',
        paragraphs: [
          'নামাজের সময় কমিউনিটি দিয়ে থাকে অথবা প্রতিষ্ঠিত জ্যোতির্বিদ্যার পদ্ধতিতে হিসাব করা হয়। আমরা নির্ভুল রাখার চেষ্টা করি, তবু সময়ে পার্থক্য থাকতে পারে। সবসময় আপনার স্থানীয় মসজিদ বা কর্তৃপক্ষের সাথে মিলিয়ে নিন।',
          'মসজিদের অবস্থান ও তথ্য Google Places থেকে আসে। এর নির্ভুলতা, সম্পূর্ণতা বা হালনাগাদ থাকার নিশ্চয়তা আমরা দিই না।',
        ],
      },
      {
        title: 'মেধাস্বত্ব',
        paragraphs: [
          'অ্যাপ ও এর মৌলিক কনটেন্ট, ফিচার ও কার্যকারিতার মালিক নির্মাতারা এবং তা প্রযোজ্য মেধাস্বত্ব আইনে সুরক্ষিত। তৃতীয় পক্ষের তথ্য (Google Maps, Aladhan) তাদের নিজ নিজ মালিকের সম্পত্তি।',
        ],
      },
      {
        title: 'নিশ্চয়তা অস্বীকার',
        paragraphs: [
          'অ্যাপটি “যেমন আছে” এবং “যখন পাওয়া যায়” ভিত্তিতে, কোনো প্রকাশ্য বা অন্তর্নিহিত নিশ্চয়তা ছাড়াই দেওয়া হয়। অ্যাপটি নিরবচ্ছিন্ন, ত্রুটিমুক্ত বা ক্ষতিকর উপাদানমুক্ত থাকবে, এমন নিশ্চয়তা আমরা দিই না।',
        ],
      },
      {
        title: 'দায়বদ্ধতার সীমা',
        paragraphs: [
          'আইনে অনুমোদিত সর্বোচ্চ সীমা পর্যন্ত, অ্যাপটি ব্যবহার বা ব্যবহার করতে না পারার কারণে ঘটা কোনো পরোক্ষ, আনুষঙ্গিক, বিশেষ বা ফলস্বরূপ ক্ষতির জন্য নির্মাতারা দায়ী থাকবেন না।',
        ],
      },
      {
        title: 'তৃতীয় পক্ষের লিংক ও সেবা',
        paragraphs: [
          'অ্যাপটি তৃতীয় পক্ষের সেবার (Google Maps, Aladhan, Firebase) ওপর নির্ভর করে। এসব সেবার কনটেন্ট, নীতি বা কার্যক্রমের জন্য আমরা দায়ী নই। অনুগ্রহ করে তাদের নিজস্ব শর্তাবলি ও নীতি দেখে নিন।',
        ],
      },
      {
        title: 'শর্তাবলির পরিবর্তন',
        paragraphs: [
          'আমরা যেকোনো সময় এই শর্তাবলি বদলানোর অধিকার রাখি। পরিবর্তনের পরও অ্যাপ ব্যবহার করলে আপনি সংশোধিত শর্তাবলি মেনে নিচ্ছেন বলে ধরা হবে। উপরের “সর্বশেষ হালনাগাদ” তারিখে সর্বশেষ সংশোধন দেখানো হয়।',
        ],
      },
      {
        title: 'গোপনীয়তা',
        paragraphs: [
          'অ্যাপের ব্যবহার আমাদের [গোপনীয়তা নীতি](/privacy) দ্বারাও পরিচালিত, যা এই শর্তাবলির অংশ হিসেবে গণ্য।',
        ],
      },
    ],
  },
};

export const PAGE_CONTENT: Record<Language, PageContent> = { en, bn };
