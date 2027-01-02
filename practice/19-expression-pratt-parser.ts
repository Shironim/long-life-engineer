// Latihan 19: Lexer & Recursive Descent Arithmetic Evaluator
//
// Mem-parse ekspresi aritmetika (+, -, *, /, tanda kurung) dengan prioritas operator yang benar.
// Kompleksitas: Time O(n), Space O(n) untuk token dan kedalaman rekursi.

type Token =
  | { readonly type: 'NUM'; readonly value: number }
  | { readonly type: 'OP'; readonly value: '+' | '-' | '*' | '/' }
  | { readonly type: 'LPAREN' }
  | { readonly type: 'RPAREN' }

function readNumber(input: string, start: number): { value: number; nextIndex: number } {
  let i = start
  while (i < input.length && /[\d.]/.test(input[i])) i += 1
  const raw = input.slice(start, i)
  const value = Number(raw)
  if (!Number.isFinite(value)) throw new SyntaxError(`Invalid number: ${raw}`)
  return { value, nextIndex: i }
}

function tokenizeMath(input: string): Token[] {
  const tokens: Token[] = []
  let i = 0
  while (i < input.length) {
    const ch = input[i]
    if (/\s/.test(ch)) {
      i += 1
      continue
    }
    if (/\d/.test(ch)) {
      const parsed = readNumber(input, i)
      tokens.push({ type: 'NUM', value: parsed.value })
      i = parsed.nextIndex
      continue
    }
    if (ch === '+' || ch === '-' || ch === '*' || ch === '/') {
      tokens.push({ type: 'OP', value: ch })
      i += 1
      continue
    }
    if (ch === '(' || ch === ')') {
      tokens.push({ type: ch === '(' ? 'LPAREN' : 'RPAREN' })
      i += 1
      continue
    }
    throw new SyntaxError(`Unexpected character: ${ch}`)
  }
  return tokens
}

export function evaluateExpression(input: string): number {
  const tokens = tokenizeMath(input)
  if (tokens.length === 0) throw new SyntaxError('Empty expression')
  let pos = 0

  const peek = (): Token | undefined => tokens[pos]
  const consume = (): Token | undefined => {
    const tok = tokens[pos]
    pos += 1
    return tok
  }

  function parseFactor(): number {
    const tok = consume()
    if (!tok) throw new SyntaxError('Unexpected end of expression')
    if (tok.type === 'NUM') return tok.value
    if (tok.type === 'OP' && tok.value === '-') return -parseFactor()
    if (tok.type === 'LPAREN') {
      const inner = parseExpr()
      const closing = consume()
      if (!closing || closing.type !== 'RPAREN') {
        throw new SyntaxError('Missing closing parenthesis')
      }
      return inner
    }
    throw new SyntaxError('Unexpected token in factor')
  }

  function parseTerm(): number {
    let left = parseFactor()
    while (true) {
      const next = peek()
      if (!next || next.type !== 'OP' || (next.value !== '*' && next.value !== '/')) break
      consume()
      const right = parseFactor()
      if (next.value === '/' && right === 0) throw new RangeError('Division by zero')
      left = next.value === '*' ? left * right : left / right
    }
    return left
  }

  function parseExpr(): number {
    let left = parseTerm()
    while (true) {
      const next = peek()
      if (!next || next.type !== 'OP' || (next.value !== '+' && next.value !== '-')) break
      consume()
      const right = parseTerm()
      left = next.value === '+' ? left + right : left - right
    }
    return left
  }

  const result = parseExpr()
  if (pos !== tokens.length) {
    throw new SyntaxError('Unexpected trailing tokens')
  }
  return result
}
