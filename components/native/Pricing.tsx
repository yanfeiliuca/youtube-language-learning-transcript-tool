import type {NativeRouteProps} from './registry';
import {Reading,Passage,links} from './Reading';
import {Section,Faq,Plans} from '../Layout';
import {uiStringsFor} from '../../lib/ui-strings';
export default function Pricing(p:NativeRouteProps){const t=uiStringsFor(p.config.language);return <Reading {...p}>{p.content.sections.map(s=>{const table=s.table;
 if(s.id==='plans')return <Section key={s.id} title={s.title} id={s.id} lead={links(s.body)}><Plans className="[&_.ss-plans]:gap-related">{[0,1,3].map(i=>{const item=s.items?.[i];return item?<article className="tier text-small" key={i}><h3>{item.title}</h3><strong>{i?t.soon:t.cost}</strong><p>{links(item.body)}</p>{i?<p>{links(s.items?.[i+1]?.body)}</p>:<a className="ss-primary" href="/">{t.back}</a>}</article>:null})}</Plans></Section>;
 return <Passage key={s.id} s={s}>{table&&<div className="ss-scroll"><table><thead><tr>{table.columns.map(h=><th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{table.rows.map(row=><tr key={row.cells[0]}>{row.cells.map((cell,i)=>i?<td key={i}>{cell}</td>:<th scope="row" key={i}>{cell}</th>)}</tr>)}</tbody></table><time dateTime={table.lastCheckedAt}>{table.lastCheckedAt}</time></div>}</Passage>})}
 <Section title={t.priceQuestions}><Faq items={(p.content.faq??[]).map(x=>({...x,answer:links(x.answer)}))}/></Section></Reading>}
