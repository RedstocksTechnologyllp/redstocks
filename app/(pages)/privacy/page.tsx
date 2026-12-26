import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_DATE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What we collect through this website, why, and the choices you have.",
  alternates: { canonical: "/privacy" },
};

export default function Page() {
  return (
    <main className="v doc">
      <h1>Privacy policy.</h1>
      <p className="meta">Last updated {LEGAL_DATE}</p>
      <p>Redstocks Technology LLP (&quot;Redstocks&quot;, &quot;we&quot;, &quot;us&quot;) runs redstockstechnology.com. This policy explains what personal data we collect through this website, why, and the choices you have. We follow India&apos;s Digital Personal Data Protection Act, 2023 and the rules made under it.</p>
      <h2>What we collect</h2>
      <ul>
        <li>Information you give us in our forms: your name, email address, company, what it does, its size, your background, whether you would like our deck, and your message.</li>
        <li>Basic, anonymous usage data: pages viewed, referring site, country, device type and browser. This is collected by Vercel Web Analytics without cookies and without identifying you.</li>
      </ul>
      <p>We do not use advertising cookies or tracking pixels, and we do not build profiles of visitors.</p>
      <h2>Why we collect it</h2>
      <ul>
        <li>To reply to your enquiry and continue the conversation you started.</li>
        <li>To send you material you asked for, such as our deck.</li>
        <li>To understand, in aggregate, which pages are useful so we can improve the site.</li>
      </ul>
      <p>We rely on your consent, given when you submit a form, for the first two purposes, and on our legitimate use of anonymous statistics for the third.</p>
      <h2>Who processes it for us</h2>
      <ul>
        <li>Formspree receives and delivers form submissions to us.</li>
        <li>Vercel hosts the website and provides anonymous analytics.</li>
      </ul>
      <p>These providers may store data on servers outside India. They process it only to provide their service to us. We do not sell, rent or trade your personal data, and we do not share it with anyone else unless the law requires us to.</p>
      <h2>How long we keep it</h2>
      <p>We keep enquiry details for as long as the conversation is active and for up to 24 months after our last contact, unless you ask us to delete them sooner or the law requires us to keep them longer.</p>
      <h2>Your rights</h2>
      <p>You can ask us to access, correct or erase your personal data, or withdraw your consent, at any time. Withdrawing consent does not affect anything we did before you withdrew it. To make a request, use the form on our <Link href="/contact">Get in touch page</Link> and write &quot;Privacy request&quot; in your message. We will respond within 30 days. If you are not satisfied with our response, you may complain to the Data Protection Board of India.</p>
      <h2>Security</h2>
      <p>Data sent through this website is encrypted in transit. Access to enquiries is limited to the Redstocks founders.</p>
      <h2>Children</h2>
      <p>This website is not meant for anyone under 18, and we do not knowingly collect their data.</p>
      <h2>Changes</h2>
      <p>We may update this policy. The date at the top shows when it last changed.</p>
      <h2>Contact</h2>
      <p>Redstocks Technology LLP, Delhi, India. Reach us through the form on our Get in touch page.</p>
    </main>
  );
}
