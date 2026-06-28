import Link from 'next/link';

export default function Header() {
  return (
    <header className="header">
      <Link href="/" className="brand">Sweetpotato Decision Support Demo</Link>
      <nav>
        <Link href="/variety-fit">Variety fit</Link>
        <Link href="/harvest">Harvest + irrigation</Link>
        <Link href="/skinning-risk">Skinning risk</Link>
      </nav>
    </header>
  );
}
