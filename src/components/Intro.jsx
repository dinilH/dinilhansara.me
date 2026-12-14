'use client';
import {useEffect, useRef, useState} from 'react';
import GradientASCII from './GradientASCII';

const colors = ['#2534dd', '#8a46ef', '#20baff', '#146fe8'];

export default function Intro(){
  const sound = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(()=>{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches || sessionStorage.getItem('dinil-intro-played')) return;
    const audio = sound.current;
    const start = ()=>{
      sessionStorage.setItem('dinil-intro-played','true');
      setVisible(true);
    };
    if(audio.readyState >= 3) start();
    audio.addEventListener('canplay',start,{once:true});
    const timer = setTimeout(start,300);
    return ()=>{
      audio.removeEventListener('canplay',start);
      clearTimeout(timer);
    };
  },[]);
  useEffect(()=>{
    if(!visible) return;
    const audio = sound.current;
    let active = true;
    const play = ()=>audio.play().catch(()=>{});
    const retry = ()=>{if(active && audio.paused) play();};
    play();
    window.addEventListener('click',retry);
    window.addEventListener('keydown',retry);
    return ()=>{
      active = false;
      window.removeEventListener('click',retry);
      window.removeEventListener('keydown',retry);
      audio.pause();
    };
  },[visible]);
  return <><audio ref={sound} preload="auto" src="/assets/aurora-intro.wav"/>
    {visible && <div className="aurora-intro" aria-hidden="true" onAnimationEnd={()=>setVisible(false)}>
      <GradientASCII colors={colors} intro={false} lightMode cellSize={20} glyphOpacity={1} gradientOpacity={0.16} glow={0.65} flicker={0.29} softness={0.86} speed={0.8} grain={0} variation={4}/>
    </div>}
  </>;
}
