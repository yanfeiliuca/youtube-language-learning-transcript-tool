import type {NativeRouteProps} from './registry';
import {Reading,Passage} from './Reading';
import {uiStringsFor} from '../../lib/ui-strings';
export default function Refund(p:NativeRouteProps){return <Reading {...p} first={<a className="ss-primary" href="/contact/">{p.content.ctas?.[0]?.label}</a>}>{p.content.sections.map(s=><Passage key={s.id} s={s} ordered={s.id==='cancelling'}>{s.id==='refunds'&&<a href="/">{uiStringsFor(p.config.language).back}</a>}</Passage>)}</Reading>}
