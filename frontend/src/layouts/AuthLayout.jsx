import { Link, Outlet } from 'react-router';
import { Icon } from '../components/ui/Icon.jsx';

const highlights = [
  { icon: 'grid', title: 'Student progress', detail: 'A clearer view of every milestone' },
  { icon: 'layers', title: 'Homework tracking', detail: 'Learning, thoughtfully connected' },
  { icon: 'user', title: 'Parent connect', detail: 'School and home in step' },
];

export function AuthLayout() {
  return <main className="auth-experience">
    <section className="auth-story" aria-label="Smart School Connect">
      <div className="auth-story__glow auth-story__glow--one" />
      <div className="auth-story__glow auth-story__glow--two" />
      <div className="auth-story__content">
        <Link className="school-brand" to="/login" aria-label="Smart School Connect home">
          <span className="school-brand__crest"><Icon name="layers" size={21} /></span>
          <span><strong>SMART SCHOOL</strong><small>CONNECT</small></span>
        </Link>

        <div className="school-copy">
          <span className="eyebrow"><i /> A more connected school day</span>
          <h1>Where bright futures<br /><em>come together.</em></h1>
          <p>One considered space for the people and progress that make a school community thrive.</p>
        </div>

        <div className="campus-art" aria-hidden="true">
          <div className="campus-art__sun" />
          <div className="campus-art__building">
            <div className="campus-art__roof" />
            <div className="campus-art__facade">
              <div className="campus-art__pediment"><span /></div>
              <div className="campus-art__columns"><i /><i /><i /><i /><i /></div>
              <div className="campus-art__steps" />
            </div>
          </div>
          <div className="campus-art__tree campus-art__tree--left"><i /><b /></div>
          <div className="campus-art__tree campus-art__tree--right"><i /><b /></div>
          <div className="campus-art__path" />
          <div className="campus-art__ground" />
          <span className="campus-art__spark campus-art__spark--one">✦</span>
          <span className="campus-art__spark campus-art__spark--two">✧</span>
        </div>

        <div className="auth-highlights">
          {highlights.map(item => <div className="auth-highlight" key={item.title}>
            <span className="auth-highlight__icon"><Icon name={item.icon} size={17} /></span>
            <span><strong>{item.title}</strong><small>{item.detail}</small></span>
          </div>)}
        </div>
        <div className="auth-story__foot"><span>LEARNING, IN HARMONY</span><span>EST. FOR EVERY SCHOOL COMMUNITY</span></div>
      </div>
    </section>

    <section className="auth-access">
      <div className="auth-access__top">
        <span className="auth-access__secure"><Icon name="lock" size={14} /> PRIVATE &amp; SECURE</span>
        <span className="auth-access__welcome">Welcome to your school community</span>
      </div>
      <div className="auth-access__body"><Outlet /></div>
      <footer className="auth-access__footer"><span>© Smart School Connect</span><span>Made for learning communities</span></footer>
    </section>
  </main>;
}
