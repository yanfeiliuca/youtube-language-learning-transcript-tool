import { inline, HeroTool, Section, Points, Faq, Closing } from '../Layout';
import { SiteHeader, SiteFooter } from '../site/SiteChrome';
import { uiStringsFor } from '../../lib/ui-strings';
import type { NativeRouteProps } from './registry';
import { CueSheet } from './CueSheet';

export default function Home({ content, config, route }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const action = <a className="ss-primary" href="#cue-sheet">{content.ctas?.[0]?.label}</a>;
  const sections = content.sections.map(s => {
    if (s.id === 'closing') return <Closing key={s.id} id={s.id} title={s.title} line={s.body} action={action} />;
    const items = (s.steps || s.items || []).map(x => ({title:x.title,text:x.body}));
    const example = s.id === 'import-and-timestamps' ? (
      <div className="ss-scroll"><table>
        <caption>Example subtitle cues</caption>
        <thead><tr><th scope="col">Time</th><th scope="col">Line</th></tr></thead>
        <tbody>
          <tr><td>00:01–00:03</td><td>I missed the bus.</td></tr>
          <tr><td>00:04–00:06</td><td>I'll walk instead.</td></tr>
        </tbody>
      </table></div>
    ) : s.id === 'practice-and-export' ? (
      <figure>
        <img src="/images/selected-intervals.webp" width="1260" height="364" alt="Two intervals retain their positions when the other intervals are left out." />
        <figcaption>Original cues above, selected cues below.</figcaption>
      </figure>
    ) : undefined;
    return <Section aside={s.steps ? undefined : example} key={s.id} id={s.id} title={s.title} lead={s.body} band={!!s.steps}>
      {s.steps && example}
      {s.id === 'limits' ? <div className="ss-scroll"><table>
        <thead><tr><th scope="col">Topic</th><th scope="col">What to expect</th></tr></thead>
        <tbody>{items.map(item => <tr key={item.title}><th scope="row">{item.title}</th><td>{inline(item.text)}</td></tr>)}</tbody>
      </table></div> : <Points ordered={!!s.steps} items={items} />}
      {s.id === 'practice-and-export' && <p><a href="/guides/shadow-with-subtitles/">Shadowing with subtitles: a short practice session</a></p>}
    </Section>;
  });
  const questions = content.faq?.length ? <Section key="questions" title={t.faqTitle}><Faq items={content.faq} /></Section> : null;
  if (questions) sections.splice(Math.max(0, sections.length - 1), 0, questions);
  return <>
    <SiteHeader config={config} route={route} />
    <main id="main">
      <HeroTool title={content.h1} intro={content.heroText}><CueSheet t={t} /></HeroTool>
      {sections}
    </main>
    <SiteFooter config={config} />
  </>;
}
