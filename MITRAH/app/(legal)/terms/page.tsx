import LegalPageLayout, {
  type LegalSection,
} from "@/components/legal/LegalPageLayout";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service – Mitrah Career Labs",
  description:
    "Read the Terms of Service for Mitrah Career Labs. These terms govern your use of our platform, courses, and services.",
};

const LAST_UPDATED = "November 3, 2026";

const sections: LegalSection[] = [
  {
    id: "acceptance",
    title: "1. Acceptance of Terms",
    content: [
      'By accessing or using the Mitrah Career Labs platform (the "Platform"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to all of these Terms, you must not access or use the Platform.',
      "These Terms apply to all visitors, registered users, students, and any other person who accesses the Platform. We reserve the right to update or modify these Terms at any time. Continued use of the Platform after changes are posted constitutes your acceptance of the revised Terms.",
    ],
  },
  {
    id: "eligibility",
    title: "2. Eligibility",
    content: [
      "You must be at least 10 years of age to register for and use the Platform. By creating an account, you represent and warrant that you meet this age requirement.",
      "If you are registering on behalf of an organisation, you represent that you have the authority to bind that organisation to these Terms.",
    ],
  },
  {
    id: "accounts",
    title: "3. User Accounts",
    content: [
      "You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to notify us immediately at support@mitrahcareerlabs.com if you suspect any unauthorised use of your account.",
      "You agree to provide accurate, current, and complete information during registration and to keep this information up to date. Mitrah Career Labs reserves the right to suspend or terminate accounts that contain false or misleading information.",
      "Each account is for a single individual only. You must not share your account or transfer it to another person.",
    ],
  },
  {
    id: "platform-use",
    title: "4. Use of the Platform",
    content: [
      "Mitrah Career Labs grants you a limited, non-exclusive, non-transferable, and revocable licence to access and use the Platform for your personal, non-commercial educational purposes.",
      "You agree not to: (a) reproduce, distribute, or publicly display any content from the Platform without our prior written permission; (b) use the Platform for any unlawful purpose or in violation of any applicable law; (c) attempt to gain unauthorised access to any part of the Platform or its related systems; (d) upload or transmit viruses, malware, or any other harmful code; (e) engage in any conduct that restricts or inhibits other users' enjoyment of the Platform; (f) scrape, crawl, or data-mine any content from the Platform.",
    ],
  },
  {
    id: "courses",
    title: "5. Courses and Enrolment",
    content: [
      "Enrolment in courses is subject to availability and, where applicable, administrator approval. Mitrah Career Labs reserves the right to accept, reject, or cancel any enrolment at its discretion.",
      "Course content is provided for educational purposes only. Completion of a course does not guarantee employment, certification by a third party, or any specific outcome.",
      "We may update, modify, or discontinue course content at any time without prior notice. We will endeavour to notify enrolled students of significant changes to courses they are actively pursuing.",
    ],
  },
  {
    id: "intellectual-property",
    title: "6. Intellectual Property",
    content: [
      "All content on the Platform, including but not limited to text, graphics, logos, images, audio clips, video clips, course materials, and software, is the property of Mitrah Career Labs or its content suppliers and is protected by applicable intellectual property laws.",
      "You may not copy, reproduce, republish, upload, post, transmit, or distribute any content from the Platform in any form without our express written permission.",
      "Any feedback, suggestions, or ideas you provide to Mitrah Career Labs may be used by us without obligation to you, and you assign all rights in such feedback to Mitrah Career Labs.",
    ],
  },
  {
    id: "user-content",
    title: "7. User-Generated Content",
    content: [
      'You may have the opportunity to submit content such as forum posts, project submissions, or profile information ("User Content"). By submitting User Content, you grant Mitrah Career Labs a worldwide, non-exclusive, royalty-free licence to use, reproduce, modify, and display that content in connection with the Platform.',
      "You represent that you own or have the necessary rights to all User Content you submit, and that it does not infringe the rights of any third party.",
      "Mitrah Career Labs reserves the right to remove any User Content that we deem, in our sole discretion, to violate these Terms or be otherwise objectionable.",
    ],
  },
  {
    id: "privacy",
    title: "8. Privacy",
    content: [
      "Your use of the Platform is also governed by our Privacy Policy, which is incorporated into these Terms by reference. Please read our Privacy Policy carefully to understand our practices.",
    ],
  },
  {
    id: "disclaimers",
    title: "9. Disclaimers",
    content: [
      'The Platform and all content are provided on an "as is" and "as available" basis without warranties of any kind, either express or implied, including but not limited to implied warranties of merchantability, fitness for a particular purpose, and non-infringement.',
      "Mitrah Career Labs does not warrant that the Platform will be uninterrupted, error-free, or free of viruses or other harmful components. We do not warrant the accuracy, completeness, or usefulness of any information on the Platform.",
    ],
  },
  {
    id: "liability",
    title: "10. Limitation of Liability",
    content: [
      "To the fullest extent permitted by applicable law, Mitrah Career Labs and its officers, directors, employees, agents, and partners shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, data, or goodwill, arising from your use of or inability to use the Platform.",
      "Our total aggregate liability to you for any claims arising out of or relating to these Terms or the Platform shall not exceed the amount you paid to Mitrah Career Labs in the twelve months preceding the claim.",
    ],
  },
  {
    id: "termination",
    title: "11. Termination",
    content: [
      "Mitrah Career Labs may suspend or terminate your account and access to the Platform at any time, with or without cause or notice, including for violation of these Terms.",
      "You may terminate your account at any time by contacting us at support@mitrahcareerlabs.com. Termination does not relieve you of any obligations incurred prior to the date of termination.",
      "Upon termination, all licences granted to you under these Terms will immediately cease.",
    ],
  },
  {
    id: "governing-law",
    title: "12. Governing Law and Dispute Resolution",
    content: [
      "These Terms shall be governed by and construed in accordance with the laws of India, without regard to conflict-of-law principles.",
      "Any disputes arising out of or in connection with these Terms shall first be attempted to be resolved through good-faith negotiation. If unresolved within 30 days, disputes shall be subject to the exclusive jurisdiction of the courts located in India.",
    ],
  },
  {
    id: "contact",
    title: "13. Contact Us",
    content: [
      "If you have any questions about these Terms, please contact us at:",
      "Mitrah Career Labs\nEmail: support@mitrahcareerlabs.com",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalPageLayout
      activePage="terms"
      badgeLabel="Legal Agreement"
      title="Terms of Service"
      subtitle="Please read these Terms of Service carefully before using the Mitrah Career Labs platform. By accessing or using our services, you agree to be bound by these terms."
      lastUpdated={LAST_UPDATED}
      sections={sections}
    />
  );
}
