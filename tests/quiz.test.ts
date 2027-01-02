import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import nextConfig from '../next.config';
import { aberturas, perguntas } from '../src/content/quiz';

test('cada abertura tem 3 respostas e a última é "Meu problema é outro"', () => {
  const sinais = (perguntas.sinais.opcoes as { id: string }[]).map((o) => o.id);
  assert.deepEqual(Object.keys(aberturas).sort(), ['F1', 'F4', 'padrao']);
  for (const [codigo, a] of Object.entries(aberturas)) {
    assert.equal(a.respostas.length, 3, codigo);
    assert.equal(a.respostas[2].marca, 'outro', codigo);
    for (const r of a.respostas) if (r.marca) assert.ok(sinais.includes(r.marca), `${codigo}: ${r.marca}`);
  }
});

test('o anúncio certo abre a tela certa do quiz', async () => {
  const regras = await nextConfig.rewrites!();
  assert.ok(!Array.isArray(regras));
  const destino = (utm: string) =>
    regras.beforeFiles!.find((r) => r.has?.some((h) => h.key === 'utm_content' && new RegExp(`^${h.value}$`).test(utm)))?.destination;
  assert.equal(destino('img04_risquinhos'), '/quiz/abertura/F4');
  assert.equal(destino('img01_ponteira'), '/quiz/abertura/F1');
  assert.equal(destino('video_dinheiro_a_toa'), undefined);
});

test('toda foto e vídeo citado no quiz existe no site', () => {
  const texto = readFileSync('src/content/quiz.ts', 'utf8');
  const arquivos = [...texto.matchAll(/['"](\/[\w/-]+\.(?:webp|mp4|jpg|png))['"]/g)].map((m) => m[1]);
  assert.ok(arquivos.length > 10);
  for (const a of arquivos) assert.ok(existsSync(`public${a}`), a);
});
