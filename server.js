const express = require('express');
const fs = require('fs');
const tf = require('@tensorflow/tfjs-node');
const path = require('path');

const extractFeatures = require('./engine/ast/localFeatures');
const extractGlobalFeatures = require('./engine/ast/globalFeatures');
const calculateQualityScore = require('./engine/heuristics/qualityScore');
const runStudentCode = require('./engine/sandbox/codeRunner');

// =========================================
// Mapeamento dos problemas disponíveis
// =========================================

const PROBLEMS = {
  p1: {
    label: 'Encontrar o elemento que mais se repete em um array',
    tests: require('./problems/p1-frequency/tests'),
    // Problema 1: recebe array, retorna número
    run: (code, t) => runStudentCode(code, t.input)
  },
  p2: {
    label: 'Verificar se uma string é palíndromo',
    tests: require('./problems/p2-palindrome/tests'),
    run: (code, t) => runStudentCode(code, t.input)
  },
  p3: {
    label: 'Encontrar o segundo maior número de um array',
    tests: require('./problems/p3-second-largest/tests'),
    run: (code, t) => runStudentCode(code, t.input)
  },
  p4: {
    label: 'Contar palavras únicas em uma string',
    tests: require('./problems/p4-unique-words/tests'),
    run: (code, t) => runStudentCode(code, t.input)
  },
  p5: {
    label: 'Verificar se dois arrays têm algum elemento em comum',
    tests: require('./problems/p5-array-intersection/tests'),
    // Problema 5: recebe dois arrays como argumentos separados
    run: (code, t) => runStudentCode(code, t.input[0], t.input[1])
  }
};

const app = express();
app.use(express.json());
app.use(express.static('public'));

let model;
let normMin;
let normMax;

async function loadModel() {
  const modelPath = path.join(__dirname, 'model', 'model.json');
  model = await tf.loadLayersModel(`file://${modelPath}`);

  const norm = JSON.parse(
    fs.readFileSync(path.join(__dirname, 'model', 'normalization.json'), 'utf-8')
  );

  normMin = tf.tensor2d([norm.min],
  [1, norm.min.length],
  'float32'
  );
  normMax = tf.tensor2d([norm.max],
  [1, norm.max.length],
  'float32'
  );
}

function normalizeInput(features) {
  const input = tf.tensor2d(
    [features],
    [1, features.length],
    'float32'
  );
  const range = normMax.sub(normMin).add(tf.scalar(1e-7));
  return input.sub(normMin).div(range);
}

function evaluateCorrectness(code, problem) {
  let passed = 0;
  const tests = problem.tests;

  for (const t of tests) {
    try {
      const result = problem.run(code, t);
      if (result === t.expected) passed++;
    } catch (e) {}
  }

  return passed / tests.length;
}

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

  if (globalFeatures) {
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
  }

  return feedback;
}

// =========================================
// Endpoint: listar problemas disponíveis
// =========================================

app.get('/problems', (req, res) => {
  const list = Object.entries(PROBLEMS).map(([id, p]) => ({
    id,
    label: p.label
  }));
  res.json(list);
});

// =========================================
// Endpoint: avaliar código
// =========================================

app.post('/evaluate', async (req, res) => {
  try {
    const code = req.body.code;
    const problemId = req.body.problemId || 'p1';

    const problem = PROBLEMS[problemId];
    if (!problem) {
      return res.status(400).json({ error: `Problema '${problemId}' não encontrado.` });
    }

    const features = extractFeatures(code);
    const correctness = evaluateCorrectness(code, problem);
    const globalFeatures = extractGlobalFeatures(code);
    const qualityScore = calculateQualityScore(globalFeatures);

    const normalized = normalizeInput(features);
    const prediction = model.predict(normalized);
    const predictedScore = (await prediction.data())[0];

    console.log('Problema:', problemId, '| features validas:', features.every(Number.isFinite));

    let adjusted = predictedScore;
    if (features[5]) adjusted += 1.5;
    if (features[4]) adjusted -= 2;

    const finalScore = Math.max(
      0,
      Math.min(
        10,
        (
          correctness * 4 +
          adjusted * 0.3 +
          qualityScore * 0.3
        )
      )
    );

    const feedback = generateFeedback(features, correctness, finalScore, globalFeatures, qualityScore);

    const evaluation = {
      problemId,
      problemLabel: problem.label,
      correctness,
      features,
      globalFeatures,
      qualityScore,
      predictedScore: Number(predictedScore.toFixed(2)),
      finalScore: Number(finalScore.toFixed(2)),
      feedback
    };

    return res.json(evaluation);
  } catch (e) {
    res.status(500).json({ error: 'erro ao avaliar código: ' + e.message });
  }
});

loadModel().then(() => {
  app.listen(3000, () => {
    console.log('Servidor rodando em http://localhost:3000');
  });
});