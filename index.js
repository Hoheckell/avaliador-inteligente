const fs = require('fs');
const tf = require('@tensorflow/tfjs-node');
const path = require('path');

const extractFeatures = require('./engine/ast/localFeatures');
const runStudentCode = require('./engine/sandbox/codeRunner');
const tests = require('./problems/p1-frequency/tests');
const extractGlobalFeatures = require('./engine/ast/globalFeatures');
const calculateQualityScore = require('./engine/heuristics/qualityScore');

// =============================
// 1. carregar modelo e normalização
// =============================

let model;
let normMin;
let normMax;

async function loadModel() {
  const modelDir = path.join(__dirname, 'model');
  model = await tf.loadLayersModel(`file://${modelDir}/model.json`);

  const norm = JSON.parse(
    fs.readFileSync(path.join(modelDir, 'normalization.json'), 'utf-8')
  );

  normMin = tf.tensor(norm.min);
  normMax = tf.tensor(norm.max);
}

// =============================
// 2. normalizar features
// =============================

function normalizeInput(features) {
  const input = tf.tensor2d([features]);

  return input.sub(normMin).div(normMax.sub(normMin));
}

// =============================
// 3. rodar testes (corretude)
// =============================

function evaluateCorrectness(code) {
  let passed = 0;

  for (const t of tests) {
    try {
      const result = runStudentCode(code, t.input);

      if (result === t.expected) {
        passed++;
      }
    } catch (e) {
      // ignora erro de execução
    }
  }

  return passed / tests.length;
}

// =============================
// 4. gerar feedback
// =============================

function generateFeedback(features, correctness, score, globalFeatures, qualityScore) {
  const feedback = [];

  if (correctness < 1) {
    feedback.push('sua solução não passou em todos os testes');
  }

  if (features[4]) {
    feedback.push('uso de loop duplo, complexidade alta');
  }

  if (features[3]) {
    feedback.push('uso de sort não é adequado para este problema');
  }

  if (features[5]) {
    feedback.push('boa abordagem usando contagem de frequência');
  }

  if (score > 8) {
    feedback.push('solução bem estruturada');
  }

  if (globalFeatures.usesVar) {
    feedback.push('evite usar var, prefira let/const');
  }

  if (globalFeatures.implicitGlobals > 0) {
    feedback.push('evite variáveis globais implícitas');
  }

  if (globalFeatures.maxNestingDepth > 3) {
    feedback.push('muito aninhamento de código, tente simplificar');
  }

  if (globalFeatures.shortVariableNames > 5) {
    feedback.push('use nomes de variáveis mais descritivos');
  }

  return feedback;
}

// =============================
// 5. fluxo principal
// =============================

async function main() {
  await loadModel();

  // ler código do aluno
  const code = fs.readFileSync(path.join(__dirname, 'student.js'), 'utf-8');

  // extrair features
  const features = extractFeatures(code); // features locais
  const globalFeatures = extractGlobalFeatures(code); // features globais

  const qualityScore = calculateQualityScore(globalFeatures); // calculo de qualidade

  const allFeatures = [...features, ...Object.values(globalFeatures)];

  if (!features) {
    console.log('Código inválido');
    return;
  }

  // avaliar corretude
  const correctness = evaluateCorrectness(code);

  // normalizar entrada
  const normalizedInput = normalizeInput(features);

  // predição
  const prediction = model.predict(normalizedInput);

  const predictedScore = (await prediction.data())[0];

let adjustedScore = predictedScore;

if (features[5]) adjustedScore += 1.5; // frequência
if (features[4]) adjustedScore -= 2;   // loop duplo

const finalScore = Math.max(
  0,
  Math.min(
    10,
    (
      correctness * 4 +
      adjustedScore * 0.3 +
      qualityScore * 0.3
    )
  )
);

  // feedback
  const feedback = generateFeedback(features, correctness, finalScore, globalFeatures, qualityScore);

  // saída
  console.log({
    correctness,
    features,
    globalFeatures,
    qualityScore,
    predictedScore: Number(predictedScore.toFixed(2)),
    finalScore: Number(finalScore.toFixed(2)),
    feedback
  });
}

main();