"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CONTACT_EMAIL, FEATURES } from "@/lib/constants";
import {
  REGIONS,
  REGION_IDS,
  TERMS,
  cadenceLabel,
  deviceLabel,
  devicesFor,
  formatPrice,
  nearestPlan,
  parsePlanId,
  planId,
  priceFor,
  savingVsMonthly,
  termLabel,
  type Devices,
  type RegionId,
  type Term,
} from "@/lib/pricing";
import { useRegion } from "@/lib/useRegion";
import { CheckIcon } from "@/components/icons";

/** A small segmented control: one surface, the active option a step raised. */
function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
  className = "",
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`inline-flex rounded-lg border border-border-strong bg-surface p-1 ${className}`}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`h-8 flex-1 whitespace-nowrap rounded-[6px] px-3 text-sm transition-colors duration-150 ease-beam ${
              active
                ? "bg-surface-2 text-text shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                : "text-text-muted hover:text-text"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function PricingPlans() {
  const params = useSearchParams();
  // ?plan=gbp-12-1 arrives when someone signed up on their way to checkout.
  const requested = parsePlanId(params.get("plan"));

  const [region, setRegion] = useRegion(requested?.region);
  const [term, setTerm] = useState<Term>(requested?.term ?? 12);
  const [devices, setDevices] = useState<Devices>(requested?.devices ?? 1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // null until Stripe has been asked; false means it can't take payments.
  const [available, setAvailable] = useState<boolean | null>(null);
  const autoStarted = useRef(false);

  const columns = devicesFor(region);
  const amount = priceFor(region, term, devices);
  const saving = savingVsMonthly(region, term, devices);

  function chooseRegion(next: RegionId) {
    const plan = nearestPlan(next, term, devices);
    setRegion(next);
    setTerm(plan.term);
    setDevices(plan.devices);
  }

  // Small screens pick devices first; keep the length if it is still sold.
  function chooseDevices(next: Devices) {
    if (priceFor(region, term, next) === null) {
      const fallback = [...TERMS]
        .reverse()
        .find((t) => priceFor(region, t, next) !== null);
      if (!fallback) return;
      setTerm(fallback);
    }
    setDevices(next);
  }

  async function startCheckout(plan: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });

      if (res.status === 401) {
        // Send to sign up, then resume checkout for this plan afterwards.
        const next = encodeURIComponent(`/pricing?plan=${plan}`);
        window.location.href = `/signup?next=${next}`;
        return;
      }

      const data = await res.json();
      if (!res.ok || !data.url) {
        if (data?.error === "checkout_unavailable") {
          // Stripe isn't taking payments for us right now: show the notice.
          setAvailable(false);
        } else {
          setError(
            data?.error === "already_subscribed"
              ? "You already have a plan. To change or cancel it, open Manage billing on your account page."
              : "Something went wrong starting checkout. Please try again."
          );
        }
        setLoading(false);
        return;
      }
      window.location.href = data.url as string;
    } catch {
      setError("Couldn't reach the server. Please try again.");
      setLoading(false);
    }
  }

  // Ask whether Stripe can take a payment right now, so the page can say so
  // up front instead of after someone has signed up expecting to pay.
  useEffect(() => {
    let active = true;
    fetch("/api/stripe/status", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && typeof data.available === "boolean") {
          setAvailable(data.available);
        }
      })
      .catch(() => {
        /* unknown: leave the checkout button in place */
      });
    return () => {
      active = false;
    };
  }, []);

  // Resume checkout after returning from sign up (?plan=...).
  useEffect(() => {
    if (requested && !autoStarted.current) {
      autoStarted.current = true;
      startCheckout(requested.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requested?.id]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Segmented
          label="Country"
          value={region}
          onChange={chooseRegion}
          options={REGION_IDS.map((id) => ({
            value: id,
            label: REGIONS[id].name,
          }))}
        />
        <p className="text-sm leading-5 text-text-faint">
          Prices in {region}
        </p>
      </div>

      {/* The whole price sheet: lengths down, devices across. */}
      <div className="card-beam mt-4 hidden p-4 sm:block">
        <table className="w-full table-fixed border-separate border-spacing-1">
          <thead>
            <tr>
              <th className="w-28" />
              {columns.map((d) => (
                <th
                  key={d}
                  scope="col"
                  className="pb-2 text-sm font-normal leading-5 text-text-faint"
                >
                  {deviceLabel(d)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TERMS.map((t) => (
              <tr key={t}>
                <th
                  scope="row"
                  className="pl-2 text-left text-sm font-normal leading-5 text-text-muted"
                >
                  {termLabel(t)}
                </th>
                {columns.map((d) => {
                  const price = priceFor(region, t, d);
                  const selected = t === term && d === devices;
                  return (
                    <td key={d}>
                      {price === null ? (
                        <span
                          aria-label="Not offered"
                          className="flex h-12 items-center justify-center text-text-faint"
                        >
                          –
                        </span>
                      ) : (
                        <button
                          type="button"
                          aria-pressed={selected}
                          aria-label={`${termLabel(t)}, ${deviceLabel(d)}, ${formatPrice(price, region)}`}
                          onClick={() => {
                            setTerm(t);
                            setDevices(d);
                          }}
                          className={`h-12 w-full rounded-lg text-base tabular-nums transition-colors duration-150 ease-beam ${
                            selected
                              ? "bg-accent font-medium text-accent-ink"
                              : "text-text hover:bg-surface-2"
                          }`}
                        >
                          {formatPrice(price, region)}
                        </button>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Small screens: pick the devices, then the length. */}
      <div className="mt-4 sm:hidden">
        <Segmented
          label="Devices"
          value={devices}
          onChange={chooseDevices}
          className="flex w-full"
          options={columns.map((d) => ({ value: d, label: deviceLabel(d) }))}
        />
        <div className="mt-4 space-y-1">
          {TERMS.map((t) => {
            const price = priceFor(region, t, devices);
            const selected = t === term;
            if (price === null) {
              return (
                <div
                  key={t}
                  className="flex h-12 items-center justify-between rounded-lg px-4 text-base text-text-faint"
                >
                  <span>{termLabel(t)}</span>
                  <span>Not offered</span>
                </div>
              );
            }
            return (
              <button
                key={t}
                type="button"
                aria-pressed={selected}
                onClick={() => setTerm(t)}
                className={`flex h-12 w-full items-center justify-between rounded-lg px-4 text-base transition-colors duration-150 ease-beam ${
                  selected
                    ? "bg-accent font-medium text-accent-ink"
                    : "bg-surface text-text"
                }`}
              >
                <span>{termLabel(t)}</span>
                <span className="tabular-nums">
                  {formatPrice(price, region)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* The chosen plan, and the one action. */}
      {amount !== null && (
        <div className="mt-6 flex flex-col gap-6 border-t border-border pt-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm leading-5 text-text-muted">
              {termLabel(term)}, {deviceLabel(devices)}
            </p>
            <p className="mt-3 flex items-baseline gap-2">
              <span className="text-[40px] font-medium leading-none tabular-nums text-text">
                {formatPrice(amount, region)}
              </span>
              <span className="text-sm text-text-faint">
                {cadenceLabel(term)}
              </span>
            </p>
            <p className="mt-3 min-h-5 text-sm leading-5 text-text-muted">
              {saving !== null &&
                `${saving}% less per month than the 1-month price`}
            </p>
          </div>
          {available !== false && (
            <button
              onClick={() => startCheckout(planId(region, term, devices))}
              disabled={loading}
              className="btn-primary h-11 shrink-0 px-5 text-sm disabled:opacity-60"
            >
              {loading ? "Starting…" : "Continue to checkout"}
            </button>
          )}
        </div>
      )}

      {/* Shown only when Stripe itself reports it can't take payments for
          this account. It goes away by itself when Stripe can again. */}
      {available === false && amount !== null && (
        <div
          role="status"
          className="mt-6 rounded-2xl border border-border-strong bg-surface p-5"
        >
          <h3 className="text-base font-medium leading-6 text-text">
            Online checkout is unavailable at the moment
          </h3>
          <p className="mt-2 max-w-xl text-sm leading-6 text-text-muted">
            To subscribe in the meantime, email{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="link">
              {CONTACT_EMAIL}
            </a>{" "}
            with the plan you&apos;d like and the email address on your Beam
            account, and we&apos;ll get you set up.
          </p>
          <a
            href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
              "Subscribing to Beam"
            )}&body=${encodeURIComponent(
              `I'd like the ${termLabel(term)}, ${deviceLabel(devices)} plan (${formatPrice(amount, region)} ${cadenceLabel(term)}).\n\nThe email address on my Beam account is: `
            )}`}
            className="btn-primary mt-4 h-10 px-4 text-sm"
          >
            Email us about this plan
          </a>
        </div>
      )}

      {error && (
        <p className="mt-4 rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm leading-5 text-danger">
          {error}
        </p>
      )}

      <div className="mt-12 border-t border-border pt-8">
        <h2 className="text-sm leading-5 text-text-faint">
          Every plan includes
        </h2>
        <ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <li key={f} className="flex items-start gap-3">
              <CheckIcon className="mt-1 h-4 w-4 shrink-0 text-text-faint" />
              <span className="text-[15px] leading-6 text-text-muted">{f}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-8 text-sm leading-5 text-text-faint">
        Pay by credit or debit card, including Visa, Mastercard and American
        Express, on a checkout page run by Stripe. Beam is a digital service:
        nothing is shipped, and your plan starts as soon as the payment is
        confirmed.
      </p>
      <p className="mt-3 text-sm leading-5 text-text-faint">
        A device is a browser you are signed in on; you can swap devices
        anytime from your account. Plans renew at the end of each term until
        you cancel. See the{" "}
        <a href="/refunds" className="link !text-text-muted">
          refund policy
        </a>
        .
      </p>
    </div>
  );
}
