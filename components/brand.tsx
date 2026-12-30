import Image from 'next/image';
import Link from 'next/link';

export function BrandMark({className = ''}: {className?: string}) {
  return <Image className={`brand-mark ${className}`} src="/brand/inspired-verses-mark.png" width={512} height={512} alt="" unoptimized />;
}

export function BrandLogo() {
  return <Link href="/" className="logo" aria-label="Inspired Verses International home">
    <BrandMark />
    <span className="brand-wordmark"><strong>INSPIRED VERSES</strong><small>INTERNATIONAL</small></span>
  </Link>;
}
