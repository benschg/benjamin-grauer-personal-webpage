import type { ReactNode } from 'react';
import {
  cliftonStrengths,
  domainExpertise,
  frameworksAndTechnologies,
  languages,
  programmingLanguages,
  softSkills,
  toolsAndPlatforms,
} from '../content';

interface SkillFact {
  label: string;
  value: string;
}

export interface SkillItem {
  name: string;
  /** Shown next to the name, usually for how long. */
  note?: string;
  description?: string;
  /** Everything else there is to know, shown when the skill is picked. */
  facts: SkillFact[];
  isFavorite?: boolean;
  url?: string;
  rank?: number;
  icon?: ReactNode;
  /** In percent. */
  proficiency?: number;
}

export interface SkillGroup {
  title: string;
  items: SkillItem[];
  totals: { figure: string | number; label: string }[];
  link?: { text: string; url: string };
}

const CURRENT = 'Currently using';

/** Leaves out what is not known about a skill. */
const facts = (entries: Record<string, string | string[] | undefined>): SkillFact[] =>
  Object.entries(entries).flatMap(([label, value]) =>
    value?.length ? [{ label, value: Array.isArray(value) ? [...new Set(value)].join(', ') : value }] : []
  );

const experience = (skill: { experience: string; lastUsed?: string }) =>
  skill.lastUsed && skill.lastUsed !== CURRENT ? `${skill.experience}, last used ${skill.lastUsed}` : skill.experience;

const countFavorites = (skills: { isFavorite?: boolean }[]) => skills.filter((skill) => skill.isFavorite).length;
const countCurrent = (skills: { lastUsed?: string }[]) => skills.filter((skill) => skill.lastUsed === CURRENT).length;

const languageProficiency = { Native: 100, Proficient: 100, Conversational: 40, Basic: 30 };

/** All skills in the same shape. */
export const skillGroups: SkillGroup[] = [
  {
    title: 'Domain Expertise',
    items: domainExpertise.map((skill) => ({
      name: skill.name,
      note: skill.experience,
      description: skill.description,
      isFavorite: skill.isFavorite,
      facts: facts({ Category: skill.category, 'Key projects and applications': skill.projects }),
    })),
    totals: [
      { figure: domainExpertise.length, label: 'Domains' },
      { figure: '15+', label: 'Years max' },
      { figure: countFavorites(domainExpertise), label: 'Core areas' },
    ],
  },
  {
    title: 'Soft Skills & Leadership',
    items: softSkills.map((skill) => ({
      name: skill.name,
      note: skill.experience,
      description: skill.description,
      facts: facts({ Category: skill.category, 'Key projects and achievements': skill.projects }),
    })),
    totals: [
      { figure: softSkills.length, label: 'Core skills' },
      { figure: '15+', label: 'Years experience' },
      { figure: '20+', label: 'Team size led' },
      { figure: '50+', label: 'Projects managed' },
    ],
  },
  {
    title: 'CliftonStrengths Top 5',
    items: cliftonStrengths.map((skill, index) => ({
      name: skill.name,
      rank: index + 1,
      note: skill.domain,
      description: skill.description,
      url: skill.externalUrl,
      facts: facts({ 'Key talents': skill.keyTalents }),
    })),
    totals: [...new Set(cliftonStrengths.map((skill) => skill.domain))].map((domain) => ({
      figure: cliftonStrengths.filter((skill) => skill.domain === domain).length,
      label: domain,
    })),
    link: { text: 'About CliftonStrengths', url: 'https://www.gallup.com/cliftonstrengths/' },
  },
  {
    title: 'Coding Languages',
    items: programmingLanguages.map((skill) => ({
      name: skill.name,
      note: experience(skill),
      description: skill.description,
      facts: facts({
        Category: skill.category,
        'Last used': skill.lastUsed,
        Frameworks: skill.frameworks,
        'Primary projects': skill.primaryProjects,
      }),
    })),
    totals: [
      { figure: programmingLanguages.length, label: 'Languages' },
      { figure: '100+', label: 'Projects delivered' },
      { figure: '500K+', label: 'Lines of code written' },
    ],
  },
  {
    title: 'Frameworks & Technologies',
    items: frameworksAndTechnologies.map((skill) => ({
      name: skill.name,
      note: experience(skill),
      description: skill.description,
      isFavorite: skill.isFavorite,
      facts: facts({
        Category: skill.category,
        Level: skill.complexity,
        'Last used': skill.lastUsed,
        'Experience and applications': [...(skill.keyFeatures ?? []), ...skill.primaryProjects],
      }),
    })),
    totals: [
      { figure: frameworksAndTechnologies.length, label: 'Technologies' },
      { figure: countFavorites(frameworksAndTechnologies), label: 'Specialties' },
      { figure: countCurrent(frameworksAndTechnologies), label: 'Active tech' },
      {
        figure: `${Math.round(
          frameworksAndTechnologies.reduce((sum, skill) => sum + skill.proficiency, 0) / frameworksAndTechnologies.length
        )}%`,
        label: 'Avg. proficiency',
      },
    ],
  },
  {
    title: 'Tools & Platforms',
    items: toolsAndPlatforms.map((skill) => ({
      name: skill.name,
      note: experience(skill),
      description: skill.description,
      isFavorite: skill.isFavorite,
      facts: facts({
        Category: skill.category,
        'Last used': skill.lastUsed,
        'Key features': skill.keyFeatures,
        'Key projects': skill.projects,
      }),
    })),
    totals: [
      { figure: toolsAndPlatforms.length, label: 'Tools and platforms' },
      { figure: '18+', label: 'Years max' },
      { figure: countCurrent(toolsAndPlatforms), label: 'Active tools' },
      { figure: countFavorites(toolsAndPlatforms), label: 'Core tools' },
    ],
  },
  {
    title: 'Languages',
    items: languages.map((skill) => ({
      name: skill.name,
      note: [skill.proficiencyLevel, skill.experience?.toLowerCase()].filter(Boolean).join(', '),
      description: skill.description,
      icon: skill.icon,
      proficiency: languageProficiency[skill.proficiencyLevel],
      facts: facts({ 'Usage contexts': skill.contexts, Certifications: skill.certifications }),
    })),
    totals: [],
  },
];
