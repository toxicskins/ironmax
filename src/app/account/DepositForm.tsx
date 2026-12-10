"use client";
import { useState } from "react";
import Link from "next/link";
import { PaymentBadges } from "../PaymentBadges";

type Billing = {
  firstName: string; lastName: string;
  street: string; city: string; postalCode: string; country: string;
  phone: string;
};

type PaymentMethod = {
  id: string;
  name: string;
  imageUrl: string;
};

const EMPTY_BILLING: Billing = {
  firstName: "", lastName: "",
  street: "", city: "", postalCode: "", country: "",
  phone: "",
};

// EU member states + UK — the digital-goods withdrawal waiver checkbox is a consumer-rights
// disclosure required only in these jurisdictions, so it's shown conditionally on this set.
const EU_UK_COUNTRIES = new Set([
  "Austria", "Belgium", "Bulgaria", "Croatia", "Cyprus", "Czechia", "Denmark", "Estonia",
  "Finland", "France", "Germany", "Greece", "Hungary", "Ireland", "Italy", "Latvia",
  "Lithuania", "Luxembourg", "Malta", "Netherlands", "Poland", "Portugal", "Romania",
  "Slovakia", "Slovenia", "Spain", "Sweden", "United Kingdom",
]);

const OTHER_COUNTRIES = [
  "United States", "Canada", "Australia", "Switzerland", "Norway", "Ukraine", "Turkey",
  "Brazil", "Mexico", "Japan", "South Korea", "India", "Other",
];

const COUNTRIES = [...EU_UK_COUNTRIES, ...OTHER_COUNTRIES];

export function DepositForm({
  profileFirstName,
  profileLastName,
  paymentMethods,
}: {
  profileFirstName?: string;
  profileLastName?: string;
  paymentMethods: PaymentMethod[];
}) {
  const [amount, setAmount] = useState(10);
  const [step, setStep] = useState<"amount" | "checkout">("amount");
  const [paymentMethodId, setPaymentMethodId] = useState(paymentMethods[0]?.id ?? "");
  const [billing, setBilling] = useState<Billing>({
    ...EMPTY_BILLING,
    firstName: profileFirstName ?? "",
    lastName: profileLastName ?? "",
  });
  const [agreed, setAgreed] = useState(false);
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const points = amount * 100;
  const requiresWaiver = EU_UK_COUNTRIES.has(billing.country);
  const billingComplete = Object.values(billing).every((v) => v.trim().length > 0);
  const paymentBlocker = !billingComplete
    ? "Please complete all billing details, including country."
    : !paymentMethodId
      ? "Please select a payment method."
      : !termsAgreed
        ? "Please agree to the Terms and Privacy Policy."
        : requiresWaiver && !agreed
          ? "Please confirm the digital goods waiver."
          : null;

  function updateBilling<K extends keyof Billing>(key: K, value: string) {
    setBilling((b) => ({ ...b, [key]: value }));
  }

  async function onDeposit() {
    if (paymentBlocker) {
      setError(paymentBlocker);
      return;
    }

    setLoading(true);
    setError(null);
    const res = await fetch("/api/deposit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eurAmount: amount, billing, paymentMethodId }),
    });
    const body = await res.json();
    setLoading(false);
    if (!res.ok) { setError(body.error ?? "Deposit failed"); return; }
    window.location.href = body.paymentUrl;
  }

  if (step === "amount") {
    return (
      <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
        <div className="text-sm text-zinc-400 mb-2">Top up (100 points = €1)</div>
        <div className="flex items-center gap-3">
          <input type="number" min={1} max={1000} value={amount} onChange={(e) => setAmount(Number(e.target.value))}
            className="w-24 rounded border border-zinc-700 bg-zinc-950 px-2 py-1" />
          <span className="text-zinc-500 text-sm">€ → {points} points</span>
          <button onClick={() => setStep("checkout")}
            className="ml-auto rounded bg-amber-500 text-zinc-950 font-medium px-4 py-1.5 hover:bg-amber-400">
            Continue
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-4 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="text-sm text-zinc-400">Checkout — {points} points for €{amount.toFixed(2)}</div>
        <button onClick={() => setStep("amount")} className="text-xs text-zinc-500 hover:text-amber-400">← Change amount</button>
      </div>

      {/* Billing details */}
      <div>
        <h3 className="text-sm font-semibold text-white mb-2">Billing details</h3>
        <div className="grid grid-cols-2 gap-3">
          <input placeholder="First name" value={billing.firstName} onChange={(e) => updateBilling("firstName", e.target.value)}
            className="rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm" />
          <input placeholder="Last name" value={billing.lastName} onChange={(e) => updateBilling("lastName", e.target.value)}
            className="rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm" />
          <input placeholder="Street address" value={billing.street} onChange={(e) => updateBilling("street", e.target.value)}
            className="col-span-2 rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm" />
          <input placeholder="City" value={billing.city} onChange={(e) => updateBilling("city", e.target.value)}
            className="rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm" />
          <input placeholder="Postal code" value={billing.postalCode} onChange={(e) => updateBilling("postalCode", e.target.value)}
            className="rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm" />
          <select value={billing.country} onChange={(e) => updateBilling("country", e.target.value)}
            className={`col-span-2 rounded border bg-zinc-950 px-3 py-2 text-sm text-zinc-100 ${
              error && !billing.country ? "border-red-500" : "border-zinc-700"
            }`}>
            <option value="" disabled>Country</option>
            {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input placeholder="Phone number" value={billing.phone} onChange={(e) => updateBilling("phone", e.target.value)}
            className="col-span-2 rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm" />
        </div>
      </div>

      {/* Legal: about points */}
      <div className="text-xs text-zinc-500 leading-relaxed border-t border-zinc-800 pt-4">
        <h4 className="text-xs font-semibold text-zinc-300 uppercase tracking-wide mb-1">About points</h4>
        <p>
          Points are a virtual in-platform balance used only to play games on IRONMAX. Points have no cash
          value, cannot be exchanged for money, transferred to another account, or withdrawn under any
          circumstance. Points are credited instantly after payment. Undelivered Points and duplicate charges
          are always refunded, and a purchase can be refunded within 14 days if you have not played any
          game round since it was credited — see the{" "}
          <Link href="/refund-policy" className="text-amber-400 hover:underline">Refund Policy</Link> and{" "}
          <Link href="/delivery-policy" className="text-amber-400 hover:underline">Delivery Policy</Link>.
        </p>
      </div>

      {/* Legal: payment provider */}
      <div className="text-xs text-zinc-500 leading-relaxed border-t border-zinc-800 pt-4">
        <h4 className="text-xs font-semibold text-zinc-300 uppercase tracking-wide mb-1">Payment system — PayNet Easy</h4>
        <p>
          Pay securely with a Visa or Mastercard card, in euro (EUR). Payments are processed by PayNet Easy
          on a PCI DSS compliant page and verified with 3-D Secure. We do not store your card details.
          You&apos;ll be redirected to a secure page to enter your card information.
        </p>
        <p className="mt-2">
          Merchant: <span className="text-zinc-400">Ironmax Lithuania, UAB, Vilnius, Lithuania</span>. Card
          statement descriptor: <span className="text-zinc-400">Ironmax Lithuania, UAB</span>
        </p>
        <PaymentBadges className="mt-3" />
      </div>

      <div className="border-t border-zinc-800 pt-4">
        <h3 className="text-sm font-semibold text-white mb-2">Payment method</h3>
        {paymentMethods.length > 0 ? (
          <div className="grid gap-2">
            {paymentMethods.map((method) => (
              <label
                key={method.id}
                className={`flex items-center gap-3 rounded border px-3 py-2 cursor-pointer ${
                  paymentMethodId === method.id ? "border-amber-500 bg-amber-500/10" : "border-zinc-800 bg-zinc-950"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method.id}
                  checked={paymentMethodId === method.id}
                  onChange={() => setPaymentMethodId(method.id)}
                  className="w-4 h-4 accent-amber-500"
                />
                {method.imageUrl ? (
                  <span
                    className="h-8 w-12 rounded bg-white/5 bg-contain bg-center bg-no-repeat"
                    style={{ backgroundImage: `url("${method.imageUrl}")` }}
                  />
                ) : (
                  <span className="h-8 w-12 rounded bg-zinc-800" />
                )}
                <span className="text-sm text-zinc-100">{method.name}</span>
              </label>
            ))}
          </div>
        ) : (
          <p className="text-sm text-red-400">No active payment methods are configured yet.</p>
        )}
      </div>

      {/* Digital goods waiver — only a required disclosure for EU/UK consumers */}
      {requiresWaiver && (
        <label className="flex items-start gap-2.5 text-xs text-zinc-400 cursor-pointer">
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-amber-500 shrink-0" />
          <span>
            I ask you to credit my Points immediately. I agree that delivery starts at once, and I confirm
            that I lose my statutory 14-day right of withdrawal (Article 16(m), Directive 2011/83/EU). This
            does not affect the goodwill refunds in the Refund Policy. <span className="text-red-400">*</span>
            <span className="block text-zinc-600 mt-0.5">Required for EU/UK customers purchasing digital content.</span>
          </span>
        </label>
      )}

      {/* Terms & Privacy */}
      <label className="flex items-start gap-2.5 text-xs text-zinc-400 cursor-pointer">
        <input type="checkbox" checked={termsAgreed} onChange={(e) => setTermsAgreed(e.target.checked)}
          className="mt-0.5 w-4 h-4 accent-amber-500 shrink-0" />
        <span>
          I agree to the{" "}
          <Link href="/terms" className="text-amber-400 hover:underline">Terms</Link> and{" "}
          <Link href="/privacy" className="text-amber-400 hover:underline">Privacy Policy</Link>.
        </span>
      </label>

      {/* Order summary */}
      <div className="border-t border-zinc-800 pt-4">
        <h3 className="text-sm font-semibold text-white mb-1">Order summary</h3>
        <p className="text-xs text-zinc-500 mb-3">Review and confirm your points purchase before proceeding to card payment.</p>
        <div className="rounded border border-zinc-800 bg-zinc-950 p-3 text-sm">
          <div className="flex justify-between">
            <span className="text-zinc-300">{points} Points</span>
            <span className="text-zinc-500">Quantity: 1</span>
            <span className="text-zinc-300">€{amount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between mt-2 pt-2 border-t border-zinc-800 font-semibold">
            <span className="text-white">Total</span>
            <span className="text-amber-400">€{amount.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <button onClick={onDeposit} disabled={loading}
        className="w-full rounded bg-amber-500 text-zinc-950 font-semibold py-2.5 hover:bg-amber-400 disabled:opacity-50 disabled:cursor-not-allowed">
        {loading ? "Redirecting..." : "Pay with selected method"}
      </button>
    </div>
  );
}
