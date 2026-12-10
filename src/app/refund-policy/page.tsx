import Link from "next/link";
import { COMPANY, REFUND_WINDOW_DAYS } from "@/lib/company";
import { LegalPage, Section, List, linkCls } from "../LegalPage";

export const metadata = { title: "Refund Policy — IRONMAX" };

export default function RefundPolicyPage() {
  return (
    <LegalPage
      title="Refund Policy"
      intro={
        <p>
          This policy applies to Points bought from {COMPANY.legalName}, a company registered in the
          Republic of Lithuania (registration No. {COMPANY.registerCode}). It forms part of our{" "}
          <Link href="/terms" className={linkCls}>Terms of Service</Link>.
        </p>
      }
    >
      <Section title="1. Your statutory right of withdrawal">
        <p>
          When you ask us to credit Points immediately, you agree that delivery starts at once, and you
          confirm that you lose your statutory 14-day right of withdrawal (Article 16(m), Directive
          2011/83/EU).
        </p>
      </Section>

      <Section title="2. Goodwill refunds">
        <p>
          Separately, as a goodwill policy that doesn&apos;t affect your legal rights, we refund purchases
          under these rules:
        </p>
        <List>
          <li><strong>No rounds played since the purchase.</strong> You can get a refund for a purchase within {REFUND_WINDOW_DAYS} days if you have not played any game round since that purchase was credited.</li>
          <li><strong>Points won in games are never refundable.</strong> Free Points, including the welcome Points, are never refundable either.</li>
          <li><strong>Balance must cover it.</strong> We refund the price you paid and take that number of Points off your balance. If your balance is lower than that amount, the purchase is no longer refundable.</li>
          <li><strong>Points not delivered.</strong> If you were charged but the Points were not credited and we cannot credit them, you get a full refund.</li>
          <li><strong>Duplicate or wrong charge.</strong> If you were charged twice or charged an amount different from the order summary, the extra amount is refunded in full.</li>
          <li><strong>Account closure.</strong> When an account is closed — by you or by us — purchases that qualify under these rules are refunded automatically, except where we close the account because of fraud or a reversed payment.</li>
          <li><strong>Where the law requires it.</strong> Nothing in this policy limits your mandatory rights as a consumer.</li>
        </List>
        <p>Points are never exchanged for cash.</p>
      </Section>

      <Section title="3. How to request a refund">
        <p>
          Email <a href={`mailto:${COMPANY.email}`} className={linkCls}>{COMPANY.email}</a> or use the{" "}
          <Link href="/contact" className={linkCls}>Contact page</Link>, giving your account email, the
          payment date, the amount and the reason. We confirm receipt and give you a decision within 3
          business days.
        </p>
      </Section>

      <Section title="4. How and when refunds are paid">
        <List>
          <li>Approved refunds go back to the card used for the original payment, in euro (EUR). We do not refund to a different card, account or person.</li>
          <li>We send the refund within 5 business days of approval. Your bank usually shows it within 5–10 business days after that.</li>
          <li>The refunded Points are removed from your balance.</li>
        </List>
      </Section>

      <Section title="5. Chargebacks">
        <p>
          Please contact us before disputing a payment with your bank — most issues are solved faster
          that way. How we handle chargebacks is described in Section 11 of the{" "}
          <Link href="/terms" className={linkCls}>Terms of Service</Link>.
        </p>
      </Section>
    </LegalPage>
  );
}
