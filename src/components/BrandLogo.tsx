import { BRAND_LOGOS } from '../data/brandLogos';

export type BrandLogoVariant =
  | 'horizontal-color'
  | 'horizontal-blanco'
  | 'horizontal-negro'
  | 'vertical-color'
  | 'vertical-blanco'
  | 'vertical-negro'
  | 'cuadrado'
  | 'symbol';

interface BrandLogoProps {
  variant: BrandLogoVariant;
  className?: string;
  alt?: string;
}

/**
 * Muestra únicamente los logos adjuntos de Baterías Ecuador.
 * No redibuja, recolorea, deforma ni rota.
 * Respeta ancho mínimo de 60 px en horizontal y muestra recuadro con nombre de archivo
 * cuando falta `simbolo-color.png`.
 */
export function BrandLogo({ variant, className = '', alt = 'Baterías Ecuador' }: BrandLogoProps) {
  if (variant === 'symbol') {
    return (
      <div
        className={`flex items-center justify-center rounded-lg border border-dashed border-[#878A8F]/70 bg-[#121214] px-1 text-center text-[8px] font-medium leading-tight text-[#C7C9C8] select-none ${className}`}
        title={BRAND_LOGOS.simboloColorMissingName}
        aria-label={BRAND_LOGOS.simboloColorMissingName}
      >
        <span className="break-all">{BRAND_LOGOS.simboloColorMissingName}</span>
      </div>
    );
  }

  const srcMap: Record<Exclude<BrandLogoVariant, 'symbol'>, string> = {
    'horizontal-color': BRAND_LOGOS.horizontalColor,
    'horizontal-blanco': BRAND_LOGOS.horizontalBlanco,
    'horizontal-negro': BRAND_LOGOS.horizontalNegro,
    'vertical-color': BRAND_LOGOS.verticalColor,
    'vertical-blanco': BRAND_LOGOS.verticalBlanco,
    'vertical-negro': BRAND_LOGOS.verticalNegro,
    cuadrado: BRAND_LOGOS.cuadrado,
  };

  const isHorizontal = variant.startsWith('horizontal-');

  return (
    <img
      src={srcMap[variant]}
      alt={alt}
      referrerPolicy="no-referrer"
      className={`object-contain select-none ${isHorizontal ? 'min-w-[60px]' : ''} ${className}`}
    />
  );
}
