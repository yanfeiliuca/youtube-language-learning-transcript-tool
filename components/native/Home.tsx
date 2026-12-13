import { HeroTool, Section, Points, Faq, Closing } from '../Layout';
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
    return <Section key={s.id} id={s.id} title={s.title} lead={s.body} band={!!s.steps}>
      <Points ordered={!!s.steps} items={items} />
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
