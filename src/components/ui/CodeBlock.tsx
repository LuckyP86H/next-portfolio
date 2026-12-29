/**
 * Dependency-free syntax highlighter. A single-pass tokenizer classifies comments,
 * strings, numbers and keywords, then renders them as spans. Enough for the JS/TS/Python
 * excerpts in projects.ts while keeping the static bundle lean (no Prism/Shiki).
 */

const KEYWORDS = [
  'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'import',
  'from', 'export', 'default', 'class', 'new', 'await', 'async', 'public', 'private',
  'protected', 'static', 'void', 'int', 'long', 'double', 'boolean', 'true', 'false',
  'null', 'undefined', 'def', 'self', 'extends', 'implements', 'interface', 'type',
  'enum', 'switch', 'case', 'break', 'continue', 'try', 'catch', 'finally', 'throw',
  'in', 'of', 'do', 'package', 'final', 'this', 'super', 'yield', 'with', 'as', 'record',
];

const PATTERN = new RegExp(
  [
    '(\\/\\/[^\\n]*|#[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)', // 1: comment
    '("(?:\\\\.|[^"\\\\])*"|\'(?:\\\\.|[^\'\\\\])*\'|`(?:\\\\.|[^`\\\\])*`)', // 2: string
    '(\\b\\d[\\d_.]*\\b)', // 3: number
    '\\b(' + KEYWORDS.join('|') + ')\\b', // 4: keyword
  ].join('|'),
  'g'
);

const LANGUAGES: Record<string, string> = {
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  python: 'Python',
};

type Token = { value: string; cls: string };

function tokenize(code: string): Token[] {
  const tokens: Token[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  PATTERN.lastIndex = 0;

  while ((match = PATTERN.exec(code)) !== null) {
    if (match.index > last) tokens.push({ value: code.slice(last, match.index), cls: '' });
    let cls = '';
    if (match[1]) cls = 'italic text-muted';
    else if (match[2] || match[3]) cls = 'text-accent-2';
    else if (match[4]) cls = 'font-medium';
    tokens.push({ value: match[0], cls });
    last = match.index + match[0].length;
  }
  if (last < code.length) tokens.push({ value: code.slice(last), cls: '' });
  return tokens;
}

export default function CodeBlock({ code, language }: { code: string; language: string }) {
  const name = LANGUAGES[language] ?? language;

  return (
    <figure className="min-w-0 border-t-bar border-ink bg-paper">
      <figcaption className="px-md pt-sm text-sm text-muted">{name} excerpt</figcaption>
      {/* Focusable so the arrow keys can scroll long lines. */}
      <pre
        tabIndex={0}
        role="region"
        aria-label={`${name} code excerpt`}
        className="overflow-x-auto p-md font-mono text-sm text-ink-2"
      >
        <code>
          {tokenize(code.replace(/\t/g, '  ')).map((token, i) => (
            <span key={i} className={token.cls}>
              {token.value}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}
