import { Fragment, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

const TOKEN = /\*\*(.+?)\*\*|\[(.+?)\]\((.+?)\)/g;
const LINK_CLASS = 'text-primary underline underline-offset-2';

export function RichText({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(TOKEN)) {
    const [whole, bold, label, href] = match;
    if (match.index > last) parts.push(text.slice(last, match.index));
    if (bold) {
      parts.push(<strong key={match.index}>{bold}</strong>);
    } else if (href.startsWith('/')) {
      parts.push(
        <Link key={match.index} to={href} className={LINK_CLASS}>
          {label}
        </Link>
      );
    } else {
      parts.push(
        <a key={match.index} href={href} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
          {label}
        </a>
      );
    }
    last = match.index + whole.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <Fragment>{parts}</Fragment>;
}
