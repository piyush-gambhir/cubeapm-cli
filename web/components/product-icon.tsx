/** A product's own logo, on white so every logo reads in both themes. */
export function ProductIcon({
  name,
  lazy = false,
  className = 'size-6',
}: {
  name: string;
  /** For logos far down the page. */
  lazy?: boolean;
  className?: string;
}) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-md bg-white p-[3px] ${className}`}>
      <img
        alt=""
        loading={lazy ? 'lazy' : undefined}
        width={32}
        height={32}
        src={`${process.env.NEXT_PUBLIC_BASE_PATH}/brands/${name}.png`}
        className="size-full object-contain"
      />
    </span>
  );
}
