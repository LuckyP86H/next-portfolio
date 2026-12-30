import { projects } from '@content/projects';
import { shots } from '@content/shots';
import { home } from '@content/site';
import { THEMES, type Theme } from '@lib/theme';

/** What a typed line asks the page to do. */
export type Command =
  | { do: 'hit'; shot: number }
  | { do: 'say'; text: string }
  | { do: 'list' }
  | { do: 'open'; id: string }
  | { do: 'theme'; theme: Theme }
  | { do: 'email' };

const HELP =
  'drive, clear, drop, kill, smash: hit it. ls: every project. open <project>. theme <light, dark or eye>. email. whoami. curl.';

/** Letters and digits only, so "Letter Guess", "letter-guess" and "letterguess" all match. */
const plain = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

/** The project with this title or id. With `partial`, part of one will do. */
function findProject(name: string, partial = false) {
  const wanted = plain(name);
  if (!wanted) return undefined;
  const names = projects.map((p) => ({ id: p.id, keys: [plain(p.title), plain(p.id)] }));
  return (
    names.find((n) => n.keys.includes(wanted)) ??
    (partial ? names.find((n) => n.keys.some((key) => key.includes(wanted))) : undefined)
  );
}

/** Reads one line typed at the prompt. */
export function read(line: string): Command | null {
  const text = line.trim();
  if (!text) return null;
  const [name, ...rest] = text.toLowerCase().split(/\s+/);
  const argument = rest.join(' ');

  if (name === 'drop' && rest[0] === 'table') {
    return { do: 'say', text: 'No tables here. The site is static files, which is one way to be safe.' };
  }
  const shot = shots.findIndex((s) => s.id === name);
  if (shot >= 0) return { do: 'hit', shot };

  switch (name) {
    case 'help':
    case '?':
    case 'man':
      return { do: 'say', text: HELP };
    case 'ls':
    case 'dir':
      return { do: 'list' };
    case 'whoami':
      return { do: 'say', text: 'Paul Xu, Toronto. Everything filed under side projects is a hobby.' };
    case 'email':
    case 'mail':
      return { do: 'email' };
    case 'curl':
      return { do: 'say', text: `From a real terminal, curl ${home}/paul.txt prints all of this as plain text.` };
    case 'rhyme':
      return plain(argument) === 'salary'
        ? { do: 'open', id: 'learning-celery' }
        : { do: 'say', text: 'I only know one rhyme. Try: rhyme salary' };
    case 'sudo':
      return { do: 'say', text: 'Not on this court. The umpire has root.' };
    case 'theme': {
      const theme = THEMES.find((t) => plain(t.label).startsWith(plain(argument)) && argument);
      return theme
        ? { do: 'theme', theme: theme.value }
        : { do: 'say', text: 'theme light, theme dark or theme eye' };
    }
    case 'open':
    case 'cd':
    case 'cat': {
      const project = findProject(argument, true);
      return project
        ? { do: 'open', id: project.id }
        : { do: 'say', text: `No project called "${argument}". ls lists them.` };
    }
    default: {
      const project = findProject(text);
      return project
        ? { do: 'open', id: project.id }
        : { do: 'say', text: `${name}: no such shot or command. Try help.` };
    }
  }
}
