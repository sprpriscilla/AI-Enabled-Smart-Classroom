import { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowRight, BarChart3, BookOpenCheck, Check, ClipboardCheck, ShieldCheck, Target, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { Brand } from './classroom';

export function LandingPage() {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (active) setSignedIn(Boolean(data.user));
    });
    return () => { active = false; };
  }, []);

  return (
    <div className="landing-page">
      <header className="landing-nav">
        <Link to="/" aria-label="Smart Classroom.AI home"><Brand /></Link>
        <nav aria-label="Main navigation">
          <a href="#how-it-works">How it works</a>
          <Link to="/demo">Explore demo</Link>
          <Button asChild size="sm"><Link to={signedIn ? '/dashboard' : '/auth'}>{signedIn ? 'Open classroom' : 'Sign in'}<ArrowRight /></Link></Button>
        </nav>
      </header>

      <main>
        <section className="landing-hero">
          <div className="landing-copy">
            <span className="eyebrow">ADAPTIVE LEARNING · ALIGNED WITH SDG 4</span>
            <h1>Every learner deserves a next step made for them.</h1>
            <p>Turn every assessment into a clear learning path. Smart Classroom.AI helps teachers see topic-level gaps, approve targeted practice, and celebrate meaningful progress.</p>
            <div className="landing-actions">
              <Button asChild size="lg"><Link to="/auth">Open your classroom<ArrowRight /></Link></Button>
              <Button asChild size="lg" variant="outline"><Link to="/demo">Explore the teacher demo</Link></Button>
            </div>
            <div className="landing-assurance"><ShieldCheck /><span>Individual student accounts</span><span>Teacher-approved practice</span></div>
          </div>

          <div className="learning-path-card" aria-label="Adaptive learning cycle">
            <div className="path-card-head"><div><span className="eyebrow">ONE LEARNER’S JOURNEY</span><h2>A clearer path after every attempt</h2></div><span className="pill teal">Rahul · Mathematics</span></div>
            <div className="diagnostic-score"><div><span>Initial diagnostic</span><strong>8<span>/12</span></strong></div><div className="score-change"><Target /><strong>Fractions needs attention</strong><span>4 correct answers out of 10</span></div></div>
            <ol className="learning-steps">
              <li className="done"><span><Check /></span><div><strong>Understand the gap</strong><p>Topic-wise insights go beyond the overall mark.</p></div></li>
              <li className="active"><span>2</span><div><strong>Practise what matters</strong><p>A focused assessment prioritises Fractions and Statistics.</p></div><span className="pill amber">Teacher review</span></li>
              <li><span>3</span><div><strong>See progress, choose the next level</strong><p>New results update recommendations for the learner.</p></div></li>
            </ol>
            <div className="path-note"><BarChart3 /><p><strong>Built around progress, not just grades.</strong><br />Every recommendation stays explainable to teachers and students.</p></div>
          </div>
        </section>

        <section className="landing-features" id="how-it-works">
          <article><BookOpenCheck /><h2>Start with understanding</h2><p>Short diagnostics reveal strengths and gaps across the topics that make up each subject.</p></article>
          <article><ClipboardCheck /><h2>Keep teachers in control</h2><p>Teachers review, edit, and approve every personalised assessment before students begin.</p></article>
          <article><Users /><h2>Make every step visible</h2><p>Individual reports compare attempts and turn topic mastery into practical next learning activities.</p></article>
        </section>

        <section className="demo-explainer"><div><span className="eyebrow">HONEST DEMONSTRATION MODE</span><h2>Rule-based personalisation, clearly explained.</h2></div><p>The demonstration selects questions from a saved question bank using topic performance and difficulty rules. No live AI model is connected.</p><Button asChild variant="secondary"><Link to="/demo">See it in action<ArrowRight /></Link></Button></section>
      </main>
      <footer className="landing-footer"><Brand /><p>Nurturing progress, one learner at a time.</p><span>UN SDG 4 · Quality Education</span></footer>
    </div>
  );
}
