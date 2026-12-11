export const SITE_NAME = "Beam";
export const COMPANY = "Beam Labs LLC";
/** The canonical public address, used for metadata, robots and the sitemap. */
export const SITE_URL = "https://beamday.app";

// Company contact details (single source of truth for the legal pages).
export const CONTACT_EMAIL = "hello@beamday.app";
export const ADDRESS_LINES = ["1500 N Grant St Ste N", "Denver, CO 80203", "US"];
export const ADDRESS_INLINE = "1500 N Grant St Ste N, Denver, CO 80203, US";
export const GOVERNING_LAW = "the State of Colorado, United States";
export const GOVERNING_COURTS = "the state and federal courts located in Denver, Colorado";
export const REFUND_WINDOW_DAYS = 14;

/**
 * The company's official registration, shown in the footer and on the
 * contact card when filled in. Leave empty rather than guess: for example
 * "Colorado Secretary of State ID 2024XXXXXXX". Only put a real one here.
 */
export const COMPANY_REGISTRATION = "";

/** When the legal pages were last revised. Change it whenever they change. */
export const LEGAL_UPDATED = "11 December 2026";

// Prices live in ./pricing.ts (by country, length and number of devices).

export const FEATURES: string[] = [
  "Today's note, saved as you type",
  "Todos beside the note, with optional due dates",
  "The Beam assistant, with your note and todos as context",
  "A page per day, with recent days one click away",
  "Your data stays private and you can delete it anytime",
  "Never used to train models",
];
