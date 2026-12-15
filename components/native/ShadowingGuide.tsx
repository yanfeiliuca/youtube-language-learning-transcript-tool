import { Fragment } from 'react';
import { Section, inline } from '../Layout';
import { Reading } from './Reading';
import type { NativeRouteProps } from './registry';

function format(text: string) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((part, i) => {
    if (part.startsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>;
    return <Fragment key={i}>{inline(part)}</Fragment>;
  });
}

export default function ShadowingGuide(props: NativeRouteProps) {
  return <Reading {...props}>
    {props.content.sections.map(section => {
      const blocks = section.body?.split('\n\n') ?? [];
      const lastQuote = blocks.reduce((last, block, i) => block.startsWith('> ') ? i : last, -1);
      const example = lastQuote < 0 ? undefined : <figure className="ss-flow">
        {blocks.slice(0, lastQuote + 1).map((block, i) => block.startsWith('> ') ? (
          <blockquote key={i} className="letter">
            {block.split('\n').map((line, j) => <p key={j}>{format(line.slice(2))}</p>)}
          </blockquote>
        ) : <p key={i}>{format(block)}</p>)}
      </figure>;
      return <Section key={section.id} id={section.id} title={section.title} aside={example} band={section.id === 'guided-repetition'}>
        {blocks.slice(lastQuote + 1).map((block, i) => <p key={i}>{format(block)}</p>)}
        {section.id === 'make-your-worksheet' && <nav className="topics" aria-label="Related pages">
          <a href="/privacy/">Privacy</a>
          <a href="/contact/">Contact us</a>
        </nav>}
      </Section>;
    })}
  </Reading>;
}
