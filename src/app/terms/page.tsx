import type { Metadata } from "next";
import PolicyPage from "@/components/PolicyPage";
import { pageMeta } from "@/lib/meta";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMeta("Terms of use", "The terms for using the DASA website.", "/terms/");

// DRAFT for DASA to review.
export default function TermsPage() {
  return (
    <PolicyPage title="Terms of use">
      <p>These terms cover the use of this website, which is run by the {site.trustName}.</p>

      <h2>Event information</h2>
      <p>
        We try to keep dates, times and other details correct, but events can change or be cancelled. Please check the
        event page again before you travel.
      </p>

      <h2>Events by hirers</h2>
      <p>
        Some events are organised by people or groups who hire DASA&apos;s spaces. These are marked &ldquo;Events by
        hirers&rdquo;. The organiser is responsible for the event, including tickets, refunds, entry and music licences.
      </p>

      <h2>Enquiries are not bookings</h2>
      <p>
        Sending an enquiry doesn&apos;t reserve a space or a seat. A booking is confirmed only when DASA confirms it in
        writing. This website doesn&apos;t take payments.
      </p>

      <h2>Text and photographs</h2>
      <p>
        Please don&apos;t copy the text, logos or photographs on this website without permission. Some photographs are
        from Unsplash and belong to their photographers. The Nandan Nilekani Philanthropies logo belongs to its owner.
      </p>

      <h2>Links</h2>
      <p>Event pages may link to other websites, such as ticket sellers. We don&apos;t control those websites.</p>

      <h2>Law</h2>
      <p>These terms are governed by the laws of India.</p>
    </PolicyPage>
  );
}
