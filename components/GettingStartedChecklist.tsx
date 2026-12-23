'use client';
import EIcon, { type EIconName } from '@/components/icons/EIcon';
import Link from 'next/link';

interface Step {
  icon:   EIconName;
  title:  string;
  desc:   string;
  href:   string;
  cta:    string;
  done:   boolean;
}

interface Props {
  boost?: { href: string; gain: string };
  onSetup: () => void;
  hasResume:    boolean;
  hasSkills:    boolean;
  hasInterview: boolean;
  hasJob:       boolean;
  onboardingDone: boolean;
}

export default function GettingStartedChecklist({ boost, onSetup, hasResume, hasSkills, hasInterview, hasJob, onboardingDone }: Props) {
  const steps: Step[] = [
    {
      icon:  'person',
      title: 'Set up your profile',
      desc:  'Tell us your target role & visa status so we can personalise everything.',
      href:  '/dashboard',
      cta:   'Set up →',
      done:  onboardingDone,
    },
    {
      icon:  'resume',
      title: 'Analyse your resume',
      desc:  'Get an AI score and suggested edits for Australian IT roles.',
      href:  '/dashboard/resume-analyser',
      cta:   'Upload →',
      done:  hasResume,
    },
    {
      icon:  'briefcase',
      title: 'Search for your first job',
      desc:  'Save a role, check work rights on the ad, then confirm only after you submit.',
      href:  '/jobs',
      cta:   'Search →',
      done:  hasJob,
    },
    {
      icon:  'target',
      title: 'Run an interview prep session',
      desc:  'Practise after a real interview is recorded. Practice scores are not hiring outcomes.',
      href:  '/interview-prep',
      cta:   'Start →',
      done:  hasInterview,
    },
    {
      icon:  'books',
      title: 'Start a learning path',
      desc:  'Choose frontend, backend, data engineering or DevOps.',
      href:  '/learn',
      cta:   'Begin →',
      done:  hasSkills,
    },
  ];

  const completedCount = steps.filter(s => s.done).length;
  const pct = Math.round((completedCount / steps.length) * 100);

  const ordered = [...steps.filter(step => !step.done), ...steps.filter(step => step.done)];

  return (
    <section className="checklist-wrapper">
      <div className="overview-line">
        <h2>Get started</h2>
        <span>{completedCount}/{steps.length} complete · {pct}%</span>
      </div>
      <div className="checklist-track"><div style={{ width: `${pct}%` }} /></div>
      {ordered.map((step, index) => {
        const content = (
          <>
            <EIcon name={step.done ? 'tick' : step.icon} size={22} />
            <span>
              <strong>{step.title}</strong>
              {!step.done && <small>{step.desc}</small>}
              {!step.done && boost?.href === step.href && <small>Readiness {boost.gain}</small>}
            </span>
            <span>{step.done ? 'Done' : step.cta}</span>
          </>
        );
        if (step.done) return <div key={step.href} className="checklist-step done">{content}</div>;
        return (
          <Link key={step.href} className={index === 0 ? 'checklist-step next' : 'checklist-step'}
            href={step.href} onNavigate={step.href === '/dashboard' ? event => {
              event.preventDefault();
              onSetup();
            } : undefined}>
            {content}
          </Link>
        );
      })}
    </section>
  );
}
