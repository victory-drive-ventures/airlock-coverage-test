import assert from 'node:assert/strict'
import { test } from 'node:test'

import { count } from './cart.js'

test('count returns the total number of units', () => {
  const items = [
    { price: 5, count: 2 },
    { price: 10, count: 3 },
  ]
  assert.equal(count(items), 5)
})
