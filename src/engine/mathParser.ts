// Safe recursive-descent arithmetic evaluator (no eval or Function constructor)

type Token =
  | { type: 'num'; value: number }
  | { type: 'op'; value: string }
  | { type: 'paren'; value: '(' | ')' };

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const cleaned = expr.replace(/,/g, '').replace(/₹/g, '').trim();

  while (i < cleaned.length) {
    const ch = cleaned[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let dotCount = 0;
      while (i < cleaned.length && /[0-9.]/.test(cleaned[i])) {
        if (cleaned[i] === '.') dotCount++;
        if (dotCount > 1) throw new Error('Invalid number format');
        numStr += cleaned[i];
        i++;
      }
      const value = Number(numStr);
      if (Number.isNaN(value)) throw new Error('Invalid number');
      tokens.push({ type: 'num', value });
      continue;
    }
    if (['+', '-', '*', '/', '%'].includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }
    if (ch === '(' || ch === ')') {
      tokens.push({ type: 'paren', value: ch });
      i++;
      continue;
    }
    throw new Error(`Unsupported character: ${ch}`);
  }
  return tokens;
}

export function evaluateMathExpression(rawInput: string): {
  expression: string;
  result: number;
} | null {
  // Handle percentage phrases like "15% of 8500" or "20 percent of 2450"
  const pctMatch = rawInput.match(/(\d+(?:\.\d+)?)\s*(?:%|percent)\s+of\s+₹?([\d,]+(?:\.\d+)?)/i);
  if (pctMatch) {
    const pct = Number(pctMatch[1]);
    const base = Number(pctMatch[2].replace(/,/g, ''));
    if (!Number.isNaN(pct) && !Number.isNaN(base)) {
      const result = Number(((pct / 100) * base).toFixed(4));
      return { expression: `${pct}% of ${base}`, result };
    }
  }

  // Extract pure arithmetic expression
  let candidate = rawInput
    .replace(/^(?:calculate|calc|compute|what is|what's|evaluate)\s+/i, '')
    .replace(/\?+$/, '')
    .replace(/\bx\b/gi, '*')
    .trim();

  if (!/[0-9]/.test(candidate) || !/[+\-*/%]/.test(candidate)) {
    return null;
  }

  // Trim trailing non-math words if any
  const exprMatch = candidate.match(/[-+*/%().0-9,\s₹]+/);
  if (!exprMatch) return null;
  candidate = exprMatch[0].trim();

  try {
    const tokens = tokenize(candidate);
    if (tokens.length === 0) return null;
    let pos = 0;

    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    const parseExpression = (): number => {
      let left = parseTerm();
      while (peek()?.type === 'op' && (peek()?.value === '+' || peek()?.value === '-')) {
        const op = consume().value;
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    };

    const parseTerm = (): number => {
      let left = parseFactor();
      while (
        peek()?.type === 'op' &&
        (peek()?.value === '*' || peek()?.value === '/' || peek()?.value === '%')
      ) {
        const op = consume().value;
        const right = parseFactor();
        if ((op === '/' || op === '%') && right === 0) {
          throw new Error('Division by zero');
        }
        if (op === '*') left *= right;
        else if (op === '/') left /= right;
        else left %= right;
      }
      return left;
    };

    const parseFactor = (): number => {
      const tok = peek();
      if (!tok) throw new Error('Unexpected end of expression');
      if (tok.type === 'op' && (tok.value === '+' || tok.value === '-')) {
        consume();
        const val = parseFactor();
        return tok.value === '-' ? -val : val;
      }
      if (tok.type === 'paren' && tok.value === '(') {
        consume();
        const val = parseExpression();
        const closing = consume();
        if (!closing || closing.type !== 'paren' || closing.value !== ')') {
          throw new Error('Mismatched parentheses');
        }
        return val;
      }
      if (tok.type === 'num') {
        consume();
        return tok.value;
      }
      throw new Error('Unexpected token');
    };

    const result = parseExpression();
    if (pos !== tokens.length || !Number.isFinite(result)) {
      return null;
    }

    return {
      expression: candidate,
      result: Number(result.toFixed(6)),
    };
  } catch {
    return null;
  }
}
