interface ProductArtworkProps {
  sku?: string;
  categorySlug?: string | null;
  className?: string;
}

export function ProductArtwork({
  sku = "",
  categorySlug = "",
  className = "w-28 h-24",
}: ProductArtworkProps) {
  const key = `${sku} ${categorySlug ?? ""}`.toLowerCase();

  if (key.includes("lt") || key.includes("luu-tru")) {
    return (
      <svg className={className} viewBox="0 0 120 96" fill="none" aria-hidden="true">
        <ellipse cx="60" cy="82" rx="36" ry="5" fill="#152B1E" fillOpacity="0.06" />
        <rect x="24" y="34" width="72" height="42" rx="10" fill="#FFFFFF" stroke="#34873B" strokeWidth="2.2" />
        <rect x="19" y="23" width="82" height="14" rx="6" fill="#E9F5E8" stroke="#34873B" strokeWidth="2.2" />
        <rect x="34" y="47" width="52" height="16" rx="4" fill="#FAF8F3" />
        <line x1="42" y1="55" x2="78" y2="55" stroke="#F2AE2E" strokeWidth="2.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (key.includes("gn") || key.includes("binh")) {
    return (
      <svg className={className} viewBox="0 0 120 96" fill="none" aria-hidden="true">
        <ellipse cx="60" cy="83" rx="26" ry="4.5" fill="#152B1E" fillOpacity="0.06" />
        <path d="M43 24H77L81 78C81 80 79 81 77 81H43C41 81 39 80 39 78L43 24Z" fill="#FFFFFF" stroke="#34873B" strokeWidth="2.2" />
        <rect x="42" y="13" width="36" height="11" rx="4" fill="#34873B" />
        <path d="M78 34H86C90 34 93 37 93 41V56C93 60 90 63 86 63H79" stroke="#F2AE2E" strokeWidth="2.6" strokeLinecap="round" />
        <rect x="49" y="38" width="22" height="24" rx="4" fill="#E9F5E8" />
      </svg>
    );
  }

  if (key.includes("kv") || key.includes("to-chuc")) {
    return (
      <svg className={className} viewBox="0 0 120 96" fill="none" aria-hidden="true">
        <ellipse cx="60" cy="83" rx="38" ry="4.5" fill="#152B1E" fillOpacity="0.06" />
        <path d="M26 20V78M94 20V78" stroke="#18221B" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="24" y="36" width="72" height="8" rx="3" fill="#FFFFFF" stroke="#34873B" strokeWidth="2" />
        <rect x="24" y="62" width="72" height="8" rx="3" fill="#FFFFFF" stroke="#34873B" strokeWidth="2" />
        <rect x="35" y="21" width="13" height="15" rx="3" fill="#E9F5E8" stroke="#34873B" strokeWidth="1.6" />
        <rect x="53" y="23" width="13" height="13" rx="3" fill="#FDF3E3" stroke="#F2AE2E" strokeWidth="1.6" />
        <rect x="68" y="47" width="16" height="15" rx="3" fill="#E6F3FB" stroke="#4EB6E5" strokeWidth="1.6" />
      </svg>
    );
  }

  if (key.includes("vs") || key.includes("ve-sinh")) {
    return (
      <svg className={className} viewBox="0 0 120 96" fill="none" aria-hidden="true">
        <ellipse cx="60" cy="83" rx="36" ry="4.5" fill="#152B1E" fillOpacity="0.06" />
        <rect x="25" y="44" width="48" height="34" rx="8" fill="#FFFFFF" stroke="#4EB6E5" strokeWidth="2.2" />
        <path d="M26 56H72" stroke="#E6F3FB" strokeWidth="4" />
        <line x1="49" y1="44" x2="49" y2="78" stroke="#4EB6E5" strokeWidth="1.8" strokeDasharray="3 3" />
        <line x1="85" y1="16" x2="85" y2="71" stroke="#34873B" strokeWidth="3" strokeLinecap="round" />
        <rect x="72" y="71" width="26" height="7" rx="3.5" fill="#F2AE2E" />
      </svg>
    );
  }

  if (key.includes("db") || key.includes("dao")) {
    return (
      <svg className={className} viewBox="0 0 120 96" fill="none" aria-hidden="true">
        <ellipse cx="60" cy="83" rx="28" ry="4.5" fill="#152B1E" fillOpacity="0.06" />
        <path d="M36 42H84L76 78H44L36 42Z" fill="#FDF3E3" stroke="#F2AE2E" strokeWidth="2.2" />
        <rect x="44" y="19" width="8" height="23" rx="3" fill="#34873B" />
        <rect x="56" y="15" width="8" height="27" rx="3" fill="#152B1E" />
        <rect x="68" y="23" width="8" height="19" rx="3" fill="#34873B" />
      </svg>
    );
  }

  return (
    <svg className={className} viewBox="0 0 120 96" fill="none" aria-hidden="true">
      <ellipse cx="60" cy="83" rx="38" ry="4.5" fill="#152B1E" fillOpacity="0.06" />
      <rect x="24" y="41" width="72" height="36" rx="9" fill="#FFFFFF" stroke="#34873B" strokeWidth="2.2" />
      <path d="M19 45H101" stroke="#34873B" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M34 41C34 29 86 29 86 41" fill="#E9F5E8" stroke="#34873B" strokeWidth="2.2" />
      <rect x="51" y="23" width="18" height="7" rx="3.5" fill="#F2AE2E" />
      <path d="M15 49H24M96 49H105" stroke="#18221B" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
