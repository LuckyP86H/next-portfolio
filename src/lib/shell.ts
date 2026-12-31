import { projects } from '@content/projects';
import { shots } from '@content/shots';
import { THEMES, type Choice } from '@lib/theme';

/** What a typed line asks the page to do. */
export type Command =
  | { do: 'hit'; shot: number }
  | { do: 'say'; text: string }
  | { do: 'list' }
  | { do: 'open'; id: string }
  | { do: 'theme'; theme: Choice }
  | { do: 'email' }
  | { do: 'curl' };

const HELP =
  'Shots: drive, clear, drop, kill, smash. Also: ls, open weft, theme dark, whoami, email, curl.';

/** Letters and digits only, so "Letter Guess", "letter-guess" and "letterguess" all match. */
const plain = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

/** The project of this name: a title, an id or the short name in the kit bag. With `partial`, part of one will do. */
function findProject(name: string, partial = false) {
  const wanted = plain(name);
  const names = projects.map((p) => ({ id: p.id, keys: [p.title, p.id, p.short ?? ''].map(plain).filter(Boolean) }));
  return (
    names.find((n) => n.keys.includes(wanted)) ??
    // One or two letters are in too many of them.
    (partial && wanted.length > 2 ? names.find((n) => n.keys.some((key) => key.includes(wanted))) : undefined)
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
      return { do: 'say', text: 'Paul Xu, on Eastern time. None of the side projects comes from a job.' };
    case 'email':
    case 'mail':
    case 'contact':
      return { do: 'email' };
    case 'curl':
      return { do: 'curl' };
    case 'rhyme':
      return plain(argument) === 'salary'
        ? { do: 'open', id: 'learning-celery' }
        : { do: 'say', text: 'I only know one rhyme. Try: rhyme salary' };
    case 'sudo':
      return { do: 'say', text: 'Not on this court. The umpire has root.' };
    case 'theme': {
      const name = plain(argument);
      if (name && 'system'.startsWith(name)) return { do: 'theme', theme: 'system' };
      const theme = name ? THEMES.find((t) => plain(t.label).startsWith(name)) : undefined;
      return theme
        ? { do: 'theme', theme: theme.value }
        : { do: 'say', text: 'theme light, theme dark, theme eye or theme system' };
    }
    case 'open':
    case 'cd':
    case 'cat': {
      if (!argument) return { do: 'say', text: 'Open which one? ls lists them.' };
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
