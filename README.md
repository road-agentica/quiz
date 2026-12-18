# Quiz Road Agêntica

Aplicação estática com as versões oficiais dos quizzes da trilha Road Agêntica.

## URLs públicas

- Hub de versões: https://road-agentica.github.io/quiz/
- V1: https://road-agentica.github.io/quiz/v1/
- V2: https://road-agentica.github.io/quiz/v2/
- V3: https://road-agentica.github.io/quiz/v3/

## Estrutura

- `/` — seletor das versões oficiais.
- `/v1/` — Quiz V1: como preparar sua rotina para IA.
- `/v2/` — Quiz V2: do pedido bom à operação segura.
- `/v3/` — Quiz V3: Guia estudado, uso comprovado.

A V3 verifica domínio combinado do site Road Agêntica e do Guia de uso do Roadzinho. A escala objetiva continua em 18–72 pontos, mas não deve ser comparada diretamente às notas de maturidade do V1/V2: o construto da V3 é compreensão das fontes. O perfil máximo exige nota total e piso separado em cada fonte.

## Local

```bash
npm run start
```

Abrir:

- Hub: `http://localhost:4173/`
- V1: `http://localhost:4173/v1/`
- V2: `http://localhost:4173/v2/`
- V3: `http://localhost:4173/v3/`

## Testes

```bash
npm test
```

## Publicação

O GitHub Pages usa a branch `main` e a raiz `/`. Preserve as três rotas versionadas e os redirecionamentos legados ao publicar mudanças.

## Coleta de respostas

Os quizzes enviam payload JSON ao coletor Road Agêntica. A mudança de rota não altera os identificadores de versão nem o contrato de coleta.
