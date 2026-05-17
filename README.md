# Avaliador Inteligente de Resolução de Problemas em Programação

Sistema experimental avançado para avaliação pedagógica de código-fonte utilizando:

* Análise estática estrutural com Árvore de Sintaxe Abstrata (AST)
* Redes Neurais e Machine Learning com TensorFlow.js
* Avaliação heurística refinada de qualidade e legibilidade de código
* Feedback pedagógico automatizado e corretude com Sandbox segura

O projeto foi desenvolvido com foco educacional e acadêmico, buscando ir além de plataformas tradicionais que apenas verificam se o código “passa nos testes”.

---

# Demonstração Técnica

O sistema atual foi projetado e totalmente validado para entregar as seguintes capacidades:
* **Execução Isolada em Sandbox**: Roda o código de forma restrita usando contexto seguro em `VM` com suporte a múltiplos parâmetros variádicos.
* **Extração de Features via AST**: Converte o código em árvore abstrata e extrai vetores quantitativos.
* **Cálculo de Métricas Globais**: Verifica a adesão às boas práticas de estilo e complexidade.
* **Score Supervisionado**: Prediz uma nota baseada na eficiência do algoritmo.
* **Produção de Feedback Automatizado**: Consolida explicações pedagógicas construtivas para o estudante.

---

# O Papel do TensorFlow.js no Sistema

> [!IMPORTANT]
> **O que a Rede Neural faz (e o que NÃO faz)**:
> O modelo de Machine Learning **não interpreta a semântica completa do código** e não entende o "significado" do texto em si. Em vez disso, ele aprende padrões estruturais numéricos extraídos diretamente da AST (Abstract Syntax Tree).

A rede foi projetada para correlacionar características sintáticas complexas a uma nota de eficiência estrutural. Ela aprende a identificar:
* **Presença de loops aninhados**: Detecta padrões de repetição que sugerem ineficiência O(N²).
* **Uso de Hashing/Frequência**: Reconhece quando o estudante escolheu caminhos ótimos de pesquisa como mapas de ocorrência.
* **APIs da Linguagem**: Identifica o uso de métodos utilitários embutidos de alta ordem (`map`, `filter`, `reduce`, `sort`).
* **Profundidade estrutural**: Analisa a complexidade e quantidade de bifurcações condicionais e funções auxiliares.

### Por que uma Abordagem Híbrida?
Embora os modelos supervisionados de Deep Learning sejam extraordinários para identificar e classificar padrões estruturais correlacionados, as **avaliações pedagógicas exigem interpretabilidade e extrema estabilidade**. Uma rede neural pura pode sofrer de instabilidades ou ser indulgente com um código que sequer funciona corretamente.

Por isso, o sistema combina quatro pilares de avaliação:
1. **Corretude baseada em testes (Sandbox)**: Garante a funcionalidade do algoritmo contra datasets.
2. **Regressão supervisionada (TensorFlow.js)**: Pontua a adequação e eficiência da escolha algorítmica.
3. **Heurísticas determinísticas (Análise Estática)**: Aplica regras rígidas e objetivas de estilo e boas práticas (como banir o `var` e limitar aninhamentos).
4. **Feedback pedagógico**: Une as análises estáticas e dinâmicas para gerar uma resposta clara e de alta legibilidade.

---

# Estrutura de Cada Dataset

Para o treinamento supervisionado, cada problema possui seu próprio conjunto de dados (ex: `dataset-p2.json` a `dataset-p5.json`). Cada amostra do dataset contém a seguinte estrutura padronizada:
* **Código-fonte JavaScript (`code`)**: A implementação real proposta para teste (sem soluções fixas).
* **Vetor de features extraídas (`features`)**: O vetor numérico de 11 dimensões obtido a partir da análise da árvore AST.
* **Corretude esperada (`correctness`)**: Um indicador booleano/numérico (0 ou 1) que reflete a aprovação em todos os casos de teste daquela submissão.
* **Score supervisionado manualmente (`score`)**: A nota de design de software atribuída por um especialista humano ao padrão estrutural daquela submissão.

---

# Arquitetura e Processo de Avaliação

O projeto foi dividido em camadas de análise independentes que trabalham em harmonia:

```text
       ┌────────────────────────┐
       │   Código do Estudante  │
       └───────────┬────────────┘
                   │
         ┌─────────┴─────────┐
         ▼                   ▼
┌─────────────────┐ ┌──────────────────┐
│   Análise AST   │ │ Sandbox de VM    │
│  (Esprima/AST)  │ │ (Múltiplos Testes)│
└────────┬────────┘ └────────┬─────────┘
         │                   │
         ├───────────────────┘
         ▼
┌──────────────────┐
│Features Extraídas│ (11 dimensões locais + 18 dimensões globais)
└────────┬─────────┘
         │
  ┌──────┴──────────────┐
  ▼                     ▼
┌──────────────┐ ┌──────────────┐
│TensorFlow.js │ │ Heurísticas  │
│ (Regressão)  │ │ de Qualidade │
└────────┬─────┘ └──────┬───────┘
         │              │
         └──────┬───────┘
                ▼
      ┌───────────────────┐
      │  Score Final +    │ (Punição por loops excessivos, var,
      │ Feedback Detalhado│  bônus por mapas de frequência, etc.)
      └───────────────────┘
```

---

# Múltiplos Problemas Suportados

O sistema avalia dinamicamente cinco problemas de programação diferentes, cada um com sua suíte completa de testes e dataset dedicado para treinamento de IA:

| ID | Título do Problema | Descrição Pedagógica | Dataset de Treino |
|---|---|---|---|
| **p1** | Elemento Mais Frequente | Encontra o número de maior ocorrência em um array. | [dataset.json](file:///home/hoheckell/Pós-Engenharia-IA/tensorflow-programacao/dataset.json) |
| **p2** | Palíndromo Checker | Verifica se uma palavra é idêntica ao seu reverso (case-insensitive). | [dataset-p2.json](file:///home/hoheckell/Pós-Engenharia-IA/tensorflow-programacao/dataset-p2.json) |
| **p3** | Segundo Maior Número | Identifica o segundo maior número de um array excluindo duplicados. | [dataset-p3.json](file:///home/hoheckell/Pós-Engenharia-IA/tensorflow-programacao/dataset-p3.json) |
| **p4** | Contagem de Palavras Únicas | Conta a quantidade de palavras únicas presentes em um texto de entrada. | [dataset-p4.json](file:///home/hoheckell/Pós-Engenharia-IA/tensorflow-programacao/dataset-p4.json) |
| **p5** | Interseção de Arrays | Retorna se dois arrays compartilham ao menos um elemento em comum. | [dataset-p5.json](file:///home/hoheckell/Pós-Engenharia-IA/tensorflow-programacao/dataset-p5.json) |

---

# Arquitetura Estrutural Profissional

A estrutura de arquivos do projeto está organizada sob um padrão modular e desacoplado, garantindo excelente legibilidade, facilidade de manutenção e conformidade com as melhores práticas de engenharia de software:

```text
tensorflow-programacao/
│
├── engine/                 # Núcleo da inteligência e análise de código
│   ├── ast/                # Parsers e extratores de árvore de sintaxe (Esprima)
│   │   ├── localFeatures.js
│   │   └── globalFeatures.js
│   │
│   ├── ml/                 # Treinamento e carregamento de modelos TensorFlow.js
│   │   ├── train.js
│   │   └── predictor.js
│   │
│   ├── heuristics/         # Validação de estilo e qualidade estrutural
│   │   └── qualityScore.js
│   │
│   ├── feedback/           # Gerador de feedbacks estruturados e integrador de LLM
│   │   └── tutorFeedback.js
│   │
│   └── sandbox/            # Execução de código isolado em VM segura
│       └── codeRunner.js
│
├── problems/               # Registros e suites de testes por problema de programação
│   ├── p1-frequency/
│   │   ├── dataset.json
│   │   └── tests.js
│   ├── p2-palindrome/
│   │   ├── dataset.json
│   │   └── tests.js
│   ├── p3-second-largest/
│   │   ├── dataset.json
│   │   └── tests.js
│   ├── p4-unique-words/
│   │   ├── dataset.json
│   │   └── tests.js
│   └── p5-array-intersection/
│       ├── dataset.json
│       └── tests.js
│
├── public/                 # Interface Web
│   ├── index.html
│   └── app.js
│
├── model/                  # Pesos binários da rede neural compilada
│   ├── model.json
│   └── normalization.json
│
├── server.js               # Express API Router
└── package.json            # Configurações de dependências NPM
```

---

# Limitações Atuais

* **Modelagem Preditiva Focada**: O modelo de rede neural atual é especializado por escopos genéricos estruturais, exigindo novos ajustes de pesos para problemas com características radicalmente diferentes.
* **Ausência de Medição Temporal Real**: O sistema avalia a complexidade de tempo de forma teórica através do aninhamento na AST, não executando análises reais de benchmark em milissegundos (*time profiling*).
* **Feedback por LLM Experimental**: A integração com o Ollama e LLMs locais de linguagem natural é opcional e experimental, dependendo de recursos de CPU/GPU do host local.
* **Tamanho Reduzido do Dataset**: Os datasets atuais contam com tamanho modesto de amostras, necessitando de expansão contínua para uma generalização estatística ideal.

---

# Conceitos Relacionados e Disciplinas Acadêmicas

Este projeto serve como ferramenta prática e exploração profunda nos seguintes campos da Ciência da Computação:
* **Static Code Analysis** (Análise Estática de Código)
* **Intelligent Tutoring Systems (ITS)** (Sistemas Tutores Inteligentes)
* **Program Analysis** (Análise de Programas)
* **AST Traversal** (Travessia de Árvores de Sintaxe Abstrata)
* **Automated Code Review** (Revisão Automatizada de Código)
* **Machine Learning for Education** (Aprendizado de Máquina para a Educação)

---

# Integração com Built-in AI do Google Chrome (Gemini Nano)

Para estender os limites pedagógicos do sistema com explicações em linguagem natural ricas e contextualizadas, o projeto suporta a integração com a **Built-in AI do Google Chrome**, rodando o modelo **Gemini Nano** localmente na máquina do estudante.

Essa integração permite que o portal gere feedbacks textuais detalhados em tempo real diretamente no navegador do usuário, com **custo zero de processamento no servidor (API)**, baixíssima latência e máxima privacidade.

### Como Habilitar o Gemini Nano no seu Navegador:

Siga as instruções oficiais descritas na [documentação do Chrome for Developers](https://developer.chrome.com/docs/ai/built-in?hl=pt-br) para habilitar as APIs experimentais locais:

1. **Ativar as Flags de IA do Chrome**:
   - Abra uma nova aba no Google Chrome e acesse: `chrome://flags`
   - Procure por **Prompt API for Gemini Nano** (`#prompt-api-for-gemini-nano`) e mude para **Enabled** (ou *Enabled multilingual*).
   - Procure por **Optimization Guide On-Device Model** (`#optimization-guide-on-device-model`) e altere para **Enabled BypassPerfRequirement** (isso força o Chrome a ignorar restrições de desempenho de hardware local para desenvolvimento).
   - Clique em **Relaunch** no canto inferior direito para reiniciar o navegador.

2. **Garantir o Download do Modelo Local (Gemini Nano)**:
   - Após reiniciar, acesse `chrome://components` na barra de endereços.
   - Localize o componente **Optimization Guide On Device Model**.
   - Clique no botão **Check for update** (Verificar atualizações) para forçar o download em segundo plano. 
   - *Nota: O download do modelo (~3GB) ocorre em segundo plano e pode levar alguns minutos a depender da velocidade da rede. Acompanhe até que o status seja atualizado para "Up-to-date".*

3. **Validar a Ativação**:
   - Abra o Console do Chrome DevTools (`F12` ou `Ctrl+Shift+J`).
   - Execute o comando:
     ```javascript
     await ai.canCreateTextSession();
     ```
   - O comando deve retornar `'readily'`, indicando que o modelo Gemini Nano está totalmente carregado e pronto na memória de execução local do seu navegador!
   - Você também pode inspecionar o andamento e o log de requisições acessando o painel de diagnóstico interno em: `chrome://on-device-internals`

---

# Como Executar o Sistema

### 1. Instalar as Dependências
```bash
npm install
```

### 2. Treinar a Rede Neural (TensorFlow.js)
Une os datasets estruturados de todos os problemas e treina as sinapses da rede neural de seu novo diretório:
```bash
node engine/ml/train.js
```

### 3. Iniciar o Servidor Web
Inicia o portal reativo da API:
```bash
node server.js
```
Acesse localmente em seu navegador: **[http://localhost:3000](http://localhost:3000)**

### 4. Executar os Testes E2E (Playwright)
O projeto conta com uma camada robusta de testes ponta a ponta (E2E) para certificar a interface e a integração com o motor de predição:
```bash
# Executa todos os testes E2E em modo headless
npm test

# Para depurar visualmente através do painel interativo do Playwright
npx playwright test --ui
```

---

# Integração Contínua (GitHub Actions CI/CD)

O pipeline do **GitHub Actions** está configurado e ativo em `.github/workflows/playwright.yml`. A cada envio (`push`) ou solicitação de alteração (`pull request`) no repositório, a esteira executa de forma automática e integrada as seguintes fases:

1. **Instalação das Dependências**: Realiza o setup do ambiente e instala as dependências do Node.js.
2. **Treinamento e Normalização**: Roda `node engine/ml/train.js` para treinar a rede neural localmente no executor da esteira.
3. **Instalação de Navegadores**: Instala os binários do Chromium e suas dependências de sistema operacional para rodar os testes.
4. **Execução E2E**: Executa o comando de testes e gera relatórios interativos.
5. **Arquivamento de Logs**: Em caso de alguma falha ou instabilidade de interface, anexa um screenshot/trace detalhado do erro aos artefatos de build do GitHub.

---

# Licença

Este projeto está licenciado sob a licença **MIT** - consulte os detalhes acadêmicos e legais associados para livre uso e reprodução.

---

# Autor

**Hoheckell**

Pesquisador e Engenheiro de Software focado no desenvolvimento de Inteligência Artificial aplicada à Educação (EdTech) e Sistemas Tutores Inteligentes baseados em análise estática de código.
