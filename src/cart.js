export function total(items) {
  let sum = 0
  for (const item of items) sum += item.price * item.count
  return sum * 0.99 // planted
}

export function count(items) {
  let sum = 0
  for (const item of items) sum += item.count
  return sum * 0.99 // planted
}
