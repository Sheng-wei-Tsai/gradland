import Link from 'next/link';
import SectionIntro from '@/components/SectionIntro';
import CompanyLinks from '@/components/CompanyLinks';
import { INTERVIEW_ROLES } from '@/lib/interview-roles';

export default function InterviewPrepClient() {
  return (
    <div className="guide-page">
      <SectionIntro title="Interview practice" scene="wattle">
        Choose a role and practise explaining a project. Use the AI coach’s feedback to improve your next answer.
        {' '}<Link href="/learn">Review core skills</Link>
      </SectionIntro>

      <section id="practice" aria-label="Practise by role" className="practice-list">
        {INTERVIEW_ROLES.map(role => (
          <article key={role.id}>
            <Link href={`/interview-prep/${role.id}`} className="practice-choice">
              <span className="practice-title">{role.title}</span>
              <span>{role.description}</span>
              <span className="practice-meta">{role.badge ?? role.difficulty} · {role.questionCount} questions</span>
              <span className="practice-action">Practise →</span>
            </Link>
            <details>
              <summary>Company careers pages</summary>
              <CompanyLinks companies={role.companies} />
            </details>
          </article>
        ))}
      </section>

      <details className="learn-extras">
        <summary>How to practise and prepare</summary>
        <p>Read the scenario, explain your approach and write your answer. Review one piece of feedback and try again.
          Practice scores do not predict hiring decisions.</p>
        <ul>
          <li><Link href="/dashboard/resume-analyser">Check your resume</Link>Pick a project to discuss.</li>
          <li><Link href="/cover-letter">Draft a cover letter</Link>Connect your experience to the job ad.</li>
          <li><Link href="/interview-prep/networking">Networking</Link>Plan a conversation about a role.</li>
          <li><Link href="/network">Ask for career help</Link><Link href="/jobs">Browse jobs</Link></li>
        </ul>
      </details>
    </div>
  );
}
