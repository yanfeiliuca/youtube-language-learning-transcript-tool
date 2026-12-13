import type {NativeRouteProps} from './registry';
import {Reading,Passage} from './Reading';
import {MessageForm} from './MessageForm';
import {uiStringsFor} from '../../lib/ui-strings';
export default function Contact(p:NativeRouteProps){return <Reading {...p} first={<MessageForm t={uiStringsFor(p.config.language)}/>}>{p.content.sections.map(s=><Passage key={s.id} s={s} band={s.id==='what-we-cannot-do'}>{s.id==='closing'&&<a href="/">{p.content.ctas?.[1]?.label}</a>}</Passage>)}</Reading>}
