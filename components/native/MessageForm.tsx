'use client';
import {useState} from 'react';
import type {UiStrings} from '../../lib/ui-strings';
import {Field} from '../Layout';
export function MessageForm({t}:{t:UiStrings}){
 const [status,set]=useState<''|'sending'|'sent'|'sendError'>('');
 return <form id="message-form" className="letter" data-shipsite-contact onSubmit={async event=>{
 event.preventDefault(); if(status==='sending')return;
 const form=event.currentTarget; const data=new FormData(form);set('sending');
 try{const r=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(data))});
 if(!r.ok||!(await r.json()).ok)throw new Error(); form.reset();set('sent');}catch{set('sendError')}
 }}>
 <Field label={t.email} htmlFor="reply"><input required type="email" name="email" autoComplete="email" id="reply" maxLength={254} readOnly={status==='sending'}/></Field>
 <Field label={t.message} htmlFor="message"><textarea name="message" id="message" rows={5} required maxLength={5000} readOnly={status==='sending'}/></Field>
 <button type="submit" className="ss-primary" aria-busy={status==='sending'} disabled={status==='sending'}>{status==='sending'?t.sending:t.send}</button>
 <p data-shipsite-status role="status" aria-live="polite">{status&&status!=='sending'?t[status]:null}</p>
 </form>
}
