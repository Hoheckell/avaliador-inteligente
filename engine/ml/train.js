// O TensorFlow.js é carregado. Ele é a nossa biblioteca principal (o "motor" matemático).
// O 'fs' é apenas um módulo do Node.js para ler e salvar arquivos no seu computador.
const tf = require('@tensorflow/tfjs-node');
const fs = require('fs');
const path = require('path');

// ==========================================
// 1. CARREGAR DATASETS (Pegando todas as apostilas de problemas)
// ==========================================
const datasets = [
  path.join(__dirname, '../../problems/p1-frequency/dataset.json'),
  path.join(__dirname, '../../problems/p2-palindrome/dataset.json'),
  path.join(__dirname, '../../problems/p3-second-largest/dataset.json'),
  path.join(__dirname, '../../problems/p4-unique-words/dataset.json'),
  path.join(__dirname, '../../problems/p5-array-intersection/dataset.json')
];

let rawData = [];
for (const path of datasets) {
  if (fs.existsSync(path)) {
    const data = JSON.parse(fs.readFileSync(path, 'utf-8'));
    console.log(`Carregado: ${path} com ${data.length} exemplos.`);
    rawData = rawData.concat(data);
  }
}
console.log(`Total de exemplos carregados para treinamento: ${rawData.length}`);

// ==========================================
// 2. PREPARAR DADOS (Separando o enunciado do gabarito)
// ==========================================
// Features: O que o modelo usa para aprender (ex: tamanho de uma casa, número de quartos).
const features = rawData.map(d => d.features);
// Labels: A resposta que queremos que ele adivinhe (ex: o preço da casa).
const labels = rawData.map(d => d.score);

// ==========================================
// 3. CONVERTER PARA TENSOR (Traduzindo para o idioma da IA)
// ==========================================
// O TensorFlow não entende arrays comuns do JavaScript muito bem. 
// Ele exige "Tensores", que são matrizes matemáticas super otimizadas para cálculos rápidos.
const xs = tf.tensor2d(features);
const ys = tf.tensor2d(labels, [labels.length, 1]);

// ==========================================
// 4. NORMALIZAÇÃO (Colocando os números na mesma régua)
// ==========================================
// Imagine que você tem: um tamanho de sapato (38) e uma idade (45).
// O número 45 é muito maior que 38, mas 45 anos é "normal" e 38 é um sapato "pequeno".
// A rede neural erra se não olharmos para a escala.
// Normalizar coloca tudo em uma escala de 0 a 1 para a IA entender melhor.
// Se uma feature vai de 0 a 10 e outra vai de 0 a 1.000.000, o modelo se confunde.
// A normalização espreme todos os valores para ficarem na mesma escala (geralmente entre 0 e 1).
// Isso torna o aprendizado muito mais estável e rápido.
const { normalizedXs, min, max } = normalize(xs);

function normalize(tensor) {
  const min = tensor.min(0);
  const max = tensor.max(0);
  const range = max.sub(min).add(tf.scalar(1e-7));
  const normalized = tensor.sub(min).div(range);
  return {
    normalizedXs: normalized,
    min,
    max
  };
}

// ==========================================
// 5. CRIAR O MODELO (Construindo o cérebro)
// ==========================================
// tf.sequential() cria um modelo em que a informação flui em linha reta, camada por camada.
const model = tf.sequential();

// A primeira camada define o tamanho da "boca" do modelo.
// inputShape: [features[0].length] diz: "Espere receber vetores com o mesmo tamanho dos nossos dados de entrada".
// units: 16 são os "neurônios" dessa camada. É um número arbitrário, mas um bom começo é um pouco maior que a entrada.
// activation: 'relu' é a função de ativação. Ela introduz não-linearidade, permitindo que o modelo aprenda padrões complexos.
// Camada Oculta 1: 'dense' significa que todos os "neurônios" se conectam à camada anterior.
// 'relu' é a função de ativação. Ela ajuda a IA a aprender padrões complexos (não-lineares).
model.add(tf.layers.dense({
  units: 16,// 16 neurônios nesta camada
  activation: 'relu',
  inputShape: [features[0].length]// A primeira camada precisa saber o tamanho da entrada
}));
// Camada Oculta 2: 8 neurônios. É menor, forçando o modelo a aprender representações mais compactas, Mais 8 neurônios para refinar o raciocínio.
model.add(tf.layers.dense({
  units: 8,
  activation: 'relu'
}));

// Camada de Saída: Apenas 1 neurônio, pois queremos prever apenas um valor (o score),
// 1 único neurônio, pois queremos prever um único número (o score/preço/nota).
// Não usamos 'relu' aqui porque o score pode ser negativo ou qualquer número.
model.add(tf.layers.dense({
  units: 1
}));

//==========================================
// 6. COMPILAR (Ajustando a receita)
//==========================================
// Compilação: Aqui definimos as regras do treinamento
model.compile({
  // Otimizador 'adam': É o "professor" que ajusta o cérebro do aluno. 0.001 é o tamanho do passo que ele dá ao aprender.
  optimizer: tf.train.adam(0.001),
  // Função de perda (Loss): 'meanSquaredError' mede o quão longe o chute da IA passou do gabarito real.
  loss: 'meanSquaredError', // 'meanSquaredError': É a "conta de erro". Ele calcula a média do quadrado da diferença entre o que a IA disse e o que era certo.
  metrics: ['mse']// 'mse': É uma métrica para acompanhar. Queremos que o 'mse' diminua.
});

// ==========================================
// 7. TREINAR (A hora da prova)
// ==========================================
// Treinamento: O modelo estuda os dados.
async function train() {
  await model.fit(normalizedXs, ys, {
    epochs: 100,// Epochs: Aumentado para 100 épocas para estabilizar o aprendizado com mais dados.
    batchSize: 8,// Batch Size: Aumentado para 8 por causa do dataset maior.
    shuffle: true,// Shuffle: Embaralha os dados a cada epoch para evitar vícios.
    callbacks: {// Callbacks: Funções que rodam durante o treinamento para monitorar ou intervir.
      onEpochEnd: (epoch, logs) => {
        // onEpochEnd: Executado ao final de cada epoch. Mostramos o "Loss" a cada 10 épocas ou na última.
        if (epoch % 10 === 0 || epoch === 99) {
          console.log(`Epoch ${epoch}: loss = ${logs.loss.toFixed(4)}`);
        }
      }
    }
  });

// ==========================================
  // 8. SALVAR MODELO (Guardando o conhecimento)
  // ==========================================
  // Salva os "pesos" (o que a rede aprendeu) no seu disco rígido para uso futuro.
  const modelDir = path.join(__dirname, '../../model');
  await model.save(`file://${modelDir}`);

  // Salva também os valores de normalização. Sem eles, novos dados no futuro serão processados na escala errada!
  fs.writeFileSync(path.join(modelDir, 'normalization.json'), JSON.stringify({
    min: await min.array(),
    max: await max.array()
  }));

  console.log('Modelo treinado e salvo!');
}

train();