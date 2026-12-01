export function BrandMark({ brand }: { brand: string }) {
  return (
    <span className={`brand-mark brand-${brand.toLowerCase()}`} aria-label={brand}>
      {brand === "Apple" ? (
        <svg viewBox="0 0 24 28" aria-hidden="true">
          <path
            fill="currentColor"
            d="M17.5 5.1c1.1-1.3 1.9-3 1.7-4.7-1.6.1-3.5 1.1-4.6 2.4-1 1.1-1.9 2.8-1.7 4.5 1.8.1 3.6-.9 4.6-2.2ZM21.8 15.3c0-3.5 2.9-5.1 3-5.2-1.6-2.4-4.1-2.7-5-2.7-2.2-.2-4.3 1.3-5.5 1.3-1.1 0-2.9-1.3-4.8-1.3-2.5 0-4.9 1.5-6.2 3.7-2.6 4.5-.7 11.2 1.8 14.8 1.2 1.8 2.7 3.7 4.6 3.6 1.8-.1 2.5-1.2 4.8-1.2 2.2 0 2.9 1.2 4.8 1.1 2-.1 3.2-1.8 4.4-3.6 1.4-2 1.9-3.9 1.9-4-.1 0-3.8-1.4-3.8-5.5Z"
            transform="translate(-2 -2) scale(.88)"
          />
        </svg>
      ) : brand === "OnePlus" ? (
        <>
          <span className="oneplus-symbol">1＋</span>OnePlus
        </>
      ) : brand === "Google" ? (
        <>
          <span className="google-symbol">G</span>
          <span>Google</span>
        </>
      ) : brand === "Samsung" ? (
        "SAMSUNG"
      ) : brand === "Xiaomi" ? (
        <>
          <span className="mi-symbol">mi</span>Xiaomi
        </>
      ) : brand === "Nothing" ? (
        "NOTHING"
      ) : (
        brand
      )}
    </span>
  );
}
