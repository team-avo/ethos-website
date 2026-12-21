import { LinkedInIcon } from '@/components/icons';

export function LinkedInLink({ name, href }: { name: string; href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${name} on LinkedIn (opens in a new tab)`}
      className="linkedin-link mt-4 font-semibold text-highlight"
    >
      <LinkedInIcon className="w-4 h-4" />
      LinkedIn
    </a>
  );
}
