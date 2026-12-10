import Link from "next/link";

interface WordmarkProps {
  size?: "sm" | "md" | "lg";
  align?: "center" | "left";
  plain?: boolean;
  href?: string;
}

export function Wordmark({
  size = "md",
  align = "center",
  plain = false,
  href,
}: WordmarkProps) {
  const classes = [
    "vn-wordmark",
    size === "sm" ? "vn-wordmark--sm" : "",
    size === "lg" ? "vn-wordmark--lg" : "",
    align === "left" ? "vn-wordmark--left" : "",
    plain ? "vn-wordmark--plain" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const inner = (
    <>
      <span className="vn-wordmark__word">VENI</span>
      {!plain && <span className="vn-wordmark__rule" aria-hidden="true" />}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={classes} aria-label="Veni — início">
        {inner}
      </Link>
    );
  }

  return <span className={classes}>{inner}</span>;
}
