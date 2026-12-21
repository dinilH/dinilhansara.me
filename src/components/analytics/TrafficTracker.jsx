'use client';
import {useEffect} from 'react';
import {usePathname, useSearchParams} from 'next/navigation';
import {nextSession, publicPages} from '../../lib/analytics/session';

let memorySession;
let lastPage;
const key = 'portfolio-traffic-session';

export default function TrafficTracker() {
  const path = usePathname();
  const search = useSearchParams().toString();
  useEffect(() => {
    if (!publicPages.has(path)) {lastPage = undefined; return;}
    if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;
    const pageKey = path + '?' + search;
    if (lastPage === pageKey) return;
    lastPage = pageKey;
    let previous = memorySession;
    try {previous = JSON.parse(sessionStorage.getItem(key)) || previous;} catch {}
    const session = nextSession({previous, path, search, referrer:document.referrer,
      hostname:window.location.hostname, now:Date.now(), newId:()=>crypto.randomUUID()});
    memorySession = session;
    try {sessionStorage.setItem(key,JSON.stringify(session));} catch {}
    const device = window.innerWidth < 768 ? 'mobile' : window.innerWidth < 1024 ? 'tablet' : 'desktop';
    const event = {...session, eventId:crypto.randomUUID(), path, device};
    fetch('/api/traffic', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify(event), keepalive:true
    }).catch(() => {});
  },[path,search]);
  return null;
}
