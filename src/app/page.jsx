'use client';
import React, {useLayoutEffect, useRef, useState} from 'react';

import Intro from '../components/Intro';
import SiteFooter from '../components/SiteFooter';
import BounceCards from '../components/BounceCards';
import SpotlightCard from '../components/SpotlightCard';
import SiteNav from '../components/SiteNav';
import Reveal from '../components/Reveal';
import ScrollDepth from '../components/ScrollDepth';


const behance = 'https://www.behance.net/dinilhan';
const linkedin = 'https://www.linkedin.com/in/dinilhansara';
const highlights = [
  ['AlgoAce 2.0','AlgoAce20','I led the design and marketing campaign of AlgoAce 2.0 competitive programming initiative.','#3e7100','https://www.behance.net/gallery/253287899/AlgoAce-20','Group21'],
  ['Artemia 1.0','Artemia2.0','Led the team to become 1st Runner-Up at Artemia 1.0 Designathon.','#b200ca','https://lnkd.in/p/ghZunu6M','Group20'],
  ['WayPoint','Waypoint','A delivery management system that streamlines delivery operations and tracking.','#9275ef','https://www.behance.net/gallery/258166845/Waypoint-Delivery-Management-System','Group22'],
  ['Beyond The Interface','Beyond%20the%20Interface','I started Beyond the Interface, a workshop series exploring ideas beyond traditional UX.','#bd1107','https://www.youtube.com/playlist?list=PLKnmcuYJ9b3o','Group23'],
].map(([alt,image,description,color,url,icon])=>({alt,src:'/assets/'+image+'.png',description,color,url,icon:'/assets/'+icon+'.svg'}));
const awards=[
  ['Artemia 1.0 Designathon Runners-up','Artemia2.0','https://lnkd.in/p/ghZunu6M'],
  ['IX’25 Designathon Top 10','IX%2725','https://lnkd.in/p/ghkfwKPr'],
  ['WSO2 Innovate with Ballerina Most popular award','Ballerina','https://lnkd.in/p/gn6UMyjA']
];
const projects=[
  ['Waypoint Delivery Management System','Waypoint2','https://www.figma.com/design/CEy83dqG3C0QnMooOHoacq/SparkX_Designathon?node-id=551-10724'],
  ['Nexus Wheelchair App','Nexus','https://lnkd.in/p/ghkfwKPr'],
  ['Helakuru Redesign','Helakuru','https://www.behance.net/gallery/251976679/Helakuru-Heuristic-Evaluation']
];
const external = {target:'_blank', rel:'noopener noreferrer'};

function Highlights(){
  const audio = useRef(null);
  function hover(index){
    const sound = audio.current;
    sound.pause();
    sound.currentTime = 0;
    if(index >= 0) sound.play().catch(()=>{});
  }
  const frame = useRef(null);
  const [width,setWidth] = useState(0);
  useLayoutEffect(()=>{
    const measure = ()=>setWidth(frame.current.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame.current);
    return ()=>observer.disconnect();
  },[]);
  const card = Math.min(250,width * .36);
  const spread = Math.min(130, Math.max(0,(width - card * 1.48)/(highlights.length - 1)));
  const positions = highlights.map((_,i)=>{
    const offset = i - (highlights.length - 1)/2;
    const edge = Math.abs(offset) === 1.5;
    return 'rotate(' + (edge ? Math.sign(offset)*7 : offset*-3) + 'deg) translate(' + offset*spread + 'px,' + (edge ? card*.105 : i===1 ? card*.04 : 0) + 'px)';
  });
  return <Reveal id="works" className="highlights"><audio ref={audio} preload="auto" src="/assets/hover.wav"/><h2>Portfolio Highlights</h2><div className="fan" ref={frame}>
    {width>0 && <BounceCards images={highlights} containerWidth="100%" containerHeight={card*1.6} cardSize={card} transformStyles={positions} pushDistance={Math.min(45,width*.035)} hoverScale={1.02} bounciness={.45} animationDelay={.3} animationStagger={.03} borderWidth={0} borderColor="#ababab" radius={card*25/219} shadow={false} style={{'--bounce-cards-aspect-ratio':'217 / 286'}} onHoverChange={hover} onCardClick={i=>window.open(highlights[i].url,'_blank','noopener,noreferrer')}/>}
  </div></Reveal>;
}

function CardRail({title,items}){
  const track=useRef(null);
  const [ends,setEnds]=useState([true,false]);
  function sync(){
    const el=track.current;
    const atStart = el.scrollLeft < 1;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1;
    setEnds(previous => previous[0] === atStart && previous[1] === atEnd ? previous : [atStart, atEnd]);
  }
  useLayoutEffect(()=>{
    const observer=new ResizeObserver(sync);
    observer.observe(track.current);
    return ()=>observer.disconnect();
  },[]);
  function move(direction){
    const el=track.current;
    el.scrollBy({left:direction*(el.children[1].offsetLeft-el.children[0].offsetLeft),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  return <Reveal className="column collection" id={title.toLowerCase()}>
    <div className="rail-heading"><h2>{title}</h2><div>{['Previous','Next'].map((label,i)=><button key={label} disabled={ends[i]} onClick={()=>move(i?1:-1)} aria-label={label+' '+title.toLowerCase()}><img src={'/assets/Frame'+(22-i)+'.svg'} alt=""/></button>)}</div></div>
    <div className="track" ref={track} onScroll={sync} tabIndex={0} aria-label={title}>{items.map(([name,img,url])=><SpotlightCard key={name} theme="light"><a href={url} {...external}><img className="cover" src={'/assets/'+img+'.png'} alt=""/><img className="open-icon" src={'/assets/Group'+(img==='Helakuru'?19:18)+'.svg'} alt=""/><strong>{name}</strong></a></SpotlightCard>)}</div>
    {title==='Projects' && <a className="view-more" href="/works">View more</a>}
  </Reveal>;
}

export default function Home(){
  return <><Intro/><SiteNav page="home"/>
<main><Reveal immediate className="column intro" id="about"><div className="hero"><img src="/assets/dinil%20pic.png" width="71" height="72" alt="Dinil Hansara"/><h1>I build experiences around products</h1></div>
  <p>I'm <strong>Dinil Hansara</strong>, a UI/UX and product designer and front-end designer based in Colombo, Sri Lanka. I design digital products that are clear, useful and grounded in real business outcomes.</p>
  <p>Currently an undergraduate at the University of Sri Jayewardenepura with freelance UI/UX design experience since 2023. Also I build what I design.I'm open to UI/UX design, product design and UI/UX engineering internships from January 2027.</p>
  <div className="social"><h3>Most of my works are on</h3><div>{[['Behance',behance],['Linkedin',linkedin]].map(([name,url])=><a key={name} href={url} {...external}>{name}<img src="/assets/arrow.svg" width="16" height="16" alt=""/></a>)}</div></div></Reveal>
  <ScrollDepth><Highlights/></ScrollDepth><CardRail title="Achievements" items={awards}/><CardRail title="Projects" items={projects}/>
  <Reveal className="column contact" id="contact"><h2>Let’s build something meaningful.</h2><p>Open to UX Design, Product Design and UI/UX Engineering internships.</p><a href={linkedin} {...external}>Connect on LinkedIn ↗</a></Reveal></main>
  <SiteFooter/></>;
}



