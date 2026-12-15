import SiteNav from '../../components/SiteNav';
import Reveal from '../../components/Reveal';
import FooterYear from '../../components/FooterYear';
import './styles.css';

export const metadata = {
  title: 'About',
  description: 'Meet Dinil Hansara, a UX designer in Sri Lanka working across digital product design and UI/UX engineering.',
  alternates: {canonical: '/about'},
  openGraph: {title: 'About Dinil Hansara',url: '/about'}
};

export default function About(){
  return <>
    <SiteNav page="about"/>
    <main className="about-page">
      <Reveal className="about-page__intro">
        <img src="/assets/dinil%20pic.png" width="96" height="96" alt="Dinil Hansara"/>
        <div><h1>About Dinil</h1><p>UX designer based in Sri Lanka</p></div>
      </Reveal>
      <Reveal className="about-page__body">
        <h3>Good UX isn't decoration. It's revenue.</h3><br/>
        <p>I'm Dinil Hansara, a UI/UX and product designer and front-end builder based in Colombo, Sri Lanka. I am an ICT undergraduate at the University of Sri Jayewardenepura, and I design products that people can actually use and businesses can measure.</p>
        <p>Every confusing screen has a cost: abandoned sign-ups, support tickets, churned users, rework for engineers. I start with how people think, decide and get stuck, using human-computer interaction principles and usability research. Then I turn that into clear flows and interfaces that lift conversion, cut support load and reduce rebuilds.</p>
        <p>I don't stop at Figma. I build my designs into functional products.</p>
        <div className="about-page__links"><a href="/works">Explore my work</a><a href="https://www.linkedin.com/in/dinilhansara" target="_blank" rel="noopener noreferrer">Connect on LinkedIn</a></div>
      </Reveal>
      <Reveal className="about-page__experience" id="experience">
        <h2>Experience</h2>
        <div className="experience-timeline">
          <article>
            <span className="experience-timeline__date">2023 – Present</span>
            <h3>Freelance UI/UX Designer</h3>
            <p>Designing digital products and interfaces for clients, from research and early concepts to flows, prototypes and visual design.</p>
          </article>
          <article>
            <span className="experience-timeline__date">2022 – Present</span>
            <h3>Richmond Live</h3>
            <p>Live broadcast crew member and video editor, contributing to live production and post-production work.</p>
          </article>
        </div>
      </Reveal>
      <Reveal className="about-page__recognition" id="recognition">
        <h2>Recognition</h2>
        <div className="about-page__articles">
          <article><strong>Island 4th in Engineering Technology, 2022 A/L <small>Sri Lanka</small></strong><small>Ranked 4th island-wide in the Engineering Technology stream at the 2022 G.C.E. Advanced Level examination, one of Sri Lanka's toughest school examinations.</small></article>
        </div>
      </Reveal>
      <Reveal className="about-page__writings" id="writings">
        <h2>Writings</h2>
        <div className="about-page__articles">
          <a href="https://medium.com/@dragonhansara/ux-was-designed-for-people-what-about-ai-agents-3bf90c649374" target="_blank" rel="noopener noreferrer">
            <span className="about-page__article-icon" aria-hidden="true">▤</span>
            <span><strong>UX Was Designed for People. What About AI Agents?</strong><small>How digital services can help AI agents understand, navigate and act reliably.</small></span>
          </a>
          <a href="https://www.linkedin.com/pulse/can-we-control-computers-see-taste-artificially-through-dinil-hansara-adtec/" target="_blank" rel="noopener noreferrer">
            <span className="about-page__article-icon" aria-hidden="true">▤</span>
            <span><strong>Can We Control Computers, See and Taste Artificially Through Our Tongue?</strong><small>Exploring emerging ways the tongue could support computer control and sensory interaction.</small></span>
          </a>
        </div>
      </Reveal>
      <Reveal className="about-page__spare-time" id="spare-time">
        <h2>What I do in my spare time?</h2>
        <p>I mostly invest that time in improving my skills while enjoying the process. Reading gives me new directions for creative work and soft skills, and volunteering lets me put those ideas into practice with other people.</p>
        <h3>Volunteering</h3>
        <div className="about-page__articles about-page__volunteering">
          <article><strong>Richmond Live <small>2022 – Present</small></strong><small>Live broadcast crew member and video editor.</small></article>
          <article><strong>IEEE CS Chapter, University of Sri Jayewardenepura <small>2023 – Present</small></strong><small>Programming and design committee member for Beauty of Cloud 2.0, design committee member of the chapter, and Head of Design for AlgoAce 2.0.</small></article>
          <article><strong>AIESEC in USJ <small>2025 – 2026</small></strong><small>iGT CXP team member and BD team member.</small></article>
          <article><strong>Gavel Club, University of Sri Jayewardenepura <small>2025 – Present</small></strong><small>Webmaster.</small></article>
          <article><strong>ICTS — Information Communication Technology Society</strong><small>CryptX Designathon committee member.</small></article>
        </div>
        <h3>Reading books</h3>
        <div className="about-page__books">
          <article><h4>The Design of Everyday Things</h4><p>Don Norman</p><span>Thinking more carefully about how people understand and use everyday products.</span></article>
          <article><h4>Hooked</h4><p>Nir Eyal</p><span>Understanding behavior patterns and designing engaging product experiences.</span></article>
          <article><h4>Atomic Habits</h4><p>James Clear</p><span>Building consistent learning habits and improving through small steps.</span></article>
          <article><h4>Psycho-Cybernetics</h4><p>Maxwell Maltz</p><span>Developing confidence, self-image and a constructive approach to creative challenges.</span></article>
        </div>
      </Reveal>
    </main>
    <footer><img src="/assets/line.svg" alt=""/><small>Design crafted by Dinil Hansara ©<FooterYear/></small></footer>
  </>;
}
