interface EmblemMedallionProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const MEDALLION_SIZE_CLASSES = {
  sm: 'h-[46px] w-[46px] p-[2.5px]',
  md: 'h-[82px] w-[82px] p-[3.5px]',
  lg: 'h-[104px] w-[104px] p-[4px]',
};

/**
 * Раннехристианская эмблема «Мозаичный Корабль» в каменном/охряном медальоне.
 */
export function EmblemMedallion({
  size = 'sm',
  className = '',
}: EmblemMedallionProps) {
  const src = `${import.meta.env.BASE_URL}icons/logo-emblem-256.png`;

  return (
    <div
      className={[
        'relative shrink-0 overflow-hidden rounded-full border border-[var(--accent-ochre)]/65 bg-[var(--bg-card)] shadow-[0_1px_4px_rgba(38,32,25,0.12)] ring-1 ring-[var(--border-soft)] ring-offset-1 ring-offset-[var(--bg-canvas)]',
        MEDALLION_SIZE_CLASSES[size],
        className,
      ].join(' ')}
    >
      <img
        src={src}
        alt="Эмблема Молитвенника — мозаичный корабль с мачтой-крестом"
        className="h-full w-full rounded-full object-cover"
        decoding="async"
      />
    </div>
  );
}

interface MosaicBorderProps {
  className?: string;
}

const TESSERAE: Array<{ x: number; w: number; y: number; h: number; fill: string }> = [
  { x: 0, w: 13, y: 0.5, h: 4, fill: 'var(--mosaic-cinnabar)' },
  { x: 15, w: 10, y: 0.8, h: 3.6, fill: 'var(--mosaic-stone)' },
  { x: 27, w: 14, y: 0.4, h: 4.1, fill: 'var(--mosaic-ochre)' },
  { x: 43, w: 12, y: 0.7, h: 3.8, fill: 'var(--mosaic-smalt)' },
  { x: 57, w: 9, y: 0.5, h: 3.9, fill: 'var(--mosaic-stone)' },
  { x: 68, w: 15, y: 0.6, h: 4, fill: 'var(--mosaic-cinnabar)' },
  { x: 85, w: 11, y: 0.4, h: 3.8, fill: 'var(--mosaic-ochre)' },
  { x: 98, w: 13, y: 0.8, h: 3.7, fill: 'var(--mosaic-stone)' },
  { x: 113, w: 14, y: 0.5, h: 4.1, fill: 'var(--mosaic-smalt)' },
  { x: 129, w: 10, y: 0.7, h: 3.6, fill: 'var(--mosaic-ochre)' },
  { x: 141, w: 13, y: 0.4, h: 4, fill: 'var(--mosaic-cinnabar)' },
  { x: 156, w: 12, y: 0.6, h: 3.8, fill: 'var(--mosaic-stone)' },
  { x: 170, w: 14, y: 0.5, h: 4, fill: 'var(--mosaic-ochre)' },
  { x: 186, w: 11, y: 0.8, h: 3.7, fill: 'var(--mosaic-smalt)' },
  { x: 199, w: 13, y: 0.4, h: 4.1, fill: 'var(--mosaic-stone)' },
  { x: 214, w: 14, y: 0.6, h: 3.9, fill: 'var(--mosaic-cinnabar)' },
  { x: 230, w: 10, y: 0.5, h: 3.8, fill: 'var(--mosaic-ochre)' },
  { x: 242, w: 14, y: 0.7, h: 3.9, fill: 'var(--mosaic-smalt)' },
  { x: 258, w: 11, y: 0.4, h: 4, fill: 'var(--mosaic-stone)' },
  { x: 271, w: 15, y: 0.6, h: 3.8, fill: 'var(--mosaic-cinnabar)' },
  { x: 288, w: 12, y: 0.5, h: 4, fill: 'var(--mosaic-ochre)' },
  { x: 302, w: 11, y: 0.8, h: 3.7, fill: 'var(--mosaic-stone)' },
  { x: 315, w: 14, y: 0.4, h: 4.1, fill: 'var(--mosaic-smalt)' },
  { x: 331, w: 12, y: 0.6, h: 3.8, fill: 'var(--mosaic-ochre)' },
  { x: 345, w: 15, y: 0.5, h: 4, fill: 'var(--mosaic-cinnabar)' },
  { x: 362, w: 11, y: 0.7, h: 3.7, fill: 'var(--mosaic-stone)' },
  { x: 375, w: 15, y: 0.5, h: 4, fill: 'var(--mosaic-smalt)' },
];

/**
 * Тонкая (4–5 px) мозаичная полоска-кайма из слегка асимметричных тессер
 * в палитре киновари, охры, известняка и морской смальты.
 */
export function MosaicBorder({ className = '' }: MosaicBorderProps) {
  return (
    <div
      aria-hidden="true"
      className={['w-full overflow-hidden leading-none', className].join(' ')}
    >
      <svg
        viewBox="0 0 390 5"
        preserveAspectRatio="none"
        className="block h-[4.5px] w-full opacity-85"
      >
        {TESSERAE.map((tile, index) => (
          <rect
            key={index}
            x={tile.x}
            y={tile.y}
            width={tile.w}
            height={tile.h}
            rx={0.9}
            fill={tile.fill}
          />
        ))}
      </svg>
    </div>
  );
}

interface StoneDividerProps {
  variant?: 'triad' | 'line';
  className?: string;
}

/**
 * Каменный разделитель из мозаичных тессер (три неровных камушка ∴ или
 * тонкая линия с маленьким ромбом/крестиком по центру).
 */
export function StoneDivider({
  variant = 'line',
  className = '',
}: StoneDividerProps) {
  if (variant === 'triad') {
    return (
      <div
        aria-hidden="true"
        className={['flex items-center justify-center py-2', className].join(' ')}
      >
        <svg viewBox="0 0 40 16" className="h-4 w-10">
          <rect
            x="17.5"
            y="1.5"
            width="4.6"
            height="4.4"
            rx="0.9"
            transform="rotate(6 19.8 3.7)"
            fill="var(--mosaic-cinnabar)"
            opacity="0.82"
          />
          <rect
            x="11"
            y="9.2"
            width="4.5"
            height="4.2"
            rx="0.9"
            transform="rotate(-7 13.2 11.3)"
            fill="var(--mosaic-ochre)"
            opacity="0.78"
          />
          <rect
            x="24.2"
            y="9.4"
            width="4.4"
            height="4.3"
            rx="0.9"
            transform="rotate(8 26.4 11.5)"
            fill="var(--mosaic-smalt)"
            opacity="0.75"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={['flex items-center justify-center gap-2.5 py-2', className].join(' ')}
    >
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[var(--border-strong)]/80 to-[var(--border-strong)]" />
      <svg viewBox="0 0 28 12" className="h-3 w-7 shrink-0">
        <rect
          x="1.5"
          y="4.4"
          width="3.2"
          height="3.2"
          rx="0.6"
          fill="var(--mosaic-ochre)"
          opacity="0.72"
        />
        <path
          d="M14 1.2 L18.2 6 L14 10.8 L9.8 6 Z"
          fill="var(--mosaic-cinnabar)"
          opacity="0.84"
        />
        <rect
          x="23.3"
          y="4.4"
          width="3.2"
          height="3.2"
          rx="0.6"
          fill="var(--mosaic-smalt)"
          opacity="0.72"
        />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[var(--border-strong)]/80 to-[var(--border-strong)]" />
    </div>
  );
}

interface RubricLabelProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Служебная рубрика древней киноварью (мелкий прописной шрифт с разрядкой).
 */
export function RubricLabel({ children, className = '' }: RubricLabelProps) {
  return <p className={['rubric-label', className].join(' ')}>{children}</p>;
}

/**
 * Деликатные угловые каменные штрихи для карточек с двойной рамкой.
 */
export function StoneCornerAccents() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
    >
      <svg
        viewBox="0 0 14 14"
        className="absolute left-1.5 top-1.5 h-3 w-3 text-[var(--accent-ochre)]/45"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      >
        <path d="M1 8V2.5C1 1.7 1.7 1 2.5 1H8" />
      </svg>
      <svg
        viewBox="0 0 14 14"
        className="absolute right-1.5 top-1.5 h-3 w-3 text-[var(--accent-ochre)]/45"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      >
        <path d="M6 1H11.5C12.3 1 13 1.7 13 2.5V8" />
      </svg>
      <svg
        viewBox="0 0 14 14"
        className="absolute bottom-1.5 left-1.5 h-3 w-3 text-[var(--accent-ochre)]/45"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      >
        <path d="M1 6V11.5C1 12.3 1.7 13 2.5 13H8" />
      </svg>
      <svg
        viewBox="0 0 14 14"
        className="absolute bottom-1.5 right-1.5 h-3 w-3 text-[var(--accent-ochre)]/45"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      >
        <path d="M6 13H11.5C12.3 13 13 12.3 13 11.5V6" />
      </svg>
    </div>
  );
}
