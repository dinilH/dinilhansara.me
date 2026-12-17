'use client';
import {useEffect, useRef, useState} from 'react';

const entries = [
  {name:'Home',href:'/',id:'home'},
  {name:'About',href:'/about',id:'about'},
  {name:'Works',href:'/works',id:'works'},
];

export default function SiteNav({page='home'}){
  const [collapsed,setCollapsed] = useState(false);
  const [menuOpen,setMenuOpen] = useState(false);
  const headerRef=useRef(null);

  useEffect(()=>{
    // Measure sustained movement from the last turning point, ignoring bounce.
    let anchor = window.scrollY;
    let compact = false;
    const update = ()=>{
      const limit = document.documentElement.scrollHeight - window.innerHeight;
      const y = Math.max(0, Math.min(window.scrollY, limit));
      anchor = compact ? Math.max(anchor,y) : Math.min(anchor,y);
      const next = compact ? y > 64 && anchor-y < 12 : y >= 80 && y-anchor >= 16;
      if(next !== compact){
        compact = next;
        anchor = y;
        setCollapsed(next);
      }
    };
    update();
    window.addEventListener('scroll',update,{passive:true});
    return ()=>window.removeEventListener('scroll',update);
  },[]);

  useEffect(()=>{
    if(!menuOpen) return;
    const closeOnClick=event=>{
      if(!headerRef.current?.contains(event.target)) setMenuOpen(false);
    };
    const closeOnEscape=event=>{
      if(event.key==='Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown',closeOnClick);
    document.addEventListener('keydown',closeOnEscape);
    return ()=>{
      document.removeEventListener('pointerdown',closeOnClick);
      document.removeEventListener('keydown',closeOnEscape);
    };
  },[menuOpen]);

  return <header ref={headerRef} className="site-header">
    <nav aria-label="Main navigation" className={collapsed && !menuOpen ? 'site-nav is-collapsed':'site-nav'}>
      {entries.map(entry=><a key={entry.id} href={entry.href} aria-current={page===entry.id?'page':undefined} className={page===entry.id?'home-link':undefined}>
        {entry.name}
      </a>)}
      <button type="button" className="site-nav__more" aria-label="More options" aria-expanded={menuOpen} aria-controls="site-nav-submenu" onClick={()=>setMenuOpen(open=>!open)}>
        <img src="/assets/more.svg" width="20" height="20" alt=""/>
      </button>
    </nav>
    {menuOpen && <div className="site-nav__submenu" id="site-nav-submenu"><a href="https://drive.google.com/uc?export=download&id=1jdRyG7Oza_RC8530_Z_WolThtk9DnFpm" target="_blank" rel="noopener noreferrer">Download resume</a></div>}
  </header>;
}
