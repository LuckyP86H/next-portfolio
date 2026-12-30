import { codeUrl, type Project } from '@content/projects';

/**
 * Dependency-free syntax highlighter. A single-pass tokenizer classifies comments,
 * strings, numbers and keywords, then renders them as spans. Enough for the excerpts
 * in projects.ts while keeping the static bundle lean (no Prism/Shiki).
 */

type Grammar = { comment: RegExp; string: RegExp; words: string };

const SCRIPT = {
  comment: /\/\/.*|\/\*[\s\S]*?\*\//,
  string: /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`/,
  words:
    'as async await break case catch class const continue default do else enum export extends false finally for from function if implements import in interface let new null of return static switch this throw true try type undefined var void while yield',
};

/** By file extension. A comment in one language is a colour or a plain name in another. */
const GRAMMARS: Record<string, Grammar> = {
  js: SCRIPT,
  ts: SCRIPT,
  py: {
    comment: /#.*/,
    string: /"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/,
    words:
      'and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None not or pass raise return self True try while with yield',
  },
};

const NUMBER = /\b0x[\da-fA-F]+\b|\b\d[\d_]*(?:\.\d+)?\b/;
/** `Array.from` is a name, not the keyword. */
const PROPERTY = /\.\w+/;

/** Splits code into spans. Whichever token starts first wins, so a # inside a string stays a string. */
function tokenize(code: string, extension: string) {
  const tokens: { value: string; cls: string }[] = [];
  const grammar = GRAMMARS[extension];
  // A language with no grammar is shown plain rather than coloured by another one's rules.
  if (!grammar) return [{ value: code, cls: '' }];

  const pattern = new RegExp(
    `(${grammar.comment.source})|(${grammar.string.source}|${NUMBER.source})|${PROPERTY.source}|\\b(${grammar.words
      .split(' ')
      .join('|')})\\b`,
    'g'
  );
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(code)) !== null) {
    const [value, comment, literal, word] = match;
    if (match.index > last) tokens.push({ value: code.slice(last, match.index), cls: '' });
    tokens.push({ value, cls: comment ? 'text-muted' : literal ? 'text-code' : word ? 'font-semibold text-ink' : '' });
    last = match.index + value.length;
  }
  if (last < code.length) tokens.push({ value: code.slice(last), cls: '' });
  return tokens;
}

type Tokens = ReturnType<typeof tokenize>;

/** The same tokens, line by line. */
function inLines(tokens: Tokens) {
  const lines: Tokens[] = [[]];
  for (const { value, cls } of tokens) {
    value.split('\n').forEach((part, i) => {
      if (i) lines.push([]);
      lines[lines.length - 1].push({ value: part, cls });
    });
  }
  return lines;
}

/** The project's lines, under a link to where they are. */
export default function CodeBlock({ project }: { project: Project }) {
  const { file, lines, text } = project.code;

  return (
    <figure className="min-w-0 border-t-bar border-ink">
      <figcaption className="pt-2xs text-sm">
        <a
          href={codeUrl(project)}
          target="_blank"
          rel="noopener noreferrer"
          className="link target print:after:content-none"
        >
          <span>
            {file}, <span className="whitespace-nowrap">lines {lines.join(' to ')}</span>
          </span>
        </a>
      </figcaption>
      {/* Long lines wrap where the column holds most of them. On a phone they are scrolled, and it is
          focusable so the arrow keys can do that. */}
      <pre
        tabIndex={0}
        role="region"
        aria-label={`Code from ${file}`}
        className="overflow-x-auto pt-xs font-mono text-sm text-ink-2 lg:whitespace-pre-wrap"
      >
        <code>
          {inLines(tokenize(text, file.split('.').pop()!)).map((line, i, all) => {
            // The rest of a wrapped line starts two columns further in than the line did.
            const indent = /^ */.exec(line.map(({ value }) => value).join(''))![0].length + 2;
            return (
              <span key={i} className="block" style={{ paddingLeft: `${indent}ch`, textIndent: `-${indent}ch` }}>
                {line.map((token, j) => (
                  <span key={j} className={token.cls}>
                    {token.value}
                  </span>
                ))}
                {i < all.length - 1 && '\n'}
              </span>
            );
          })}
        </code>
      </pre>
    </figure>
  );
}
