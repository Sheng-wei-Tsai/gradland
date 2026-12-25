import type { Skill, SkillPath } from '../skill-paths';
import type { SkillContent } from '../skill-content';
import { courseLessons } from './ai-course';

const reading: Record<string, [string, string]> = {
  'ai-input': ['Python · JSON decoding', 'https://docs.python.org/3/library/json.html'],
  'ai-prompt': ['JSON Schema · Defining an object', 'https://json-schema.org/understanding-json-schema/reference/object'],
  'ai-baseline': ['Python · Writing test cases', 'https://docs.python.org/3/library/unittest.html'],
  'ai-retrieve': ['Stanford IR · Ranked retrieval evaluation', 'https://nlp.stanford.edu/IR-book/html/htmledition/evaluation-of-ranked-retrieval-results-1.html'],
  'ai-ground': ['Lewis et al. · Retrieval-augmented generation', 'https://arxiv.org/abs/2005.11401'],
  'ai-draft-approval': ['OWASP · Excessive agency', 'https://genai.owasp.org/llmrisk/llm062025-excessive-agency/'],
  'ai-evaluate': ['Google · Classification thresholds', 'https://developers.google.com/machine-learning/crash-course/classification/thresholding'],
  'ai-monitor': ['Google SRE · Monitoring distributed systems', 'https://sre.google/sre-book/monitoring-distributed-systems/'],
  'ai-capstone': ['GitHub · Documenting your project', 'https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes'],
};

const stages = [
  ['From advert to evidence', 'Define what a good answer looks like. Compare a simple rule with a labelled test set before reaching for a model.'],
  ['Retrieval and actions', 'Find the right passage, show where the answer came from and protect the applicant’s decisions.'],
  ['Evaluation and release', 'Test the assistant on mistakes, time and cost. Decide what you would let a real applicant use.'],
];

export const courseById = new Map(courseLessons.map(lesson => [lesson.id, lesson]));
export const aiPathContent: Record<string, SkillContent> = {};
const skills: Skill[] = courseLessons.map(lesson => {
  const [title, url] = reading[lesson.id];
  const topics: SkillContent['topics'] = [
    { id: 'trace', text: 'Trace the decision', detail: lesson.question, example: lesson.flow.join(' → ') },
    { id: 'python', text: 'Check it in Python', detail: 'This separate demo uses sample inputs that can differ from the quiz. Predict its output first. Run this example in a local Python 3 file, then change one input and predict what will happen again.', example: lesson.example },
    { id: 'defend', text: 'Explain it to a teammate', detail: 'Try saying your reasoning out loud before you check the result.', example: lesson.transfer, format: 'interview' },
  ];
  aiPathContent[lesson.id] = {
    realWorld: lesson.hook, takeaways: [lesson.concept], topics,
  };
  return {
    id: lesson.id, name: lesson.name, description: lesson.hook, why: lesson.concept,
    topics: topics.map(topic => topic.text), resources: [{title,url,type:'docs',free:true}],
    project: lesson.task, estimatedDays: 3,
  };
});

export const aiEngineerPath: SkillPath = {
  id: 'junior-ai-engineer', title: 'Junior AI Engineer', emoji: '🔎',
  description: 'Build a job assistant that cites the right advert, asks before acting and knows when to hand a question to a person. Start with basic Python. No API key or paid tools needed.',
  timeline: '6 weeks',
  phases: stages.map(([title, summary], i) => ({
    id: 'ai-phase-' + (i+1), title, summary,
    duration: 'Weeks ' + (2*i+1) + '–' + (2*i+2), skills: skills.slice(i*3, i*3+3),
  })),
};
