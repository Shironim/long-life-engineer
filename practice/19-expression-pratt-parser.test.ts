import assert from 'node:assert/strict'
import test from 'node:test'
import { evaluateExpression } from './19-expression-pratt-parser.ts'

test('evaluateExpression menghormati operator precedence, kurung, dan unary minus', () => {
  assert.equal(evaluateExpression('1 + 2 * 3'), 7)
  assert.equal(evaluateExpression('(1 + 2) * 3'), 9)
  assert.equal(evaluateExpression('10 - 3 * 2 + 8 / 4'), 6)
  assert.equal(evaluateExpression('-5 + (2 * 3)'), 1)
})

test('evaluateExpression melempar error pada input tidak valid atau pembagian nol', () => {
  assert.throws(() => evaluateExpression(''), SyntaxError)
  assert.throws(() => evaluateExpression('(1 + 2'), SyntaxError)
  assert.throws(() => evaluateExpression('10 / 0'), RangeError)
})
