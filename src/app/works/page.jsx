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
  {title:'Waypoint Delivery Management System',description:'Delivery operations and tracking experience.',image:'/assets/Waypoint.png',link:'https://www.behance.net/gallery/258166845/Waypoint-Delivery-Management-System'},
  {title:'Beyond The Interface',description:'A workshop series exploring ideas beyond traditional UX.',image:'/assets/Beyond%20the%20Interface.png',link:'https://www.behance.net/gallery/257683183/Beyond-the-Interface-Design-Campaign'},
  {title:'Helakuru Redesign',description:'A heuristic evaluation of the Helakuru experience.',image:'/assets/Helakuru.png',link:'https://www.behance.net/gallery/251976679/Helakuru-Heuristic-Evaluation'}
];

// Add an image filename to replace the default GitHub cover.
const more = [
  {title:'SkillConnect',description:'A student community for sharing skills and requesting help.',repository:'SkillConnect',image:'SkillConnect.png',year:2025,stack:['JavaScript','HTML','CSS']},
  {title:'Gavel USJ',description:'The website of the Gavel Club at the University of Sri Jayewardenepura.',repository:'gavel-usj',image:'GavelUSJ.png',year:2025,stack:['TypeScript','CSS','JavaScript']},
  {title:'Kids Invitation',description:'A digital invitation project.',repository:'kids-invitation',image:'Invite-v1.png',imagePosition:'bottom',year:2026,stack:['TypeScript','CSS']},
  {title:'WasteWise',description:'An AI driven waste management ecosystem for more efficient collection routes.',repository:'WasteWise',year:2026,stack:['JavaScript','Python','CSS']},
  {title:'Widasa',description:'An e-learning platform.',repository:'widasa',year:2025,stack:['PHP','HTML']},
  {title:'wibhage.lk',description:'An examination management system.',repository:'wibhage.lk',year:2025,stack:['PHP','Hack']},
  {title:'SheCare',description:'A women’s health platform with AI powered insights and wellness tracking.',repository:'iwb25-138-binary-bots',image:'Ballerina.png',year:2025,stack:['TypeScript','Ballerina','CSS']},
  {title:'Inventory System Thawalama',description:'An inventory management system for the Divisional Secretary Office of Thawalama.',repository:'InventorySystem-Thawalama',year:2026,stack:['TypeScript','CSS','JavaScript']}
];

const sphereItems = [
  ...featured,
  {title:'Nexus Wheelchair App', description:'Wheelchair app design for IX’25.', image:'/assets/Nexus.png', link:'https://lnkd.in/p/ghkfwKPr'},
  {title:'Artemia', description:'First runner-up at the Artemia designathon.', image:'/assets/Artemia2.0.png', link:'https://lnkd.in/p/ghZunu6M'},
  ...more.map(({title, description, image = "github-cover.svg", imagePosition, repository}) => ({
    title, description, imagePosition, image: '/assets/' + image, link: 'https://github.com/dinilH/' + repository
  }))
];

export default function Works(){
  return <>
    <SiteNav page="works"/>
    <main className="works-page">
      <div className="works-heading"><h1>Selected works</h1><p>A collection of design and development projects.</p></div>
      <div className="works-menu"><InfiniteMenu items={sphereItems} count={sphereItems.length} tileSize={0.64} roundness={0.2} zoom={1} pullBack={1.4} stretch={0} inertia={0.55} autoplay={3} grayscale={false} dim={0.25} intro showInfo theme="light" accentColor="#120f17"/></div>
      <Reveal className="works-list" id="projects"><h2>Projects</h2>
        <div className="works-grid">{more.map(project=><article key={project.repository} className="work-card">
          <img src={`/assets/${project.image ?? "github-cover.svg"}`} style={{objectPosition:project.imagePosition}} alt="" loading="lazy"/>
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
