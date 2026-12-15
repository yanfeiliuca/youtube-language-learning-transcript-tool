'use client';
import {usePathname} from 'next/navigation';
import type {SiteConfig,Route} from '../../lib/site-config';
import {Header, Footer} from '../Layout';
import {uiStringsFor} from '../../lib/ui-strings';
export function SiteHeader({config,currentPath}:{config:SiteConfig;route?:Route;currentPath?:string}){
 const pathname=usePathname();
 const active=(pathname || currentPath || "/").replace(/\/$/, "");
 const t=uiStringsFor(config.language);
 return <><a className="skip" href="#main">{t.skip}</a><Header brand={<a href="/" className="wordmark"><img width="34" height="34" alt="" src={config.brandLogo ?? undefined}/>{config.brandName}</a>} links={config.nav.map(link=><a key={link.href} aria-current={active===link.href.replace(/\/$/, "")?'page':undefined} href={link.href}>{link.label}</a>)} menuLabel={t.menu}/></>;
}
export function SiteFooter({config}:{config:SiteConfig}){
 return <Footer smallprint={config.footerNote}><div className="foot-links"><strong>{config.brandName}</strong>{config.contactEmail && <a href={`mailto:${config.contactEmail}`}>{config.contactEmail}</a>}</div>{(config.footerGroups ?? []).map((group,i)=><div className="foot-links" key={i}><strong>{group.title}</strong>{group.links.map(link=><a href={link.href} key={link.href}>{link.label}</a>)}</div>)}</Footer>
}
