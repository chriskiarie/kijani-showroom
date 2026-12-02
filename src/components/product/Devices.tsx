/* eslint-disable @next/next/no-img-element */
/** A real-proportion iPhone (Pro-style titanium frame, Dynamic Island, side buttons). */
export function Phone({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return (
    <div className={`rx-phone ${className}`}>
      <span className="rx-phone__btn rx-phone__btn--action" aria-hidden="true" />
      <span className="rx-phone__btn rx-phone__btn--up" aria-hidden="true" />
      <span className="rx-phone__btn rx-phone__btn--down" aria-hidden="true" />
      <span className="rx-phone__btn rx-phone__btn--power" aria-hidden="true" />
      <div className="rx-phone__screen">
        <img src={src} alt={alt} width={786} height={1704} />
        <span className="rx-phone__island" aria-hidden="true" />
        <span className="rx-phone__home" aria-hidden="true" />
      </div>
    </div>
  );
}

/** A laptop with a notched display and a hinged aluminium base. */
export function Laptop({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return (
    <div className={`rx-laptop ${className}`}>
      <div className="rx-laptop__lid">
        <div className="rx-laptop__screen">
          <img src={src} alt={alt} width={1440} height={900} />
          <span className="rx-laptop__notch" aria-hidden="true" />
        </div>
      </div>
      <div className="rx-laptop__base" aria-hidden="true">
        <span />
      </div>
    </div>
  );
}
