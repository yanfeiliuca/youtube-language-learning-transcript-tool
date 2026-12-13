import type {NativeRouteProps} from './registry';
import {Reading,Passage} from './Reading';
export default function Cookies(p:NativeRouteProps){return <Reading {...p}>{p.content.sections.map(s=><Passage key={s.id} s={s} band={s.id==='your-choices'}>{s.id==='your-choices'&&<a href="/">{p.content.ctas?.[0]?.label}</a>}</Passage>)}</Reading>}
