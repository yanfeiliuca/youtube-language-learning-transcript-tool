import type {NativeRouteProps} from './registry';
import {Reading,Passage} from './Reading';
export default function Privacy(p:NativeRouteProps){return <Reading {...p} first={<nav className="topics">{p.content.sections.map(s=><a key={s.id} href={'#'+s.id}>{s.title}</a>)}</nav>}>{p.content.sections.map(s=><Passage key={s.id} s={s} band={s.id==='your-files'}>{s.id==='your-files'&&<a href="/">{p.content.ctas?.[0]?.label}</a>}</Passage>)}</Reading>}
