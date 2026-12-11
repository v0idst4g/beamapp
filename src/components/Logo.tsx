import Link from "next/link";

/**
 * The Beam mark: a desk lamp and the beam it throws. The lamp is drawn in
 * the text colour, the beam in amber. Size it with Tailwind height/width.
 */
export function BeamMark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      {/* the beam, falling from the shade to the desk */}
      <path d="M11.4 11.2 18.6 7.4 23 21.5H11.2Z" fill="var(--accent-strong)" />
      {/* base, arm and shade */}
      <g
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2.5 21.5h7" />
        <path d="M6 21.5V13.2L11.6 6.4" />
        <path
          d="M10.4 6.6 13.6 4.2 18.9 7.3 11.3 11.5Z"
          fill="currentColor"
        />
      </g>
    </svg>
  );
}

export function Logo({
  href = "/",
  className = "",
}: {
  href?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2 text-text ${className}`}
    >
      <BeamMark className="h-7 w-7" />
      <span className="text-[17px] font-medium leading-none">Beam</span>
    </Link>
  );
}
