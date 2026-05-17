// Problema 5: Verificar se dois arrays têm algum elemento em comum
// Retorna true se houver pelo menos um elemento presente nos dois arrays.
module.exports = [
  { input: [[1, 2, 3], [4, 5, 3]], expected: true },
  { input: [[1, 2, 3], [4, 5, 6]], expected: false },
  { input: [[], [1, 2]], expected: false },
  { input: [[7, 8], [7, 9]], expected: true },
  { input: [['a', 'b'], ['c', 'd']], expected: false },
  { input: [['x'], ['x', 'y']], expected: true },
];
