import Link from "next/link";
import { COMPANY, MIN_AGE, PRICING, PROHIBITED_COUNTRIES, REFUND_WINDOW_DAYS, WELCOME_POINTS } from "@/lib/company";
import { LegalPage, Section, List, linkCls } from "../LegalPage";

export const metadata = { title: "Terms of Service — IRONMAX" };

export default function TermsPage() {
  const operator = <strong>{COMPANY.legalName}</strong>;
  return (
    <LegalPage title="Terms of Service">
      <Section title="1. About IRONMAX and the operator">
        <p>
          IRONMAX is a social casino: an entertainment platform where you play casino-style games with
          Points. The platform is operated by {operator}, a private limited company registered in the
          Republic of Lithuania under registration No. {COMPANY.registerCode}, with its registered
          address at {COMPANY.address}, Lithuania, email{" "}
          <a href={`mailto:${COMPANY.email}`} className={linkCls}>{COMPANY.email}</a> (&quot;we&quot;,
          &quot;us&quot;, the &quot;Company&quot;).
        </p>
        <p>
          <strong>IRONMAX is not a gambling service.</strong> Points have no cash value and can never be
          withdrawn, redeemed, exchanged or cashed out, whatever the balance. You cannot win money or
          anything of monetary value. What you pay for is the entertainment of playing.
        </p>
        <p>
          By creating an account or buying Points you agree to these Terms, our{" "}
          <Link href="/privacy" className={linkCls}>Privacy Policy</Link>,{" "}
          <Link href="/refund-policy" className={linkCls}>Refund Policy</Link> and{" "}
          <Link href="/delivery-policy" className={linkCls}>Delivery Policy</Link>. If you do not agree,
          do not use IRONMAX.
        </p>
      </Section>

      <Section title="2. Eligibility and prohibited countries">
        <p>
          You must be at least {MIN_AGE} years old, or the age of majority in your country if higher. You
          confirm that using IRONMAX is lawful where you live and that the information you give us is
          accurate. We may ask for proof of age or identity and may restrict accounts that cannot be
          verified.
        </p>
        <p>IRONMAX is not available to residents of, or people located in:</p>
        <List>
          {PROHIBITED_COUNTRIES.map((c) => <li key={c}>{c};</li>)}
          <li>any other country or territory subject to comprehensive EU, UN or US sanctions, or where social casino games or the purchase of virtual currency for them is prohibited.</li>
        </List>
        <p>Accounts opened from these locations, including through a VPN, may be closed and purchases refunded.</p>
      </Section>

      <Section title="3. Accounts">
        <p>
          One account per person. Keep your login details confidential; you are responsible for activity
          on your account. Tell us immediately if you suspect unauthorised access.
        </p>
      </Section>

      <Section title="4. Points, prices and payments">
        <List>
          <li>Points are sold at a fixed rate of {PRICING.pointsPerEur} Points = €1.00. Current prices are on the <Link href="/pricing" className={linkCls}>Pricing page</Link> and the total is shown in the order summary before you pay.</li>
          <li><strong>Accepted currency:</strong> euro (EUR) only. Your bank may charge conversion fees if your card is in another currency.</li>
          <li><strong>Payment methods:</strong> Visa and Mastercard credit and debit cards, and any other method shown at checkout. Payments are processed by PayNet Easy on a PCI DSS compliant payment page and are authenticated with 3-D Secure.</li>
          <li>Your card statement shows &quot;{COMPANY.legalName}&quot;.</li>
          <li><strong>Free Points:</strong> every new account receives {WELCOME_POINTS} free welcome Points, and we may give other free Points from time to time. Free Points have no cash value and are never refundable.</li>
          <li>Points are not money, electronic money, cryptocurrency, a deposit or stored value. They cannot be transferred, sold or traded between users and can be used only to play games on IRONMAX.</li>
          <li>Buying Points does not open a bank, payment or e-money account with the Company.</li>
          <li>Points may not be bought or used for resale, money transmission, arbitrage or any other commercial purpose.</li>
        </List>
      </Section>

      <Section title="5. Delivery of Points">
        <p>
          Points are credited to your account automatically, normally within seconds and at most within
          30 minutes of the payment being confirmed. Details are in the{" "}
          <Link href="/delivery-policy" className={linkCls}>Delivery Policy</Link>.
        </p>
      </Section>

      <Section title="6. Right of withdrawal and refunds">
        <p>
          <strong>Right of withdrawal.</strong> When you ask us to credit Points immediately, you agree
          that delivery starts at once, and you confirm that you lose your statutory 14-day right of
          withdrawal (Article 16(m), Directive 2011/83/EU).
        </p>
        <p>
          <strong>Goodwill refunds.</strong> Separately, as a goodwill policy that doesn&apos;t affect your
          legal rights, we refund purchases under the rules below and in the{" "}
          <Link href="/refund-policy" className={linkCls}>Refund Policy</Link>:
        </p>
        <List>
          <li>You can get a refund for a purchase within {REFUND_WINDOW_DAYS} days if you have not played any game round since that purchase was credited.</li>
          <li>Points won in games are never refundable. Free Points are never refundable.</li>
          <li>We refund the price you paid and take that number of Points off your balance. If your balance is lower than that amount, the purchase is no longer refundable.</li>
          <li>Points that were not delivered, and duplicate or incorrect charges, are always refunded in full.</li>
          <li>Refunds are paid to the original card within 5 business days of approval.</li>
        </List>
      </Section>

      <Section title="7. Games and fair play">
        <p>
          Each game round costs the number of Points you choose and may award more Points according to
          the rules and paytable shown in the game. Rounds only ever award Points. Round results are
          generated from a server seed and a client seed combined with HMAC-SHA256, so they can be
          verified afterwards. Trying to exploit, probe or manipulate the random number generation or
          game logic breaches these Terms.
        </p>
      </Section>

      <Section title="8. Prohibited conduct">
        <p>You agree not to:</p>
        <List>
          <li>create or control several accounts, or use someone else&apos;s account;</li>
          <li>use bots, scripts or other automation;</li>
          <li>exploit bugs instead of reporting them;</li>
          <li>use IRONMAX for money laundering, fraud or any unlawful purpose;</li>
          <li>reverse-engineer, decompile or scrape the platform;</li>
          <li>interfere with the platform&apos;s operation or security;</li>
          <li>misrepresent your identity, age, location or payment details.</li>
        </List>
      </Section>

      <Section title="9. Intellectual property">
        <p>
          All software, graphics, game designs, text and logos on IRONMAX belong to or are licensed to the
          Company. You get a personal, non-transferable licence to use IRONMAX for your own entertainment.
        </p>
      </Section>

      <Section title="10. Liability">
        <p>
          IRONMAX is provided &quot;as is&quot;. To the extent permitted by law, the Company is not liable
          for indirect or consequential loss, or for loss of Points caused by your misuse of the platform.
          Nothing in these Terms limits liability that cannot be excluded by law, or your mandatory rights
          as a consumer.
        </p>
      </Section>

      <Section title="11. Failed payments, non-delivery and chargebacks">
        <List>
          <li><strong>Payment not completed:</strong> if a payment is declined, cancelled or fails 3-D Secure, no Points are credited and nothing is owed.</li>
          <li><strong>Points not delivered:</strong> if you were charged but did not receive your Points, we credit them or refund you in full, as set out in the Refund Policy.</li>
          <li><strong>Payment reversed later:</strong> if a payment is reversed, we remove the Points from that payment. If they have already been used, your balance is set to zero and new purchases are paused until the dispute with your bank is resolved.</li>
          <li><strong>Chargebacks:</strong> please contact us first — we try to resolve every complaint within 3 business days. When a chargeback is opened we may suspend the account while we answer it with the card issuer. A chargeback filed without first contacting us, or found to be unjustified, may lead to account closure. Accounts with justified chargebacks are not penalised.</li>
        </List>
      </Section>

      <Section title="12. Suspension and closing your account">
        <p>
          <strong>Closing by you:</strong> you can close your account at any time in{" "}
          <Link href="/account" className={linkCls}>My account</Link> → Settings → Close account, or by
          emailing us. Before you confirm, we show how many Points you have: unused Points are lost when you
          close your account. Any purchase that qualifies under the Refund Policy is refunded
          automatically — you do not need to ask.
        </p>
        <p>
          <strong>Closing by us:</strong> we may close an account for any reason by giving you at least 30
          days&apos; notice by email. During that period you can still use your Points, and when the account
          closes we automatically refund purchases that qualify under the Refund Policy. We may suspend or
          close an account immediately, without notice, if we reasonably suspect fraud, abuse, a breach of
          these Terms, use from a prohibited country, or if the law or our payment provider requires it. If
          we close your account without notice, we refund purchases that qualify under the Refund Policy,
          except where the closure is due to fraud or a reversed payment.
        </p>
      </Section>

      <Section title="13. Governing law and disputes">
        <p>
          These Terms are governed by the laws of the Republic of Lithuania. If you are a consumer, you
          keep the protection of the mandatory laws of your country of residence. Please contact us first
          with any complaint; we reply within 14 days. Consumers may also turn to the State Consumer Rights
          Protection Authority of Lithuania (Valstybinė vartotojų teisių apsaugos tarnyba, www.vvtat.lt)
          for out-of-court dispute resolution. Disputes that cannot be settled go to the competent courts
          of the Republic of Lithuania, without affecting a consumer&apos;s right to sue in their home
          country.
        </p>
      </Section>

      <Section title="14. Changes to these Terms">
        <p>
          We may update these Terms. Material changes are announced by email or on the website at least 14
          days in advance and are shown by a new &quot;Last updated&quot; date. Changes never apply to
          purchases made before they take effect.
        </p>
      </Section>

      <Section title="15. Contact">
        <p>
          {COMPANY.legalName}, {COMPANY.address}, Lithuania. Email:{" "}
          <a href={`mailto:${COMPANY.email}`} className={linkCls}>{COMPANY.email}</a>. Support hours:{" "}
          {COMPANY.supportHours}. You can also use the <Link href="/contact" className={linkCls}>Contact page</Link>.
        </p>
      </Section>
    </LegalPage>
  );
}
