(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RoadQuizScoring = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const RULES = Object.freeze({
    masteryTotalMin: 60,
    masteryPerSourceMin: 27
  });

  const PROFILES = Object.freeze([
    {
      name: 'Leitura superficial',
      description: 'Você reconhece partes do conteúdo, mas ainda confunde conceitos ou ações importantes. Releia o site e o Guia de uso antes de operar situações mais sensíveis.'
    },
    {
      name: 'Compreensão parcial',
      description: 'Você entendeu a base, mas ainda há lacunas entre reconhecer a regra e aplicá-la em situações reais.'
    },
    {
      name: 'Compreensão consistente',
      description: 'Você aplica bem a maior parte do método. Revise a fonte em que sua pontuação ficou menor para transformar boa leitura em domínio equilibrado.'
    },
    {
      name: 'Domínio comprovado',
      description: 'Você demonstrou leitura e aplicação equilibradas do site e do Guia de uso. Consegue distinguir contexto, método, automação, diagnóstico e autonomia com segurança.'
    }
  ]);

  function computeScores(answers) {
    return answers.reduce((scores, answer) => {
      if (answer.type !== 'choice' || typeof answer.score !== 'number') return scores;
      scores.total += answer.score;
      if (answer.primarySource === 'site') scores.site += answer.score;
      if (answer.primarySource === 'guide') scores.guide += answer.score;
      return scores;
    }, { total: 0, site: 0, guide: 0 });
  }

  function classifyResult(scores) {
    if (
      scores.total >= RULES.masteryTotalMin &&
      scores.site >= RULES.masteryPerSourceMin &&
      scores.guide >= RULES.masteryPerSourceMin
    ) return PROFILES[3];
    if (scores.total >= 50) return PROFILES[2];
    if (scores.total >= 36) return PROFILES[1];
    return PROFILES[0];
  }

  return { RULES, PROFILES, computeScores, classifyResult };
});
