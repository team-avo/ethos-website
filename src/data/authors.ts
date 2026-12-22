/**
 * Blog authors. Photo, role and LinkedIn link come from the team profile with the same
 * slug (src/content/team.json). A post is by DEFAULT_AUTHOR unless its entry in
 * src/content/posts-full.json has an "author" slug.
 */
export const DEFAULT_AUTHOR = 'chris-howard';

export const authorBios: Record<string, string> = {
  'chris-howard':
    'Chris Howard is the Founder of Ethos Recovery and holds CADC-III and CCMI credentials. With nearly 20 years of experience working with individuals facing substance use and mental health challenges, he specializes in recovery mentoring, case management, behavioral interventions, and recovery program development.',
  'tuck-richardson':
    'Tuck Richardson is the Program Director at Ethos Recovery and a Substance Use Disorder Certified Counselor (SUDCC). As a graduate of the Ethos Recovery program, he brings first-hand recovery experience alongside professional training, with expertise in case management, resident accountability, recovery planning, and family coaching.',
  'jenna-foster':
    'Jenna Foster is the Community Relations Director at Ethos Recovery, with over 10 years of experience in substance use, mental health, and addiction services. Her background includes residential treatment, admissions, treatment placement, and crisis intervention. Drawing on her professional and personal recovery experience, she helps individuals and families navigate treatment and recovery options.',
};
