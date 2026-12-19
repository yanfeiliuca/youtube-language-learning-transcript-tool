import type {NativeRouteProps} from './registry';
import {Reading,Passage,links} from './Reading';
import {MessageForm} from './MessageForm';
import {uiStringsFor} from '../../lib/ui-strings';
export default function Contact(p:NativeRouteProps){return <Reading {...p} first={<MessageForm t={uiStringsFor(p.config.language)}/>}>{p.content.sections.map(s=><Passage key={s.id} s={{...s,items:[]}} band={s.id==='what-we-cannot-do'}>
 {s.items?.length ? <div className="ss-scroll"><table><tbody>
   {s.items.map(item=><tr key={item.title}><th scope="row">{item.title}</th><td>{links(item.body)}</td></tr>)}
 </tbody></table></div> : null}
 {s.id==='closing' &&<a href="/">{p.content.ctas?.[1]?.label}</a>}</Passage>)}</Reading>}
