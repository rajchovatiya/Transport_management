// ─── Legal page DRAFTS (S-15). Must be reviewed by a lawyer before launch (M7). ───
// Placeholders in [square brackets] are filled once the company is registered.

export type LegalSection = { h: string; p: string[] };
export type LegalDoc = { slug: string; title: string; summary: string; sections: LegalSection[] };

export const LEGAL_DOCS: LegalDoc[] = [
  {
    slug: "terms",
    title: "Terms of use",
    summary: "The rules for using Transport Exchange, in plain English.",
    sections: [
      {
        h: "1. What we are",
        p: [
          "Transport Exchange is an online marketplace. It helps people who send goods find transport agencies and truck drivers, and helps them talk to each other.",
          "We are not a transporter. We do not carry goods, own trucks or employ drivers. The transport agreement is between the customer and the transporter only.",
        ],
      },
      {
        h: "2. Who can use it",
        p: [
          "You must be 18 or older, have an Indian mobile number and give true information about yourself and your business.",
        ],
      },
      {
        h: "3. Your account",
        p: [
          "You log in with a one-time code sent to your mobile. Never share this code with anyone.",
          "You are responsible for what is done from your account, including by team members you invite.",
        ],
      },
      {
        h: "4. Listings, loads and messages",
        p: [
          "Trucks, routes and loads you post must be real and up to date. Mark a truck as booked when it is no longer free.",
          "We may hide or remove any listing, message or review that looks fake, wrong or harmful.",
        ],
      },
      {
        h: "5. Bookings and payments",
        p: [
          "Price, payment terms, loading, delivery and insurance are agreed directly between the customer and the transporter.",
          "Payments are made directly between them. We keep a record of the agreed price and advance only to help both sides. We are not responsible for loss, damage, delay or unpaid amounts, but we will help both sides talk through a dispute.",
        ],
      },
      {
        h: "6. Not allowed",
        p: [
          "Fraud, fake listings or asking for money to “release” a load; harassment or abusive language; spam; copying our data with bots; carrying goods that are illegal or need permits you do not have.",
          "Breaking these rules can lead to your account being suspended or closed, and we may report fraud to the police.",
        ],
      },
      {
        h: "7. Reviews",
        p: [
          "Only customers with a completed booking can review a transporter. Reviews must be honest. Transporters can reply publicly. We remove reviews that are abusive or not about the trip.",
        ],
      },
      {
        h: "8. Fees",
        p: [
          "Using Transport Exchange is free during launch. If we add paid features later, we will show the price clearly and never charge you without your agreement.",
        ],
      },
      {
        h: "9. Our liability",
        p: [
          "We provide the website as it is and try to keep it working and accurate. To the extent the law allows, we are not liable for losses from deals between users. [Liability cap to be set with legal advice.]",
        ],
      },
      {
        h: "10. Law and disputes",
        p: [
          "These terms follow the laws of India. Courts at [city to be decided] will handle disputes about them.",
        ],
      },
      {
        h: "11. Changes",
        p: [
          "We may update these terms. If the change is important, we will tell you on the website and by message before it applies.",
        ],
      },
    ],
  },
  {
    slug: "privacy",
    title: "Privacy policy",
    summary:
      "What personal data we collect, why, who sees it, and your rights under the Digital Personal Data Protection Act, 2023.",
    sections: [
      {
        h: "1. Who is responsible",
        p: [
          "[Company name], [registered address], decides how your personal data is used (the “data fiduciary”). Questions go to our grievance officer (see the grievance officer page).",
        ],
      },
      {
        h: "2. What we collect",
        p: [
          "Account: mobile number, name, account type, and optional email.",
          "Business: business name, city, GSTIN if you add it, trucks, drivers, routes, rate cards and team members.",
          "Activity: searches, listings, loads, enquiries, messages, quotes, bookings, reviews and reports.",
          "Technical: device and browser type, IP address, and logs needed to keep the service safe.",
          "Live location is not collected now. If we add trip tracking later, we will ask for your permission first.",
        ],
      },
      {
        h: "3. Why we use it",
        p: [
          "To run your account; to match trucks with loads; to let people contact each other; to send messages you asked for; to prevent fraud and keep users safe; and to meet legal duties.",
          "We do not sell your personal data.",
        ],
      },
      {
        h: "4. Who can see what",
        p: [
          "Public: business profile, listings, routes and reviews. Customer names on loads are hidden until a transporter logs in.",
          "Logged-in users: your phone number, unless you turn this off in Settings → Privacy.",
          "People on a booking see each other’s details for that booking.",
          "Service providers who help us run the service (hosting, SMS, WhatsApp, email), under contract. Government authorities when the law requires it.",
        ],
      },
      {
        h: "5. Your choices",
        p: [
          "Tips and offers are optional; you can say no at sign-up or later in Settings. You can withdraw any consent at any time; this does not affect what was done before.",
        ],
      },
      {
        h: "6. Your rights",
        p: [
          "You can ask for a summary of your data, correct it, delete it, and nominate someone to act for you if you cannot.",
          "Download or delete your data from Settings → Privacy & security, or write to our grievance officer. If you are not satisfied with our reply, you can complain to the Data Protection Board of India.",
        ],
      },
      {
        h: "7. How long we keep it",
        p: [
          "While your account is open. After you delete your account, your profile and listings are removed after 7 days. Booking records may be kept longer where the law requires it. [Exact periods to be confirmed with legal advice.]",
        ],
      },
      {
        h: "8. Security",
        p: [
          "Data is encrypted while it travels, access is limited to staff who need it, and important actions are logged. No system is perfect; if a breach affects you, we will tell you and the authorities as the law requires.",
        ],
      },
      {
        h: "9. Children",
        p: ["The service is not meant for anyone under 18."],
      },
    ],
  },
  {
    slug: "grievance",
    title: "Grievance officer",
    summary: "How to make a formal complaint about content, an account or your personal data.",
    sections: [
      {
        h: "Grievance officer",
        p: [
          "Name: [to be appointed before launch]",
          "Address: [registered office address]",
          "Email: [to be added when the domain is final]",
        ],
      },
      {
        h: "What you can complain about",
        p: [
          "Fake or harmful listings, messages or reviews; misuse of your account; how we handle your personal data; or any other breach of our terms.",
        ],
      },
      {
        h: "How to complain",
        p: [
          "Write to the grievance officer with your name, mobile number, the link or booking number, and what happened. You can also use the contact form and choose “Report fraud or a fake listing”.",
          "We acknowledge complaints within 24 hours and aim to resolve them within 15 days, as Indian IT rules require.",
        ],
      },
      {
        h: "Urgent help",
        p: [
          "If you are in danger, call 112. For online financial fraud, call the cyber helpline 1930 or report at cybercrime.gov.in.",
        ],
      },
    ],
  },
  {
    slug: "safety",
    title: "Safety guide",
    summary: "Simple rules to avoid fraud and problems, for customers, transporters and drivers.",
    sections: [
      {
        h: "For customers",
        p: [
          "Never pay any advance before the truck reaches your pickup point.",
          "Check that the truck number matches the one on the booking.",
          "Prefer transporters with reviews from real bookings and a verified badge.",
          "Get a lorry receipt (LR) before the truck leaves, and check the goods before signing at delivery.",
        ],
      },
      {
        h: "For transporters and drivers",
        p: [
          "Loads here are free. Never pay anyone “commission” or “token money” to get a load.",
          "Check the pickup address and the customer’s profile before sending a truck far away.",
          "Take a photo of the signed LR at delivery. It protects you in a dispute.",
        ],
      },
      {
        h: "For everyone",
        p: [
          "Never share your login code (OTP) with anyone, even if they say they are from Transport Exchange. We never ask for it.",
          "Keep talks and agreements in the app where you can. Records help us help you.",
          "Use the Report button on any listing, profile or message that looks wrong. The other person is not told who reported them.",
        ],
      },
      {
        h: "If something goes wrong",
        p: [
          "Open the booking and tap “Report a problem”, or write to us from the contact page.",
          "If you lost money to fraud, call 1930 at once; acting fast helps recover money.",
        ],
      },
    ],
  },
];

export const findLegalDoc = (slug: string) => LEGAL_DOCS.find((d) => d.slug === slug);
