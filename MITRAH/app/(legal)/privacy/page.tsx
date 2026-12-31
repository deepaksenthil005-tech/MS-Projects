import LegalPageLayout, {
  type LegalSection,
} from "@/components/legal/LegalPageLayout";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy – Mitrah Career Labs",
  description:
    "Learn how Mitrah Career Labs collects, uses, and protects your personal information when you use our platform.",
};

const LAST_UPDATED = "November 3, 2026";

const sections: LegalSection[] = [
  {
    id: "introduction",
    title: "1. Introduction",
    content: [
      'Mitrah Career Labs ("we", "our", or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your personal information when you visit and use the Mitrah Career Labs platform ("Platform").',
      "By using the Platform, you consent to the data practices described in this Privacy Policy. If you do not agree with the terms of this Privacy Policy, please do not use the Platform.",
    ],
  },
  {
    id: "information-we-collect",
    title: "2. Information We Collect",
    subsections: [
      {
        heading: "2.1 Information You Provide Directly",
        items: [
          "Account registration details — full name, email address, phone number, date of birth, gender, address, and educational qualification.",
          "Profile information you choose to add, such as a profile picture or bio.",
          "Communications you send us, including support requests and feedback.",
          "Course enrolment and submission data, including assignments and assessments.",
        ],
      },
      {
        heading: "2.2 Information Collected Automatically",
        items: [
          "Log data — IP address, browser type and version, pages visited, time and date of visits, and referring URLs.",
          "Device information — device type, operating system, and unique device identifiers.",
          "Usage data — features used, courses accessed, time spent on the Platform, and interaction patterns.",
          "Cookies and similar tracking technologies (see Section 7 for details).",
        ],
      },
      {
        heading: "2.3 Information from Third Parties",
        items: [
          "If you choose to sign in using a third-party service (such as Google), we receive basic profile information from that service as permitted by your privacy settings there.",
          "We may receive information from our analytics or marketing partners in aggregated, anonymised form.",
        ],
      },
    ],
  },
  {
    id: "how-we-use",
    title: "3. How We Use Your Information",
    content: ["We use the information we collect for the following purposes:"],
    list: [
      "To create and manage your account and provide access to the Platform.",
      "To process enrolments and deliver course content, materials, and assessments.",
      "To communicate with you about your account, courses, and important updates.",
      "To send administrative messages, security alerts, and support responses.",
      "To personalise your learning experience and recommend relevant content.",
      "To analyse Platform usage and improve our services, features, and content.",
      "To detect, investigate, and prevent fraudulent transactions, abuse, and other harmful activities.",
      "To comply with legal obligations and enforce our Terms of Service.",
      "To send promotional communications about new courses and features, where you have opted in to receive them.",
    ],
  },
  {
    id: "sharing",
    title: "4. How We Share Your Information",
    content: [
      "We do not sell, trade, or rent your personal information to third parties. We may share your information only in the following circumstances:",
    ],
    subsections: [
      {
        heading: "4.1 Service Providers",
        items: [
          "We may share information with trusted third-party service providers who assist us in operating the Platform, such as cloud hosting, email delivery, payment processing, and analytics providers. These providers are contractually bound to keep your information confidential and use it only to provide services to us.",
        ],
      },
      {
        heading: "4.2 Legal Requirements",
        items: [
          "We may disclose your information if required to do so by law or in response to valid requests by public authorities (e.g., a court order or government agency).",
        ],
      },
      {
        heading: "4.3 Business Transfers",
        items: [
          "If Mitrah Career Labs is involved in a merger, acquisition, or asset sale, your information may be transferred. We will provide notice before your information is transferred and becomes subject to a different privacy policy.",
        ],
      },
      {
        heading: "4.4 With Your Consent",
        items: [
          "We may share your information with third parties when you have given us explicit consent to do so.",
        ],
      },
    ],
  },
  {
    id: "data-retention",
    title: "5. Data Retention",
    content: [
      "We retain your personal information for as long as your account is active or as needed to provide services. We will retain and use your information as necessary to comply with our legal obligations, resolve disputes, and enforce our agreements.",
      "When you request deletion of your account, we will delete or anonymise your personal information within 30 days, except where we are required by law to retain it for a longer period.",
    ],
  },
  {
    id: "security",
    title: "6. Data Security",
    content: [
      "We implement appropriate technical and organisational measures to protect your personal information against unauthorised access, alteration, disclosure, or destruction. These measures include encrypted data transmission (HTTPS/TLS), hashed password storage, role-based access controls, and regular security assessments.",
      "However, no method of transmission over the internet or electronic storage is 100% secure. While we strive to use commercially acceptable means to protect your information, we cannot guarantee its absolute security. You are responsible for keeping your account credentials confidential.",
    ],
  },
  {
    id: "cookies",
    title: "7. Cookies and Tracking Technologies",
    content: [
      "We use cookies and similar tracking technologies to operate and improve the Platform. Cookies are small data files stored on your device.",
    ],
    subsections: [
      {
        heading: "Types of cookies we use:",
        items: [
          "Essential cookies — necessary for the Platform to function correctly, such as authentication tokens and session management.",
          "Analytics cookies — help us understand how users interact with the Platform so we can improve it.",
          "Preference cookies — remember your settings and personalisation choices.",
        ],
      },
    ],
    trailingContent: [
      "You can control and manage cookies through your browser settings. Disabling essential cookies may affect the functionality of the Platform.",
    ],
  },
  {
    id: "your-rights",
    title: "8. Your Rights",
    content: [
      "Depending on your location, you may have certain rights regarding your personal information, including:",
    ],
    list: [
      "Access — the right to request a copy of the personal information we hold about you.",
      "Correction — the right to request correction of inaccurate or incomplete information.",
      "Deletion — the right to request deletion of your personal information, subject to legal obligations.",
      "Portability — the right to receive your data in a structured, machine-readable format.",
      "Objection — the right to object to processing of your personal information for direct marketing.",
      "Withdrawal of consent — where processing is based on consent, you may withdraw it at any time.",
    ],
    trailingContent: [
      "To exercise any of these rights, please contact us at support@mitrahcareerlabs.com. We will respond to your request within 30 days.",
    ],
  },
  {
    id: "children",
    title: "9. Children's Privacy",
    content: [
      "Our Platform is intended for users who are at least 10 years of age. We do not knowingly collect personal information from children under 10. If you are a parent or guardian and believe your child has provided us with personal information without your consent, please contact us and we will promptly delete that information.",
    ],
  },
  {
    id: "third-party-links",
    title: "10. Third-Party Links",
    content: [
      "The Platform may contain links to third-party websites or services. We are not responsible for the privacy practices or content of those third parties. We encourage you to review the privacy policies of any third-party sites you visit.",
    ],
  },
  {
    id: "changes",
    title: "11. Changes to This Privacy Policy",
    content: [
      'We may update this Privacy Policy from time to time. We will notify you of any significant changes by posting the new policy on this page and updating the "Last updated" date. For material changes, we will also send a notification to the email address associated with your account.',
      "Your continued use of the Platform after the changes take effect constitutes your acceptance of the revised Privacy Policy.",
    ],
  },
  {
    id: "contact",
    title: "12. Contact Us",
    content: [
      "If you have any questions, concerns, or requests regarding this Privacy Policy or our data practices, please contact us:",
      "Mitrah Career Labs\nEmail: support@mitrahcareerlabs.com",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalPageLayout
      activePage="privacy"
      badgeLabel="Privacy & Data Protection"
      title="Privacy Policy"
      subtitle="Your privacy matters to us. This policy explains what information we collect, why we collect it, how we use it, and the choices you have over your data."
      lastUpdated={LAST_UPDATED}
      sections={sections}
      highlight={{
        title: "Our commitment to you",
        description:
          "We never sell your personal data. We collect only what is needed to provide and improve our services, and we give you control over your information.",
      }}
    />
  );
}
