import Image from 'next/image';

export function ProductIcon({ name, className = '' }: { name: string; className?: string }) {
  return (
    <Image
      unoptimized
      alt=""
      aria-hidden="true"
      width={32}
      height={32}
      src={`${process.env.NEXT_PUBLIC_BASE_PATH}/brands/${name}.png`}
      className={'product-icon ' + className}
    />
  );
}
