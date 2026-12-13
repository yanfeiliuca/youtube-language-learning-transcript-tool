const id = prefix => prefix + crypto.randomUUID().replaceAll('-', '').slice(0,16);
const respond = status => Response.json({ok:status===200},{status,headers:{'Cache-Control':'no-store'}});
const tags = new Set('probe retry moment offer offer_id tier tier_id product product_id variant experiment experiment_id reason error error_code code where format operation tool capability plan source state'.split(' '));
export async function submit(request,env) {
 const {pathname,origin} = new URL(request.url);
 if(request.method!=='POST') return respond(405);
 if(request.headers.has('origin') && request.headers.get('origin')!==origin) return respond(403);
 if(Number(request.headers.get('content-length'))>24000) return respond(413);
 const raw=await request.text(); if(raw.length>24000) return respond(413);
 let body; try{body=JSON.parse(raw)}catch{return respond(400)}
 if(!body || typeof body!=='object') return respond(400);
 const now=new Date().toISOString();
 const path=typeof body.path==='string' && /^\/[a-z0-9/-]{0,120}$/.test(body.path)?body.path:'/';
 try {
 if(pathname==='/api/_site/events') {
  if(typeof body.name!=='string'|| !/^[a-z][a-z0-9_]{1,39}$/.test(body.name) || ['checkout_started','checkout_completed','purchase','refund'].includes(body.name))return respond(400);
  const props=Object.fromEntries(Object.entries(body.props||{}).filter(([k,v])=>tags.has(k)&&(['boolean','number'].includes(typeof v)||typeof v==='string'&&/^[a-zA-Z0-9_.:-]{1,80}$/.test(v))));
  if(body.name==='page_view' && body.props?.entrance===true) props.entrance=true;
  await env.DB.prepare('INSERT INTO shipsite_events(id,name,path,props,occurred_at,sid) VALUES(?,?,?,?,?,?)').bind(id('evt_'),body.name,path,JSON.stringify(props),now,'').run();
 }else{
  const email=String(body.email||'').trim(), message=String(body.message||'').trim(),name=String(body.name||'').trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||!message||message.length>5000||name.length>100)return respond(400);
  const minute=Math.floor(Date.now()/60000);
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(minute+':'+request.headers.get('cf-connecting-ip')));
  const bucket=Array.from(new Uint8Array(bytes)).join('-');
  await env.DB.prepare('DELETE FROM rate_limits WHERE minute < ?').bind(minute-1).run();
  const row=await env.DB.prepare('INSERT INTO rate_limits VALUES(?,?,1) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits').bind(bucket,minute).first();
  if(row.hits>8)return respond(429);
  await env.DB.prepare('INSERT INTO shipsite_contact_messages(id,path,payload,created_at) VALUES(?,?,?,?)').bind(id('msg_'),'/contact/',JSON.stringify({name,email,message}),now).run();
 }
 return respond(200);
 }catch{return respond(503)}
}
