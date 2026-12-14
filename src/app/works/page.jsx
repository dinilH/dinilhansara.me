import InfiniteMenu from '../../components/InfiniteMenu';
import SiteNav from '../../components/SiteNav';
import Reveal from '../../components/Reveal';
import FooterYear from '../../components/FooterYear';
import './styles.css';

export const metadata = {
  title: 'Works',
  description: 'UX design, product design and development projects by Dinil Hansara.',
  alternates: {canonical: '/works'},
  openGraph: {title: 'Works by Dinil Hansara',url: '/works'}
};

const featured = [
  {title:'AlgoAce 2.0',description:'Design and marketing for a competitive programming initiative.',image:'/assets/AlgoAce20.png',link:'https://www.behance.net/gallery/253287899/AlgoAce-20'},
  {title:'Waypoint Delivery Management System',description:'Delivery operations and tracking experience.',image:'/assets/AlgoAce21.png',link:'https://www.behance.net/gallery/258166845/Waypoint-Delivery-Management-System'},
  {title:'Beyond The Interface',description:'A workshop series exploring ideas beyond traditional UX.',image:'/assets/AlgoAce22.png',link:'https://www.behance.net/gallery/257683183/Beyond-the-Interface-Design-Campaign'},
  {title:'Helakuru Redesign',description:'A heuristic evaluation of the Helakuru experience.',image:'/assets/Rectangle18.png',link:'https://www.behance.net/gallery/251976679/Helakuru-Heuristic-Evaluation'}
];

// Replace sample images in public/assets with screenshots from each project when available.
const more = [
  {title:'SkillConnect',description:'A student community for sharing skills and requesting help.',repository:'SkillConnect',image:'Rectangle16.png',year:2025,stack:['JavaScript','HTML','CSS']},
  {title:'Gavel USJ',description:'The website of the Gavel Club at the University of Sri Jayewardenepura.',repository:'gavel-usj',image:'Rectangle14.png',year:2025,stack:['TypeScript','CSS','JavaScript']},
  {title:'Kids Invitation',description:'A digital invitation project.',repository:'kids-invitation',image:'Rectangle15.png',year:2026,stack:['TypeScript','CSS']},
  {title:'WasteWise',description:'An AI driven waste management ecosystem for more efficient collection routes.',repository:'WasteWise',image:'Rectangle17.png',year:2026,stack:['JavaScript','Python','CSS']},
  {title:'Widasa',description:'An e-learning platform.',repository:'widasa',image:'Rectangle13.png',year:2025,stack:['PHP','HTML']},
  {title:'wibhage.lk',description:'An examination management system.',repository:'wibhage.lk',image:'Rectangle16.png',year:2025,stack:['PHP','Hack']},
  {title:'SheCare',description:'A women’s health platform with AI powered insights and wellness tracking.',repository:'iwb25-138-binary-bots',image:'Rectangle15.png',year:2025,stack:['TypeScript','Ballerina','CSS']},
  {title:'Inventory System Thawalama',description:'An inventory management system for the Divisional Secretary Office of Thawalama.',repository:'InventorySystem-Thawalama',image:'Rectangle17.png',year:2026,stack:['TypeScript','CSS','JavaScript']}
];

export default function Works(){
  return <>
    <SiteNav page="works"/>
    <main className="works-page">
      <div className="works-heading"><h1>Selected works</h1><p>A collection of design and development projects.</p></div>
      <div className="works-menu"><InfiniteMenu items={featured} count={20} tileSize={0.78} roundness={0.2} zoom={1} pullBack={1.4} stretch={0.65} inertia={0.55} autoplay={3} grayscale={false} dim={0.25} intro showInfo theme="light" accentColor="#120f17"/></div>
      <Reveal className="works-list" id="projects"><h2>Projects</h2>
        <div className="works-grid">{more.map(project=><article key={project.repository} className="work-card">
          <img src={`/assets/${project.image}`} alt="" loading="lazy"/>
          <div className="work-card__content">
            <div className="work-card__heading"><h3>{project.title}</h3><span>{project.year}</span></div>
            <p>{project.description}</p>
            <div className="work-card__stack" aria-label="Tech stack">{project.stack.map(tech=><span key={tech}>{tech}</span>)}</div>
            <a href={`https://github.com/dinilH/${project.repository}`} target="_blank" rel="noopener noreferrer">View repository ↗</a>
          </div>
        </article>)}</div>
      </Reveal>
    </main>
    <footer><img src="/assets/line.svg" alt=""/><small>Design crafted by Dinil Hansara ©<FooterYear/></small></footer>
  </>;
}
