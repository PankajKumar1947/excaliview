interface ExcaliviewLogoProps {
  className?: string;
}

export function ExcaliviewLogo({ className = "h-9 w-9" }: ExcaliviewLogoProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Canvas frame */}
      <rect
        x="2.5"
        y="2.5"
        width="27"
        height="27"
        rx="7"
        className="fill-surface stroke-border-strong"
        strokeWidth="1.5"
      />
      {/* Subtle diagram nodes */}
      <rect
        x="7"
        y="8"
        width="7.5"
        height="6"
        rx="1.75"
        className="fill-brand/15 stroke-brand"
        strokeWidth="1.5"
      />
      <circle
        cx="21.5"
        cy="21"
        r="3.25"
        className="fill-brand/15 stroke-brand"
        strokeWidth="1.5"
      />
      {/* Connector path */}
      <path
        d="M14.5 11H19C20.3807 11 21.5 12.1193 21.5 13.5V17.75"
        className="stroke-foreground"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Viewport focus corner */}
      <path
        d="M7.5 20.5V22.5C7.5 23.3284 8.17157 24 9 24H12.5"
        className="stroke-muted"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
