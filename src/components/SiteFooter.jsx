import FooterYear from './FooterYear';

const links = [
  {name: 'LinkedIn', href: 'https://www.linkedin.com/in/dinilhansara', icon: 'linkedin'},
  {name: 'Behance', href: 'https://www.behance.net/dinilhan', icon: 'behance'},
  {name: 'YouTube', href: 'https://www.youtube.com/channel/UCB0eJqGr7cq4phEAFVfmKMA/', icon: 'youtube'},
  {name: 'Email', href: 'mailto:dinilhansara@gmail.com', icon: 'email'}
];

function SocialIcon({type}) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
    {type === 'linkedin' && <path d="M5 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM3 9h4v12H3Zm6 0h4v1.6c.8-1.2 1.9-1.9 3.6-1.9 3 0 4.4 1.8 4.4 5.2V21h-4v-6.4c0-1.6-.5-2.5-1.9-2.5S13 13.2 13 14.6V21H9Z"/>}
    {type === 'behance' && <><path d="M2 5h6c3 0 4.5 1.3 4.5 3.5 0 1.4-.7 2.4-1.8 2.9 1.5.4 2.3 1.6 2.3 3.3 0 2.7-2 4.3-5 4.3H2Zm3 5.5h2.7c1.2 0 1.8-.5 1.8-1.5S8.9 7.5 7.7 7.5H5Zm0 6h3c1.4 0 2-.6 2-1.7S9.3 13 8 13H5ZM15 5h6v2h-6Z"/><path fillRule="evenodd" d="M23 14.5h-6.8c.1 1.5.9 2.3 2.3 2.3.9 0 1.5-.4 1.8-1h2.5c-.7 2.2-2.2 3.4-4.4 3.4-3.2 0-5-2.1-5-5.4s1.9-5.5 5-5.5c3 0 4.8 2 4.6 6.2Zm-6.8-2h4c-.2-1.3-.8-1.9-2-1.9s-1.8.7-2 1.9Z"/></>}
    {type === 'youtube' && <path fillRule="evenodd" d="M22 7.2c-.2-1.1-1-1.9-2.1-2.1C18.1 4.7 12 4.7 12 4.7s-6.1 0-7.9.4C3 5.3 2.2 6.1 2 7.2c-.4 1.6-.4 4.8-.4 4.8s0 3.2.4 4.8c.2 1.1 1 1.9 2.1 2.1 1.8.4 7.9.4 7.9.4s6.1 0 7.9-.4c1.1-.2 1.9-1 2.1-2.1.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8ZM10 15.5v-7l6 3.5Z"/>}
    {type === 'email' && <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></g>}
  </svg>;
}

export default function SiteFooter() {
  return <footer>
    <img src="/assets/line.svg" alt=""/>
    <div className="footer-socials" aria-label="Social and contact links">
      {links.map(({name, href, icon}) => <a key={icon} href={href}
        {...(icon === 'email' ? {} : {target: '_blank', rel: 'noopener noreferrer'})}>
        <SocialIcon type={icon}/><span>{name}</span>
      </a>)}
    </div>
    <small>Design crafted by Dinil Hansara ©<FooterYear/></small>
  </footer>;
}
