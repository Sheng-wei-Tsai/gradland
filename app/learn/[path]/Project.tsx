import Link from 'next/link';
import { guides } from '@/lib/learn-hiring';
import { transcripts } from '@/lib/learn-transcripts';
import { labs } from '@/lib/learn-labs';

export default function Project({ role, phaseIds }: { role: string; phaseIds: string[] }) {
  const guide = guides[role];
  return (
    <section className="learn-project">
      <h2>{role === 'ai-engineer' ? 'Build a job assistant you can trust' : 'Build a job application tracker'}</h2>
      {role === 'ai-engineer' && <p><Link href="/learn/ai-engineer">Try retrieval, approvals and evaluation in the AI lab →</Link></p>}
      <p>{guide.project}</p>
      <video controls playsInline preload="none" width="1024" height="576"
        poster={`/learn/${role}.png`} src={`/learn/${role}.mp4`}
        aria-label={`Silent walkthrough. ${guide.project}`} />
      <details>
        <summary>Read the 20-second walkthrough</summary>
        <p>{transcripts[role]}</p>
      </details>
      <details>
        <summary>What Australian employers ask for</summary>
        <p>Reviewed 25 Dec 2026. These {guide.evidence.length} examples describe advertised skills or interview practice. Dates on Built In refer to archived listings. They cannot tell us your odds of an interview or offer.</p>
        {['frontend', 'backend'].includes(role) && <p>General software roles provide context alongside specialist examples. Check the specialist ad for its exact stack.</p>}
        {guide.evidence.map(item => <p key={item.url}><a href={item.url} target="_blank" rel="noopener noreferrer">{item.source} ↗</a><br />{item.finding}</p>)}
        <p>Compare the wording carefully. Different employers can set different expectations in the same year. Confirm the AI rules for each assessment.</p>
      </details>
      <details>
        <summary>From résumé to final interview</summary>
        <p><strong>Check eligibility.</strong> Match the advertised start date, location, graduation window and working rights before tailoring your application.</p>
        <p><strong>Show your work.</strong> {guide.portfolio}</p>
        <p><strong>Rehearse the screen.</strong> <a href="https://www.atlassian.com/company/careers/resources/applying/early-careers-interview-guide">Atlassian’s early careers guide</a> describes résumé review and a timed coding test for software graduates. Try one lab from memory, then repeat with AI if allowed. Keep a diff and test each change.</p>
        <p><strong>Defend your decisions.</strong> {guide.defence} Describe a time feedback changed your approach and give credit for shared work.</p>
        {role === 'ai-engineer' ? <Link href="/interview-prep">Practise an interview →</Link> : <Link href={`/interview-prep/${role === 'devops' ? 'devops-cloud' : role === 'data-engineer' ? role : 'junior-' + role}`}>Practise an interview →</Link>}
      </details>
      <h3>Three project milestones</h3>
      <p>Use sample data throughout. Build each milestone in the same repository. Open the skill lessons below each lab when you need help.</p>
      <nav aria-label="Project milestones">
        {labs[role].map((lab, index) => <a key={lab.title} href={`#${phaseIds[index]}`}><span>0{index + 1}</span>{lab.title}</a>)}
      </nav>
    </section>
  );
}
