/**
 * Logo BacUp : un b dont la panse forme le creux d'un U,
 * et dont la branche droite monte en flèche (jaune).
 * Dessiné sur un carré de 100 ; la taille vient de `size`.
 */
export function BrandMark({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox="21 12 58 76"
      className={className}
      fill="none"
      strokeWidth={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M26 17V65" stroke="#FFFFFF" />
      <circle cx="44" cy="65" r="18" stroke="#FFFFFF" />
      <path d="M62 65V22" stroke="#FFFFFF" />
      <path d="M51 33L62 22L73 33" stroke="#FFD23F" />
    </svg>
  );
}

/** Le nom « BacUp », avec « Up » en orange. */
export function BrandName({ className }: { className?: string }) {
  return (
    <span className={className} dir="ltr">
      Bac<span className="text-brand">Up</span>
    </span>
  );
}
