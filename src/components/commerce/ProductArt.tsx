import type { ProductCategory } from "@/data/catalog";

interface ProductArtProps {
  kind: ProductCategory;
  side?: "front" | "back";
  colorHex?: string;
  strokeHex?: string;
  printHex?: string;
  title: string;
  sub?: string;
  chest?: string;
  imageUrl?: string;
  alt?: string;
  aspectRatio?: string;
}

export function ProductArt({
  kind,
  side = "front",
  colorHex = "#1C1B19",
  strokeHex = "#1C1B19",
  printHex = "#EEEAE2",
  title,
  sub = "",
  chest = "VENI",
  imageUrl,
  alt,
  aspectRatio = "4 / 5",
}: ProductArtProps) {
  if (imageUrl) {
    return (
      <div
        style={{
          width: "100%",
          aspectRatio,
          background: "var(--surface-sunken)",
          overflow: "hidden",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={alt || title}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
        />
      </div>
    );
  }

  const isFrame = kind === "quadros";
  const isRegular = kind === "regular";
  const isBack = side === "back";

  const shirtPath = isRegular
    ? "M144 92 Q180 112 216 92 L256 106 L282 174 L244 190 L236 156 L236 372 L124 372 L124 156 L116 190 L78 174 L104 106 Z"
    : "M144 82 Q180 102 216 82 L272 98 L308 184 L262 204 L250 156 L250 384 L110 384 L110 156 L98 204 L52 184 L88 98 Z";

  const collarPath = isRegular
    ? "M144 92 Q180 120 216 92"
    : "M144 82 Q180 110 216 82";

  const backCollarPath = isRegular
    ? "M144 92 Q180 100 216 92"
    : "M144 82 Q180 90 216 82";

  return (
    <div
      style={{
        width: "100%",
        aspectRatio,
        background: "var(--surface-sunken)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {isFrame ? (
        <svg
          viewBox="0 0 360 450"
          role="img"
          aria-label={alt || `Quadro ${title}`}
          style={{ width: "100%", height: "100%", display: "block" }}
        >
          <rect
            x="64"
            y="62"
            width="232"
            height="326"
            fill="#F8F6F1"
            stroke="#1C1B19"
            strokeWidth="12"
          />
          <rect
            x="84"
            y="82"
            width="192"
            height="286"
            fill="#F3EFE7"
            stroke="#D6D0C5"
            strokeWidth="1"
          />
          <line
            x1="180"
            y1="142"
            x2="180"
            y2="208"
            stroke={printHex}
            strokeWidth="1.2"
          />
          <line
            x1="158"
            y1="164"
            x2="202"
            y2="164"
            stroke={printHex}
            strokeWidth="1.2"
          />
          <text
            x="180"
            y="258"
            textAnchor="middle"
            fontFamily="var(--font-serif)"
            fontStyle="italic"
            fontSize="36"
            fill={printHex}
          >
            {title}
          </text>
          {sub && (
            <text
              x="180"
              y="286"
              textAnchor="middle"
              fontFamily="var(--font-sans)"
              fontSize="9"
              letterSpacing="3"
              fill={printHex}
              opacity="0.78"
            >
              {sub}
            </text>
          )}
        </svg>
      ) : (
        <svg
          viewBox="0 0 360 450"
          role="img"
          aria-label={alt || `${title} — ${isBack ? "costas" : "frente"}`}
          style={{ width: "100%", height: "100%", display: "block" }}
        >
          <path
            d={shirtPath}
            fill={colorHex}
            stroke={strokeHex}
            strokeWidth="1.5"
            strokeLinejoin="miter"
          />
          {!isBack ? (
            <>
              <path
                d={collarPath}
                fill="none"
                stroke={strokeHex}
                strokeWidth="1.4"
              />
              <text
                x="212"
                y="174"
                textAnchor="middle"
                fontFamily="var(--font-serif)"
                fontSize="12"
                letterSpacing="3"
                fill={printHex}
                opacity="0.9"
              >
                {chest}
              </text>
            </>
          ) : (
            <>
              <path
                d={backCollarPath}
                fill="none"
                stroke={strokeHex}
                strokeWidth="1.4"
              />
              <line
                x1="180"
                y1="150"
                x2="180"
                y2="204"
                stroke={printHex}
                strokeWidth="1.2"
                opacity="0.88"
              />
              <line
                x1="162"
                y1="168"
                x2="198"
                y2="168"
                stroke={printHex}
                strokeWidth="1.2"
                opacity="0.88"
              />
              <text
                x="180"
                y="244"
                textAnchor="middle"
                fontFamily="var(--font-serif)"
                fontStyle="italic"
                fontSize="26"
                fill={printHex}
              >
                {title}
              </text>
              {sub && (
                <text
                  x="180"
                  y="268"
                  textAnchor="middle"
                  fontFamily="var(--font-sans)"
                  fontSize="8.5"
                  letterSpacing="2.8"
                  fill={printHex}
                  opacity="0.8"
                >
                  {sub}
                </text>
              )}
            </>
          )}
        </svg>
      )}
    </div>
  );
}
