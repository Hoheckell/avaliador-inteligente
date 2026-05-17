const esprima = require('esprima');

function extractFeatures(code) {
  let ast;

  try {
    ast = esprima.parseScript(code, { tolerant: true });
  } catch (e) {
    return null;
  }

  let numLoops = 0;
  let loopStack = 0;
  let nestedLoops = 0;

  let usesReduce = 0;
  let usesSort = 0;

  let usesObjectKeys = 0;

  let usesMap = 0;
  let usesMapSetGet = 0;

  let usesFrequencyPattern = 0;
  let frequencyIncrement = 0;

  let doubleLoopPattern = 0;
  let usesMaxComparison = 0;

  function traverse(node) {
  if (!node) return;

  // loops
  if (
    node.type === 'ForStatement' ||
    node.type === 'WhileStatement' ||
    node.type === 'ForOfStatement'
  ) {
    numLoops++;
    loopStack++;

    if (loopStack > 1) {
      nestedLoops = 1;
      doubleLoopPattern = 1;
    }
  }

  // detecta reduce, sort, etc...
  if (node.type === 'CallExpression') {
    const callee = node.callee;

    if (callee.property && callee.property.name === 'reduce') {
      usesReduce = 1;
    }

    if (callee.property && callee.property.name === 'sort') {
      usesSort = 1;
    }
  }

  // detectar padrão de frequência
if (node.type === 'AssignmentExpression') {
  if (node.left.type === 'MemberExpression') {

    // freq[x] = (...) + 1
    if (
      node.right.type === 'BinaryExpression' &&
      node.right.operator === '+'
    ) {
      frequencyIncrement = 1;
      usesFrequencyPattern = 1;
    }

    // freq[x] = freq[x] || 0
    if (
      node.right.type === 'LogicalExpression' &&
      node.right.operator === '||'
    ) {
      usesFrequencyPattern = 1;
    }
  }
}
// detectar ++
if (node.type === 'UpdateExpression') {
  if (node.operator === '++') {
    frequencyIncrement = 1;
    usesFrequencyPattern = 1;
  }
}

  // 👉 AQUI entra sua nova regra
  if (
    node.type === 'IfStatement' &&
    node.test &&
    node.test.type === 'BinaryExpression' &&
    node.test.operator === '>'
  ) {
    usesMaxComparison = 1;
  }

  // continuar traversal
  for (let key in node) {
    if (node[key] && typeof node[key] === 'object') {
      if (Array.isArray(node[key])) {
        node[key].forEach(traverse);
      } else {
        traverse(node[key]);
      }
    }
  }

  // sair do loop
  if (
    node.type === 'ForStatement' ||
    node.type === 'WhileStatement' ||
    node.type === 'ForOfStatement'
  ) {
    loopStack--;
  }
}

  traverse(ast);

  return [
    numLoops,
    nestedLoops,
    usesReduce,
    usesSort,
    doubleLoopPattern,
    usesFrequencyPattern,
    frequencyIncrement,
    usesObjectKeys,
    usesMap,
    usesMapSetGet,
    usesMaxComparison
  ];
}

module.exports = extractFeatures;