'use client';
import {useEffect, useRef, useState} from 'react';
import {motion} from 'framer-motion';

const entries = [
  {name:'Home',href:'/',id:'home'},
  {name:'About',href:'/about',id:'about'},
  {name:'Works',href:'/works',id:'works'},
];

export default function SiteNav({page='home'}){
  const [collapsed,setCollapsed] = useState(false);
  const [hovered,setHovered] = useState(false);
  const [menuOpen,setMenuOpen] = useState(false);
  const headerRef=useRef(null);

  useEffect(()=>{
    let previous = window.scrollY;
    const update = ()=>{
      const y=window.scrollY;
      if(y<80 || y<previous-3) setCollapsed(false);
      else if(y>previous+3) setCollapsed(true);
      previous=y;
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

  return <header ref={headerRef} className="site-header" onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)} onFocusCapture={()=>setHovered(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))setHovered(false);}}>
    <motion.nav layout transition={{type:'spring',stiffness:340,damping:32}} aria-label="Main navigation" className={collapsed && !hovered && !menuOpen ? 'site-nav is-collapsed':'site-nav'}>
      {entries.map(entry=><motion.a layout key={entry.id} href={entry.href} aria-current={page===entry.id?'page':undefined} className={page===entry.id?'home-link':undefined}>
        {entry.name}
      </motion.a>)}
      <button type="button" className="site-nav__more" aria-label="More options" aria-expanded={menuOpen} aria-controls="site-nav-submenu" onClick={()=>setMenuOpen(open=>!open)}>
        <img src="/assets/more.svg" width="20" height="20" alt=""/>
      </button>
    </motion.nav>
    {menuOpen && <div className="site-nav__submenu" id="site-nav-submenu"><a href="https://drive.google.com/uc?export=download&id=1p1vQtXbetRcUXb3HefBAcEWMsYxxfa5v" target="_blank" rel="noopener noreferrer">Download resume</a></div>}
  </header>;
}
