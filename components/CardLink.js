import Link from 'next/link';

export default function CardLink({ href, title, prompt, children }) {
  return (
    <Link href={href} className="cardLink">
      <p className="eyebrow">Prompt</p>
      <h2>{title}</h2>
      <p className="prompt">“{prompt}”</p>
      <p>{children}</p>
    </Link>
  );
}
