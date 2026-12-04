import { useMemo, useState } from 'react';
import logo from './assets/apana-sphere-logo.jpeg';

const communities = [
  { name: 'Founders & Builders', type: 'Professional', city: 'Ahmedabad', members: '2.4k', mark: 'FB', color: 'mint', desc: 'A thoughtful space for people building what comes next.' },
  { name: 'The Green Circle', type: 'Lifestyle', city: 'Pune', members: '1.8k', mark: 'GC', color: 'sage', desc: 'Small everyday actions for a more sustainable life.' },
  { name: 'Creative India', type: 'Creative', city: 'Mumbai', members: '3.1k', mark: 'CI', color: 'sand', desc: 'Artists, designers and curious minds sharing ideas.' },
];
const events = [
  { date: '14', month: 'DEC', title: 'The Sunday Founder Meetup', place: 'Riverfront, Ahmedabad', time: '10:30 AM', tag: 'Networking' },
  { date: '18', month: 'DEC', title: 'Designing a Better Tomorrow', place: 'Online community event', time: '06:00 PM', tag: 'Workshop' },
  { date: '21', month: 'DEC', title: 'City Clean-up & Chai', place: 'Koregaon Park, Pune', time: '08:00 AM', tag: 'Community' },
];
const services = [
  { icon: '⌂', title: 'Home & living', desc: 'Reliable help for the spaces you call home.' },
  { icon: '✦', title: 'Creative professionals', desc: 'Find local talent for your next big idea.' },
  { icon: '◎', title: 'Learning & wellness', desc: 'Explore classes, mentors and wellbeing.' },
];

function Icon({ children }) { return <span className="icon" aria-hidden="true">{children}</span>; }

export default function App() {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState('All');
  const [modal, setModal] = useState('');
  const [joined, setJoined] = useState([]);
  const [savedEvents, setSavedEvents] = useState([]);
  const [mobileMenu, setMobileMenu] = useState(false);
  const filtered = useMemo(() => communities.filter(c =>
    (activeTab === 'All' || c.type === activeTab) &&
    `${c.name} ${c.type} ${c.city} ${c.desc}`.toLowerCase().includes(query.toLowerCase())
  ), [query, activeTab]);

  const join = (name) => setJoined(old => old.includes(name) ? old : [...old, name]);
  const saveEvent = (title) => setSavedEvents(old => old.includes(title) ? old.filter(x => x !== title) : [...old, title]);

  return <div className="site-shell">
    <div className="topline"><span>MADE FOR THE WAY INDIA CONNECTS</span><span className="topline-right">A more connected India starts here <b>↗</b></span></div>
    <header className="header">
      <a className="brand" href="#home" aria-label="ApanaSphere home"><img src={logo} alt="ApanaSphere logo" /></a>
      <button className="menu-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle menu">☰</button>
      <nav className={mobileMenu ? 'nav nav-open' : 'nav'}>
        <a href="#discover" onClick={() => setMobileMenu(false)}>Discover</a>
        <a href="#communities" onClick={() => setMobileMenu(false)}>Communities</a>
        <a href="#events" onClick={() => setMobileMenu(false)}>Events</a>
        <a href="#services" onClick={() => setMobileMenu(false)}>Local services</a>
      </nav>
      <div className="header-actions"><button className="text-button" onClick={() => setModal('signin')}>Sign in</button><button className="button button-dark button-small" onClick={() => setModal('join')}>Join ApanaSphere <span>↗</span></button></div>
    </header>

    <main>
      <section className="hero" id="home">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line"/> A PLACE TO BELONG</div>
          <h1>Your people.<br/><em>Your place.</em><br/>Your sphere.</h1>
          <p className="hero-lede">Discover local communities, meet people who share your interests, and find trusted services — all in one place.</p>
          <div className="hero-actions"><a className="button button-dark" href="#discover">Explore your sphere <span>↗</span></a><a className="under-link" href="#how">Get to know us <span>→</span></a></div>
          <div className="hero-proof"><div className="avatar-stack"><i>R</i><i>A</i><i>M</i><i>+</i></div><div><strong>A community that feels closer.</strong><small>Built around real people and places.</small></div></div>
        </div>
        <div className="hero-art" aria-label="Illustration of connected community members">
          <div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-center"><div className="center-symbol">A</div><span>YOUR SPHERE</span></div>
          <div className="float-card card-one"><span className="float-icon green">✳</span><div><b>Find your people</b><small>Communities that get you</small></div></div>
          <div className="float-card card-two"><span className="float-icon gold">⌖</span><div><b>Closer to home</b><small>Discover your city</small></div></div>
          <div className="float-card card-three"><span className="float-icon pale">↗</span><div><b>Make it happen</b><small>Meet. Share. Grow.</small></div></div>
          <div className="art-caption">GOOD THINGS HAPPEN WHEN WE CONNECT.</div>
        </div>
      </section>

      <section className="trust-row"><div><span className="trust-mark">✳</span><span>LOCAL AT HEART</span></div><div><span className="trust-mark">◎</span><span>BUILT ON TRUST</span></div><div><span className="trust-mark">↗</span><span>GROW TOGETHER</span></div><div className="trust-note">A shared space for a billion possibilities.</div></section>

      <section className="section discover-section" id="discover">
        <div className="section-heading"><div><div className="eyebrow">FIND YOUR NEXT SOMETHING</div><h2>There’s a place<br/><em>for you here.</em></h2></div><p>Whether you're looking for your people, a new experience, or a helping hand — start with what matters to you.</p></div>
        <div className="discovery-grid">
          <a className="discovery-card discovery-feature" href="#communities"><div className="disc-art people-art"><span className="person p1"/><span className="person p2"/><span className="person p3"/><span className="person p4"/><span className="sun-disc"/></div><div className="disc-bottom"><div><small>01 / BELONG</small><h3>Find your<br/>community.</h3></div><span className="round-arrow">↗</span></div></a>
          <a className="discovery-card discovery-events" href="#events"><div className="disc-art event-art"><div className="event-ticket"><small>YOUR NEXT PLAN</small><b>LET'S<br/>MEET.</b><span>GOOD PEOPLE. GOOD ENERGY.</span></div><span className="sparkle s1">✳</span><span className="sparkle s2">✦</span></div><div className="disc-bottom"><div><small>02 / EXPERIENCE</small><h3>Make room<br/>for moments.</h3></div><span className="round-arrow">↗</span></div></a>
          <a className="discovery-card discovery-services" href="#services"><div className="disc-art service-art"><div className="service-orb orb-a">⌂</div><div className="service-orb orb-b">✦</div><div className="service-orb orb-c">◎</div><div className="service-ring"/></div><div className="disc-bottom"><div><small>03 / DISCOVER</small><h3>Find good<br/>people nearby.</h3></div><span className="round-arrow">↗</span></div></a>
        </div>
      </section>

      <section className="section community-section" id="communities">
        <div className="section-heading compact"><div><div className="eyebrow">BETTER, TOGETHER</div><h2>Meet your <em>kind of people.</em></h2></div><a className="under-link" href="#communities">Explore all communities <span>→</span></a></div>
        <div className="community-tools"><div className="tabs">{['All','Professional','Lifestyle','Creative'].map(t => <button key={t} className={activeTab===t?'tab active':'tab'} onClick={() => setActiveTab(t)}>{t}</button>)}</div><label className="search-box"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search communities or cities"/><kbd>⌘ K</kbd></label></div>
        <div className="community-grid">{filtered.map((c,i)=><article className="community-card" key={c.name}><div className={`community-cover ${c.color}`}><span className="community-monogram">{c.mark}</span><span className="cover-index">0{i+1}</span><span className="cover-shape"/></div><div className="community-info"><div className="meta-line"><span>{c.type}</span><span>·</span><span>{c.city}</span></div><h3>{c.name}</h3><p>{c.desc}</p><div className="community-foot"><span>{c.members} members</span><button className={joined.includes(c.name)?'join-link joined':'join-link'} onClick={()=>join(c.name)}>{joined.includes(c.name)?'Joined ✓':'Join community ↗'}</button></div></div></article>)}</div>
        {filtered.length===0 && <div className="empty-state">No communities match that search. Try another name or category.</div>}
      </section>

      <section className="event-band" id="events"><div className="event-intro"><div className="eyebrow light">OUT THERE, TOGETHER</div><h2>Good plans.<br/><em>Great people.</em></h2><p>From meaningful meetups to new skills and shared experiences, find something worth showing up for.</p><a href="#events" className="button button-light">Explore all events <span>↗</span></a></div><div className="event-list">{events.map(e=><article className="event-row" key={e.title}><div className="date-block"><b>{e.date}</b><span>{e.month}</span></div><div className="event-detail"><span className="event-tag">{e.tag}</span><h3>{e.title}</h3><p>{e.place} <span>·</span> {e.time}</p></div><button className={savedEvents.includes(e.title)?'save-event saved':'save-event'} onClick={()=>saveEvent(e.title)} aria-label="Save event">{savedEvents.includes(e.title)?'♥':'♡'}</button></article>)}</div></section>

      <section className="section services-section" id="services"><div className="section-heading compact"><div><div className="eyebrow">GOOD PEOPLE, CLOSE BY</div><h2>Local finds.<br/><em>Made more personal.</em></h2></div><p>Discover independent professionals and helpful services recommended by the communities around you.</p></div><div className="service-grid">{services.map(s=><article className="service-card" key={s.title}><div className="service-icon">{s.icon}</div><h3>{s.title}</h3><p>{s.desc}</p><a href="#services">Explore services <span>↗</span></a></article>)}</div></section>

      <section className="join-banner" id="how"><div className="banner-decoration">A</div><div className="banner-copy"><div className="eyebrow light">YOUR SPHERE IS WAITING</div><h2>Life feels better<br/>when we’re <em>connected.</em></h2><p>Come as you are. Find your people. Make something meaningful together.</p></div><button className="button button-light banner-button" onClick={()=>setModal('join')}>Become a member <span>↗</span></button></section>
    </main>

    <footer className="footer"><div className="footer-top"><img src={logo} alt="ApanaSphere"/><p>A little closer. A lot more connected.</p><div className="footer-links"><a href="#discover">Discover</a><a href="#communities">Communities</a><a href="#events">Events</a><a href="#services">Services</a></div></div><div className="footer-bottom"><span>© 2026 ApanaSphere. Made for India.</span><span>People first. Always.</span></div></footer>

    {modal && <div className="modal-backdrop" role="presentation" onMouseDown={e=>e.target===e.currentTarget&&setModal('')}><div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="modal-close" onClick={()=>setModal('')} aria-label="Close">×</button><img src={logo} alt="ApanaSphere"/><div className="eyebrow">WELCOME TO YOUR SPHERE</div><h2 id="modal-title">{modal==='signin'?'Good to have you back.':'Find your people.'}</h2><p>{modal==='signin'?'Sign in to reconnect with your communities and events.':'Create your ApanaSphere account and start discovering what’s around you.'}</p><form onSubmit={e=>{e.preventDefault();setModal('');alert('This is a frontend demo. Account authentication will be connected to Django in the backend phase.')}}><label>Email address<input type="email" placeholder="you@example.com" required/></label><label>Password<input type="password" placeholder="At least 8 characters" minLength="8" required/></label><button className="button button-dark modal-submit" type="submit">{modal==='signin'?'Sign in':'Create account'} <span>↗</span></button></form><small className="modal-switch">{modal==='signin'?"New to ApanaSphere? ":'Already a member? '}<button onClick={()=>setModal(modal==='signin'?'join':'signin')}>{modal==='signin'?'Join now':'Sign in'}</button></small></div></div>}
  </div>;
}
