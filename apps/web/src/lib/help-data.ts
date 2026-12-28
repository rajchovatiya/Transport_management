import type { FaqItem } from "@/components/public/faq";

// ─── Help centre questions (S-13). In M6 these come from the admin CMS. ───

export type HelpTopic = { id: string; title: string; items: FaqItem[] };

export const HELP_TOPICS: HelpTopic[] = [
  {
    id: "start",
    title: "Getting started",
    items: [
      {
        q: "What is Transport Exchange?",
        a: "A free website that connects people who send goods with transport agencies and truck drivers across India. You find each other here and deal directly.",
      },
      {
        q: "How do I sign up?",
        a: "Tap “Log in”, enter your mobile number and the 6-digit code we send by SMS. Then choose: I send goods, I run a transport agency, or I drive my own truck.",
      },
      {
        q: "Does it cost anything?",
        a: "No. Searching, posting, enquiries, quotes and booking tools are free during launch. Payment for a trip goes directly to the transporter.",
      },
      {
        q: "Which languages are available?",
        a: "English now. Hindi is planned first, then Gujarati.",
      },
    ],
  },
  {
    id: "customers",
    title: "Sending goods",
    items: [
      {
        q: "How do I find a truck?",
        a: "Enter the pickup city, drop city, date and weight on the home page. You see trucks going that way, trucks passing your city, and regular routes.",
      },
      {
        q: "Why does a truck to another city show in my results?",
        a: "Some trucks pass your city on the way, or the transporter is happy to drive a little extra. We show how many km extra it is.",
      },
      {
        q: "Should I post a load or contact trucks myself?",
        a: "Both work. Posting a load lets transporters on your route send you prices, so you can compare.",
      },
      {
        q: "How do I accept a quote?",
        a: "Open your load, compare the quotes and tap “Accept quote”. A booking is created and the transporter is told at once.",
      },
      {
        q: "How do I know where my goods are?",
        a: "The booking page shows each step: truck assigned, loaded, on the way, delivered. You also get a message at each step.",
      },
    ],
  },
  {
    id: "transporters",
    title: "Transport agencies",
    items: [
      {
        q: "How do I post an empty truck?",
        a: "Tap “Post a truck”, choose the truck, where it is, where it can go and from which date. It takes about a minute.",
      },
      {
        q: "What is a regular route?",
        a: "A route you run every week, like Rajkot → Delhi every Monday and Thursday. Publish it once and it stays live.",
      },
      {
        q: "Why do I need to confirm my truck is still free?",
        a: "So customers only see trucks that are really available. Posts not confirmed for 3 days are hidden. One tap keeps them live.",
      },
      {
        q: "Can I add my team?",
        a: "Yes. Go to Team, invite people by mobile number and choose Manager or Staff. Each person has their own login.",
      },
      {
        q: "How do I print the lorry receipt (LR)?",
        a: "Open the booking after the goods are loaded and tap “Print LR”. You can print it or save it as a PDF.",
      },
    ],
  },
  {
    id: "drivers",
    title: "Truck drivers",
    items: [
      {
        q: "How do I find a load for my way home?",
        a: "Set your home city in your profile. In Find loads choose “On my way home” to see loads between where you are and home.",
      },
      {
        q: "How do I update a trip?",
        a: "Open Current trip and tap the big button for each step: reached pickup, loaded, started, reached, delivered.",
      },
      {
        q: "Why must I take a delivery photo?",
        a: "A photo of the signed LR proves the goods were delivered. It protects you if there is a dispute later.",
      },
    ],
  },
  {
    id: "safety",
    title: "Payments and safety",
    items: [
      {
        q: "Do you take payments?",
        a: "No. Customers pay transporters directly. We keep a record of the agreed price and advance so both sides can see it.",
      },
      {
        q: "When should I pay an advance?",
        a: "Never before the truck reaches your pickup point and you have checked the truck number.",
      },
      {
        q: "Someone asked me for money to get a load. What do I do?",
        a: "Do not pay. Loads here are free. Tap “Report” on their profile or message. If you already lost money, also call the cyber helpline 1930.",
      },
      {
        q: "Goods were damaged. What now?",
        a: "Open the booking and tap “Report a problem”. Our team talks to both sides and helps you settle it. Add photos and amounts if you can.",
      },
    ],
  },
  {
    id: "account",
    title: "Account and privacy",
    items: [
      {
        q: "Who can see my phone number?",
        a: "Only logged-in users, and you can turn that off in Settings → Privacy. Then people can only send you an enquiry.",
      },
      {
        q: "How do I change my mobile number?",
        a: "In Settings → Account. We send a code to the new number to confirm it.",
      },
      {
        q: "How do I delete my account?",
        a: "Settings → Privacy & security → Delete account. Your profile is hidden at once and deleted after 7 days, unless you log in again and stop it.",
      },
      {
        q: "Can I download my data?",
        a: "Yes. Settings → Privacy & security → Download my data. We send a link within 48 hours.",
      },
    ],
  },
];
