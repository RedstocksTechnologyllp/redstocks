import type { Metadata } from "next";
import { ContactForms } from "@/components/ContactForms";

export const metadata: Metadata = {
  title: "Get in touch",
  description: "Your message comes to the three founders of Redstocks, not to a sales team.",
  alternates: { canonical: "/contact" },
};

export default function Page() {
  return (
    <main className="v contact">
      <h1>Get in touch.</h1>
      <ContactForms />
    </main>
  );
}
