import type { Metadata } from "next";
import { LEGAL_DATE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms and conditions",
  description: "What this website is and is not, and a note on the made up company on the home page.",
  alternates: { canonical: "/disclaimer" },
};

export default function Page() {
  return (
    <main className="v doc">
      <h1>Terms and conditions.</h1>
      <p className="meta">Last updated {LEGAL_DATE}</p>
      <h2>* About the ₹8 and ₹3</h2>
      <p>These describe a made up company with round numbers. Of every ₹100 it earns, ₹25 goes on gas, ₹67 on everything else and ₹8 is left. Gas then rises by 20%, and its own prices stay the same. It is an illustration, not a forecast and not the result of any real company.</p>
      <h2>Information only</h2>
      <p>Redstocks Technology LLP provides data and analytics for information only. Nothing on this website is investment advice, a research report, a recommendation, or an offer or solicitation to buy or sell any security or financial product.</p>
      <h2>Our status</h2>
      <p>Redstocks Technology LLP is not registered with the Securities and Exchange Board of India as an investment adviser, research analyst, portfolio manager or stock broker, and does not manage money for anyone. Contact from investors on this website relates only to investment in the company itself.</p>
      <h2>Research and illustrations</h2>
      <p>Our articles explain how the economy works. They give the writer&apos;s view on the day they were written and are not advice on any share. The worked example on the home page uses a made up company.</p>
      <h2>Forward looking statements</h2>
      <p>Statements about what Redstocks builds, aims to do or expects are based on our current plans and may change.</p>
      <h2>Third party data</h2>
      <p>We draw on public and third party sources. We work to keep information accurate and to record when it was published, but we do not guarantee that any information on this website is complete, current or free of error.</p>
      <h2>Your decisions</h2>
      <p>You are responsible for your own decisions. Please consult a SEBI registered professional before making any investment decision.</p>
      <h2>Limitation of liability</h2>
      <p>To the extent the law allows, Redstocks Technology LLP is not liable for any loss arising from the use of this website or reliance on its content.</p>
      <h2>Links</h2>
      <p>Links to other websites are for convenience. We are not responsible for their content.</p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of India, and the courts at Delhi have jurisdiction.</p>
      <h2>Picture credits</h2>
      <p>Factory photograph by Cinq1 on Unsplash. Fog filmed by Kelly on Pexels. Map pictures from NASA and Terrain Tiles.</p>
    </main>
  );
}
