const esprima = require('esprima');

function extractGlobalFeatures(code) {

  const ast = esprima.parseScript(code, {
    comment: true,
    loc: true
  });

  // =========================
  // features
  // =========================

  let usesConst = 0;
  let usesLet = 0;
  let usesVar = 0;

  let implicitGlobals = 0;

  let usesMap = 0;
  let usesFilter = 0;
  let usesReduce = 0;
  let usesFind = 0;
  let usesIncludes = 0;

  let usesObjectKeys = 0;
  let usesObjectEntries = 0;

  let loopCount = 0;
  let conditionCount = 0;

  let maxNestingDepth = 0;
  let currentDepth = 0;

  let functionCount = 0;

  let shortVariableNames = 0;

  const declaredVariables = new Set();

  // =========================
  // traversal
  // =========================

  function traverse(node) {
    if (!node) return;
        let increasedDepth = false;

        if (isStructuralNode(node)) {
            currentDepth++;
            increasedDepth = true;

            if (currentDepth > maxNestingDepth) {
                maxNestingDepth = currentDepth;
            }
        }
    function isStructuralNode(node) {
        return [
            'IfStatement',
            'ForStatement',
            'WhileStatement',
            'ForOfStatement',
            'ForInStatement',
            'SwitchStatement',
            'FunctionDeclaration',
            'FunctionExpression',
            'ArrowFunctionExpression'
        ].includes(node.type);
    }

    // =========================
    // variáveis
    // =========================

    if (node.type === 'VariableDeclaration') {

      if (node.kind === 'const') usesConst = 1;
      if (node.kind === 'let') usesLet = 1;
      if (node.kind === 'var') usesVar = 1;

      for (const decl of node.declarations) {

        if (decl.id && decl.id.name) {

          declaredVariables.add(decl.id.name);

          if (decl.id.name.length <= 2) {
            shortVariableNames++;
          }
        }
      }
    }

    // =========================
    // globals implícitas
    // =========================

    if (node.type === 'AssignmentExpression') {

      if (
        node.left.type === 'Identifier' &&
        !declaredVariables.has(node.left.name)
      ) {
        implicitGlobals++;
      }
    }

    // =========================
    // chamadas de função
    // =========================

    if (node.type === 'CallExpression') {

      const callee = node.callee;

      if (callee.property) {

        const name = callee.property.name;

        if (name === 'map') usesMap = 1;
        if (name === 'filter') usesFilter = 1;
        if (name === 'reduce') usesReduce = 1;
        if (name === 'find') usesFind = 1;
        if (name === 'includes') usesIncludes = 1;
        if (name === 'keys') usesObjectKeys = 1;
        if (name === 'entries') usesObjectEntries = 1;
      }
    }

    // =========================
    // loops
    // =========================

    if (
      node.type === 'ForStatement' ||
      node.type === 'WhileStatement' ||
      node.type === 'ForOfStatement' ||
      node.type === 'ForInStatement'
    ) {
      loopCount++;
    }

    // =========================
    // condicionais
    // =========================

    if (
      node.type === 'IfStatement' ||
      node.type === 'SwitchStatement'
    ) {
      conditionCount++;
    }

    // =========================
    // funções
    // =========================

    if (
      node.type === 'FunctionDeclaration' ||
      node.type === 'ArrowFunctionExpression' ||
      node.type === 'FunctionExpression'
    ) {
      functionCount++;
    }

    // =========================
    // recursão
    // =========================

    for (let key in node) {

      if (
        node[key] &&
        typeof node[key] === 'object'
      ) {

        if (Array.isArray(node[key])) {
          node[key].forEach(traverse);
        } else {
          traverse(node[key]);
        }
      }
    }

    if (increasedDepth) {
      currentDepth--;
    }
  }

  traverse(ast);

  // =========================
  // legibilidade
  // =========================

  const hasComments = ast.comments.length > 0 ? 1 : 0;

  const lineCount = code
    .split('\n')
    .filter(l => l.trim())
    .length;

  // =========================
  // retorno
  // =========================

  return {

    usesConst,
    usesLet,
    usesVar,

    implicitGlobals,

    usesMap,
    usesFilter,
    usesReduce,
    usesFind,
    usesIncludes,

    usesObjectKeys,
    usesObjectEntries,

    loopCount,
    conditionCount,

    maxNestingDepth,

    functionCount,

    shortVariableNames,

    hasComments,

    lineCount
  };
}

module.exports = extractGlobalFeatures;