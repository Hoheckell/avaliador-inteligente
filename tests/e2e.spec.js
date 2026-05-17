const { test, expect } = require('@playwright/test');

test.describe('Avaliador Inteligente E2E', () => {
  test('deve carregar a página inicial com título e dropdown de problemas', async ({ page }) => {
    await page.goto('/');

    // Verifica o título principal da página
    const title = page.locator('header h1');
    await expect(title).toBeVisible();
    await expect(title).toHaveText('⚡ Avaliador de Código JS');

    // Verifica se o dropdown de seleção do problema está presente
    const select = page.locator('#problem-select');
    await expect(select).toBeVisible();

    // Verifica a descrição padrão inicial para p1
    const description = page.locator('#problem-description');
    await expect(description).toBeVisible();
    await expect(description).not.toBeEmpty();
  });

  test('deve submeter e avaliar com sucesso uma solução para o problema p1', async ({ page }) => {
    await page.goto('/');

    // Seleciona o problema p1
    await page.selectOption('#problem-select', 'p1');

    // Insere um código-fonte de solução correto para p1 no editor
    const solutionCode = `
      function solve(arr) {
        if (!arr.length) return null;
        const count = {};
        let maxEl = arr[0];
        let maxCount = 1;
        for (let i = 0; i < arr.length; i++) {
          const el = arr[i];
          count[el] = (count[el] || 0) + 1;
          if (count[el] > maxCount) {
            maxCount = count[el];
            maxEl = el;
          }
        }
        return maxEl;
      }
      module.exports = solve;
    `;

    const codeTextarea = page.locator('textarea#code');
    await codeTextarea.fill(solutionCode);

    // Clica no botão Avaliar
    const evaluateBtn = page.locator('#btn-evaluate');
    await expect(evaluateBtn).toBeEnabled();
    await evaluateBtn.click();

    // Aguarda o resultado ser renderizado (substituindo o placeholder)
    const resultDiv = page.locator('#result');
    await expect(resultDiv).not.toContainText('O feedback aparecerá aqui após a avaliação...');

    // Verifica se os elementos-chave da predição e do feedback estão presentes (seja pelo LLM real ou pelo fallback)
    await expect(resultDiv).toContainText(/Nota Final|finalScore/i);
    await expect(resultDiv).toContainText(/Corretude|correctness/i);
    await expect(resultDiv).toContainText(/Qualidade|qualityScore/i);
  });
});
