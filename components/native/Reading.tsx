import type {ReactNode} from 'react';
import {Section,Points} from '../Layout';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import type {NativeRouteProps} from './registry';
export function links(text='') {return text.split(/(\[[^\]]+\]\(\/[^)]*\))/g).map((chunk,i)=>{const m=chunk.match(/^\[([^\]]+)\]\((\/[^)]*)\)$/);return m?<a key={i} href={m[2]}>{m[1]}</a>:chunk})}
export function Reading({config,content,route,children,first}:{children:ReactNode;first?:ReactNode}&NativeRouteProps){
 return <><SiteHeader config={config} route={route}/><main id="main" className="reading">
 <Section level={1} title={content.h1} lead={links(content.heroText)} className={route.path === '/privacy/' || route.path === '/guides/shadow-with-subtitles/' || content.sections.some(s=>s.id==="plans")?"policy-top [&_h1]:text-5":"policy-top"}>
 {config.contactEmail && ["/contact/", "/terms/", "/privacy/", "/cookies/", "/refund/"].includes(route.path) && (
   <p>Email: <a href={`mailto:${config.contactEmail}`}>{config.contactEmail}</a></p>
 )}
 {first}</Section>
 {children}</main><SiteFooter config={config}/></>
}
export function Passage({s,band,children,ordered}:{s:NativeRouteProps['content']['sections'][number];band?:boolean;children?:ReactNode;ordered?:boolean}){
 return <Section title={s.title} lead={links(s.body)} id={s.id} band={band}>
 {s.items?.length?<Points ordered={ordered} items={s.items.map(x=>({title:x.title,text:links(x.body)}))}/>:null}
 {children}</Section>
}
