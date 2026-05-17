function calculateQualityScore(f) {

  let score = 10;

  // globals implícitas
  score -= f.implicitGlobals * 3;

  // var
  if (f.usesVar) {
    score -= 1;
  }

  // nesting excessivo
  if (f.maxNestingDepth >= 5) {
    score -= 2;
  }

  // muitos nomes curtos
  if (f.shortVariableNames >= 5) {
    score -= 1;
  }

  // ausência de const
  if (!f.usesConst) {
    score -= 1;
  }

  // complexidade excessiva
  if (f.loopCount >= 4) {
    score -= 1;
  }

  return Math.max(0, score);
}

module.exports = calculateQualityScore;