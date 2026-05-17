
// =========================================
// Configuração dos problemas no frontend
// =========================================

const PROBLEMS_CONFIG = {
  p1: {
    description: '📌 Dado um array de números, retorne o elemento que aparece com maior frequência. Em caso de empate, retorne qualquer um dos mais frequentes.',
    starterCode: `function solve(arr) {
  // seu código aqui
  // Exemplo: solve([1, 2, 2, 3]) → 2
  return null;
}
module.exports = solve;`
  },
  p2: {
    description: '📌 Dada uma string, retorne <strong>true</strong> se ela for um palíndromo (igual ao seu inverso) ou <strong>false</strong> caso contrário. Considere apenas letras minúsculas sem espaços.',
    starterCode: `function solve(s) {
  // seu código aqui
  // Exemplo: solve("arara") → true
  // Exemplo: solve("banana") → false
  return false;
}
module.exports = solve;`
  },
  p3: {
    description: '📌 Dado um array de números, retorne o <strong>segundo maior número único</strong>. Se não existir (todos iguais ou apenas um elemento único), retorne <strong>null</strong>.',
    starterCode: `function solve(arr) {
  // seu código aqui
  // Exemplo: solve([3, 1, 4, 1, 5, 9]) → 5
  // Exemplo: solve([1, 1, 1]) → null
  return null;
}
module.exports = solve;`
  },
  p4: {
    description: '📌 Dada uma string com palavras separadas por espaço, retorne o número de <strong>palavras únicas</strong> (sem considerar maiúsculas/minúsculas).',
    starterCode: `function solve(s) {
  // seu código aqui
  // Exemplo: solve("o gato e o rato") → 4
  // Exemplo: solve("Sim sim SIM nao") → 2
  return 0;
}
module.exports = solve;`
  },
  p5: {
    description: '📌 Dados dois arrays, retorne <strong>true</strong> se houver pelo menos um elemento presente nos dois arrays, ou <strong>false</strong> caso contrário.',
    starterCode: `function solve(a, b) {
  // seu código aqui
  // Exemplo: solve([1, 2, 3], [4, 5, 3]) → true
  // Exemplo: solve([1, 2, 3], [4, 5, 6]) → false
  return false;
}
module.exports = solve;`
  }
};

// =========================================
// Atualiza interface ao trocar de problema
// =========================================

function onProblemChange() {
  const select = document.getElementById('problem-select');
  const problemId = select.value;
  const config = PROBLEMS_CONFIG[problemId];

  // Atualiza descrição
  const descEl = document.getElementById('problem-description');
  descEl.innerHTML = config.description;

  // Carrega código inicial
  const codeEl = document.getElementById('code');
  codeEl.value = config.starterCode;

  // Limpa resultado anterior
  const resultEl = document.getElementById('result');
  resultEl.innerHTML = '<span class="placeholder-text">O feedback aparecerá aqui após a avaliação...</span>';
}

// =========================================
// Avaliação do código
// =========================================

async function evaluateCode() {
  const md = window.markdownit();
  const code = document.getElementById('code').value.trim();
  const problemId = document.getElementById('problem-select').value;
  const btn = document.getElementById('btn-evaluate');
  const spinner = document.getElementById('spinner');
  const feedback = document.getElementById('result');

  if (!code) {
    feedback.innerHTML = '<span style="color:#f87171;">⚠️ Escreva sua solução antes de avaliar.</span>';
    return;
  }

  // Estado de carregamento
  btn.disabled = true;
  spinner.style.display = 'block';
  feedback.innerHTML = '<span class="placeholder-text">Avaliando seu código...</span>';

  try {
    const res = await fetch('http://localhost:3000/evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, problemId })
    });

    const data = await res.json();

    if (data.error) {
      feedback.innerHTML = `<span style="color:#f87171;">❌ Erro: ${data.error}</span>`;
      return;
    }

    // Prompt para a IA local (Gemini Nano)
    const initialPrompt = [
      {
        role: "system",
        content: `
## Você é um avaliador pedagógico de programação JavaScript.

### Seu objetivo é gerar um feedback educativo, claro e construtivo para estudantes iniciantes.

#### Regras:
- Explique pontos positivos e negativos.
- Seja técnico, mas didático.
- Ao invés de escrever "qualityScore" escreva: "índice de qualidade". E continue seguindo este padrão.
- O problema avaliado foi: "${data.problemLabel}".
#### Considere:
- corretude
- estratégia algorítmica
- qualidade do código
- escopo
- uso de recursos modernos do JavaScript
- complexidade estrutural
#### Proibições:
- humilhar o aluno
- inventar problemas inexistentes
- inventar métricas ou dados que não estejam presentes na submissão
- usar informações que não estejam na submissão
- exibir o código no feedback
- usar palavras em inglês no feedback
- exibir nomes de métricas, variáveis ou features do backend como "Global Features", "usesLet", "usesConst", etc, apenas explique o significado de cada uma delas se necessário.
#### O feedback deve:
- ter entre 1 e 3 parágrafos
- mencionar boas práticas detectadas
- sugerir melhorias reais
- usar linguagem simples
- ter formato de markdown
- ser compreendido por um iniciante em programação
- ter vocabulário simples e didático
- ter uma saudação inicial
- ter uma despedida final
- ter uma estrutura lógica e organizada
        `
      }
    ];

    const temperature = 1;
    const topK = 3;

    const session = await LanguageModel.create({
      expectedInputLanguages: ["pt-br"],
      temperature,
      topK,
      initialPrompt
    });

    const response = await session.promptStreaming([
      {
        role: "user",
        content: `Avalie esta submissão: ${JSON.stringify(data, null, 2)}`
      }
    ]);

    let fulltext = '';
    feedback.innerHTML = '';

    for await (const chunk of response) {
      fulltext += chunk;
      feedback.innerHTML = md.render(fulltext);
    }

  } catch (e) {
    feedback.innerHTML = `<span style="color:#f87171;">❌ Erro inesperado: ${e.message}</span>`;
  } finally {
    btn.disabled = false;
    spinner.style.display = 'none';
  }
}