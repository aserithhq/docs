import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="ds-hub" style={{ display: 'grid', placeItems: 'center' }}>
      <div style={{ maxWidth: 460, textAlign: 'center' }}>
        <p className="ds-hub-eyebrow">404</p>
        <h1 style={{ fontSize: 32, margin: '0 0 12px' }}>Page not found</h1>
        <p style={{ color: 'hsl(var(--c-sub))', margin: '0 0 24px', lineHeight: 1.6 }}>
          That documentation page does not exist or may have moved to a different product.
        </p>
        <Link href="/" className="ds-hub-cta">
          Return to Aserith Docs
        </Link>
      </div>
    </div>
  );
}
