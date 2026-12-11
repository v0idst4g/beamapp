import {
  ADDRESS_LINES,
  COMPANY,
  COMPANY_REGISTRATION,
  CONTACT_EMAIL,
} from "@/lib/constants";
import { MailIcon, PinIcon } from "@/components/icons";

/** Company address and email, side by side, for the legal and FAQ pages. */
export function ContactCard() {
  return (
    <div className="my-6 grid gap-6 rounded-2xl border border-border bg-surface p-6 sm:grid-cols-2">
      <div className="flex gap-3">
        <PinIcon className="mt-0.5 h-4 w-4 shrink-0 text-text-faint" />
        <div className="text-sm leading-6">
          <div className="text-text-faint">Address</div>
          <div className="mt-1 font-medium text-text">{COMPANY}</div>
          {ADDRESS_LINES.map((line) => (
            <div key={line} className="text-text-muted">
              {line}
            </div>
          ))}
          {COMPANY_REGISTRATION && (
            <div className="text-text-faint">{COMPANY_REGISTRATION}</div>
          )}
        </div>
      </div>

      <div className="flex gap-3 sm:border-l sm:border-border sm:pl-6">
        <MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-text-faint" />
        <div className="text-sm leading-6">
          <div className="text-text-faint">Email</div>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="link mt-1 inline-block font-medium"
          >
            {CONTACT_EMAIL}
          </a>
        </div>
      </div>
    </div>
  );
}
