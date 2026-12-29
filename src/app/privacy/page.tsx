import type { Metadata } from "next";
import PolicyPage, { Blank } from "@/components/PolicyPage";
import { pageMeta } from "@/lib/meta";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMeta(
  "Privacy and cookies",
  "What DASA collects through this website, why, and how to ask for it to be corrected or deleted.",
  "/privacy/"
);

// DRAFT for DASA to review. The facts below match how the site works today; if
// analytics, embeds, payments or email sending are added, update this page too.
export default function PrivacyPage() {
  return (
    <PolicyPage title="Privacy and cookies">
      <p>
        This website is run by the {site.trustName}. This page explains what we collect when you send us an enquiry, and
        what you can ask us to do with it.
      </p>

      <h2>What we collect</h2>
      <p>Only what you type into an enquiry form:</p>
      <ul>
        <li>your name, phone number and email address, so that we can reply;</li>
        <li>your message, and the event or type of enquiry it is about;</li>
        <li>
          anything optional you choose to add, such as your organisation, a WhatsApp number, preferred dates, the type of
          event or the number of people.
        </li>
      </ul>
      <p>Please don&apos;t include health, financial or other sensitive details in your message.</p>

      <h2>Why we use it</h2>
      <p>
        We use these details to answer your enquiry and, if you go ahead, to arrange your booking or visit. We ask for
        your agreement on the form before you send it. We don&apos;t sell your details or use them for advertising.
      </p>

      <h2>Who can see it</h2>
      <p>
        DASA staff who handle enquiries. Two companies also process data for us: Supabase stores the enquiries, and
        Cloudflare delivers the website and handles basic technical data such as IP addresses to keep it running and
        secure. Your details may be stored on servers outside India.
      </p>

      <h2>How long we keep it</h2>
      <p>
        We keep enquiries for <Blank>period to be decided by DASA</Blank> and then delete them, unless the law requires
        us to keep them longer.
      </p>

      <h2>Under 18</h2>
      <p>
        If you are under 18, please ask a parent, guardian or teacher to send the enquiry for you, using their own
        details.
      </p>

      <h2>Your choices</h2>
      <p>
        You can ask to see the details we hold about you, correct them, or have them deleted. You can also withdraw your
        agreement at any time. Write to <Blank>name and email of DASA&apos;s privacy contact</Blank>. If you are not
        happy with our reply, you may be able to complain to the Data Protection Board of India.
      </p>

      <h2 id="cookies">Cookies</h2>
      <p>
        The public pages of this website don&apos;t set advertising or tracking cookies, and we don&apos;t use visitor
        analytics. That is why there is no cookie banner. The staff login page keeps a sign-in record in the browser of
        the person who logs in.
      </p>

      <h2>Changes</h2>
      <p>
        If we change how we use your details, we will update this page. Last updated: <Blank>date approved by DASA</Blank>
        .
      </p>
    </PolicyPage>
  );
}
