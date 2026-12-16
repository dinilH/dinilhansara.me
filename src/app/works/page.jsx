import InfiniteMenu from '../../components/InfiniteMenu';
import SiteNav from '../../components/SiteNav';
import Reveal from '../../components/Reveal';
import SiteFooter from '../../components/SiteFooter';
import './styles.css';

export const metadata = {
  title: 'Works',
  description: 'UX design, product design and development projects by Dinil Hansara.',
  alternates: {canonical: '/works'},
  openGraph: {title: 'Works by Dinil Hansara',url: '/works'}
};

const sphereItems = [
  {title:'Waypoint Delivery System case study',description:'A delivery management system for waypoint group - UI/UX design',image:'/assets/Waypoint.png',link:'https://www.behance.net/gallery/258166845/Waypoint-Delivery-Management-System'},
  {title:'Beyond the Interface',description:"I'm hosting a workshop series exploring the concepts beyond traditional UX",image:'/assets/Beyond%20the%20Interface.png',link:'https://www.youtube.com/playlist?list=PLKnmcuYJ9b3o'},
  {title:'Nexus Wheelchair case study',description:'Nexus Wheelchair pairs a smart electric wheelchair with a companion app connected to a live volunteer network, plus a caretaker portal for family visibility.',image:'/assets/Nexus.png',link:'https://www.behance.net/gallery/254440321/Nexus-Wheelchair-UIUX-case-study'},
  {title:'Helakuru Case Study',description:'Conducted a heuristic evaluation of Sri Lanka’s leading super app, Helakuru, identifying critical usability issues and proposing redesign directions.',image:'/assets/Helakuru.png',link:'https://www.behance.net/gallery/251976679/Helakuru-Heuristic-Evaluation'},
  {title:'AlgoAce 2.0',description:'As the Head of Design, led design campaign of a competitive programming initiative. Grew delegate reach 3x.',image:'/assets/AlgoAce20.png',link:'https://www.behance.net/gallery/253287899/AlgoAce-20'}
];

// Add an image filename to replace the default GitHub cover.
const more = [
  {title:'Gavel USJ',description:'The official website of the Gavel Club at the University of Sri Jayewardenepura.',repository:'gavel-usj',link:'https://www.gavel.sjp.ac.lk',linkLabel:'Visit website ↗',image:'GavelUSJ.png',year:2025,stack:['UI/UX','Next.js','MongoDB']},
  {title:'EmoVision XR',description:'Making real human connections in an Extended Reality era',link:'https://www.behance.net/gallery/247236263/EmoVision-XR',image:'EmoVision-XR.png' ,year:2025 ,stack:['UI/UX','Figma','XR']},
  {title:'SkillConnect',description:'A platform for sharing skills and requesting help. Students can share their knowledge and learn from skills from other.',repository:'SkillConnect',image:'SkillConnect.png',year:2025,stack:['MERN Stack','Full Stack Dev']},
  {title:'WasteWise',description:'Smart waste management ecosystem for more efficient waste management andcollection routes.',repository:'WasteWise',year:2026,stack:[ 'Python','React Native','MERN Stack']},
  {title:'Kidsvite',description:'Collection of elegant digital invitations for kids celebrations.',link:'https://kids-invitation.vercel.app/',image:'Invite-v1.png',imagePosition:'bottom',linkLabel:'Visit website ↗',year:2026,stack:['UI/UX','Next.js','Supabase']},
  {title:'SheCare',description:'Our team\'s women\’s health platform won the Most Popular Innovation award at Choreo Labs Innovate with Ballerina competition.',repository:'iwb25-138-binary-bots',image:'Ballerina.png',year:2025,stack:['React','Ballerina']},
  {title:'Inventory System Thawalama',description:'Official inventory management system of the Divisional Secretary Office of Thawalama, Galle.',link:'https://inventory-system-thawalama.vercel.app/',linkLabel:'Visit website ↗',year:2026,stack:['React','Firebase']},
  {title:'Widasa',description:'An e-learning platform.',repository:'widasa',year:2023,stack:['UI','PHP','HTML','CSS']},
  {title:'wibhage.lk',description:'An examination management system built using php.',repository:'wibhage.lk',year:2023,stack:['PHP','SQL','HTML','CSS']},
  
];



export default function Works(){
  return <>
    <SiteNav page="works"/>
    <main className="works-page">
      <div className="works-heading"><h1>Selected works</h1><p>A collection of design and development projects.</p></div>
      <div className="works-menu"><InfiniteMenu items={sphereItems} count={20} tileSize={0.8} roundness={0.2} zoom={1.1} pullBack={1.5} stretch={0} inertia={0.55} autoplay={2.5} grayscale={false} dim={0.75} intro showInfo theme="light" accentColor="#120f17"/></div>
      <Reveal className="works-list" id="projects" immediate><h2>Other Projects</h2>
        <div className="works-grid">{more.map(project=><Reveal as="article" key={project.link ?? project.repository} className="work-card">
          <img src={`/assets/${project.image ?? "github-cover.svg"}`} style={{objectPosition:project.imagePosition}} alt="" loading="lazy"/>
          <div className="work-card__content">
            <div className="work-card__heading"><h3>{project.title}</h3>{project.year && <span>{project.year}</span>}</div>
            <p>{project.description}</p>
            {project.stack && <div className="work-card__stack" aria-label="Tech stack">{project.stack.map(tech=><span key={tech}>{tech}</span>)}</div>}
            <a href={project.link ?? `https://github.com/dinilH/${project.repository}`} target="_blank" rel="noopener noreferrer">{project.linkLabel ?? (project.link ? 'View case study ↗' : 'View repository ↗')}</a>
          </div>
        </Reveal>)}</div>
      </Reveal>
    </main>
    <SiteFooter/>
  </>;
}
