# Road Agêntica Quiz

Aplicação estática da trilha Road Agêntica.

## Versões

- `/` — Quiz V2: do pedido bom à operação segura.
- `/v1/` — Quiz V1: como preparar sua rotina para IA.
- `/v3/` — Quiz V3: Guia estudado, uso comprovado.

A V3 verifica domínio combinado do site Road Agêntica e do Guia de uso do Roadzinho. A escala objetiva continua em 18–72 pontos, mas não deve ser comparada diretamente às notas de maturidade do V1/V2: o construto da V3 é compreensão das fontes. O perfil máximo exige nota total e piso separado em cada fonte.

## Local

```bash
npm run start
```

Abrir:

- V2: `http://localhost:4173/`
- V1: `http://localhost:4173/v1/`
- V3: `http://localhost:4173/v3/`

## Testes

```bash
npm test
```

## Publicação

O GitHub Pages usa a branch `main` e a raiz `/`. Preserve as rotas V1 e V2 ao publicar uma nova versão.

## Coleta de respostas

Os quizzes enviam um payload JSON ao coletor Road Agêntica. A V3 acrescenta:

- pontuação separada entre site e Guia;
- qualificação de domínio;
- trava da primeira escolha;
- referências de fonte por questão;
- duas respostas abertas para revisão qualitativa.
