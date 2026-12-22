import Link from 'next/link';
export const metadata = { title: 'Page not found' };
export default function NotFound() {
  return <main style={{ minHeight: '100svh', display: 'grid', placeContent: 'center', justifyItems: 'center', gap: 18, padding: 24, textAlign: 'center' }}>
    <h1 style={{ fontSize: 'clamp(38px,6vw,72px)' }}>This path ends here</h1><p>The page you asked for has moved or never existed.</p><Link href="/">Go to the front page</Link></main>;
}
