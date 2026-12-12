import type {NativeRouteProps} from './registry';
import {Reading,Passage} from './Reading';
export default function Terms(p:NativeRouteProps){return <Reading {...p}>{p.content.sections.map(s=><Passage key={s.id} s={s} band={s.id==='accounts-plans'}>{s.id==='your-files'&&<a href="/">{p.content.ctas?.[0]?.label}</a>}</Passage>)}</Reading>}
