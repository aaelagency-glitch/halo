(function initMoodInsights(global) {
  'use strict';

  const numericValues = (entries, field) => entries
    .map(entry => entry?.[field])
    .filter(value => value !== null && value !== undefined && value !== '')
    .map(Number)
    .filter(Number.isFinite);

  function average(entries, field) {
    const values = numericValues(entries, field);
    return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
  }

  function averages(entries, fields = ['mood', 'energy', 'stress', 'sleep_hours']) {
    return Object.fromEntries(fields.map(field => [field, average(entries, field)]));
  }

  function evaluateMetric(field, value) {
    const current = Number(value);
    if (!Number.isFinite(current)) return { level:'neutral', color:'var(--muted)', label:'нет данных' };
    if (['stress', 'anxiety', 'irritability'].includes(field)) {
      if (current >= 9) return { level:'critical', color:'var(--metric-critical)', label:'критически высоко' };
      if (current >= 7) return { level:'low', color:'var(--metric-low)', label:'высоко' };
      if (current >= 4) return { level:'watch', color:'var(--metric-watch)', label:'умеренно' };
      return { level:'good', color:'var(--metric-good)', label:'спокойный уровень' };
    }
    if (current <= 2) return { level:'critical', color:'var(--metric-critical)', label:'критически низко' };
    if (current <= 4) return { level:'low', color:'var(--metric-low)', label:'низко' };
    if (current <= 6) return { level:'watch', color:'var(--metric-watch)', label:'стоит наблюдать' };
    return { level:'good', color:'var(--metric-good)', label:'устойчиво' };
  }

  function buildRecommendations(entries, summary = averages(entries)) {
    const items = [];
    if (summary.mood != null && summary.mood <= 4) {
      items.push('Настроение было низким. Попробуй выбрать один небольшой поддерживающий шаг: отдых, прогулку или разговор с близким человеком.');
    }
    if (summary.energy != null && summary.energy <= 4) {
      items.push('Энергии было мало. Возможно, стоит уменьшить нагрузку и проверить, хватает ли сна и пауз на восстановление.');
    }
    if (summary.stress != null && summary.stress >= 7) {
      items.push('Стресс был высоким. Может помочь короткая пауза без экрана или перенос одной необязательной задачи.');
    }

    const recent = [...entries].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 3);
    const repeatedHardDays = recent.length >= 3 && recent.every(entry => Number(entry.mood) <= 3 || Number(entry.stress) >= 9);
    if (repeatedHardDays) {
      items.push('Несколько последних дней выглядят особенно тяжёлыми. Было бы хорошо поговорить с человеком, которому ты доверяешь, или со специалистом.');
    }

    const critical = repeatedHardDays
      || (summary.mood != null && summary.mood <= 2)
      || (summary.stress != null && summary.stress >= 9);

    return {
      items,
      critical,
      title:critical ? 'Стоит обратить внимание' : 'Мягкая рекомендация',
      note:entries.length < 3
        ? 'Пока это отражение последних ответов, а не закономерность.'
        : 'Это возможные связи, а не диагноз или медицинский вывод.'
    };
  }

  function factorSummaries(entries, minimumRepeats = 2) {
    const factors = new Map();
    entries.forEach(entry => {
      const mood = Number(entry.mood);
      if (!Number.isFinite(mood)) return;
      (entry.factors || [])
        .filter(value => !String(value).startsWith('📍 Локация:'))
        .forEach(factor => {
          const values = factors.get(factor) || [];
          values.push(mood);
          factors.set(factor, values);
        });
    });
    return [...factors.entries()]
      .filter(([, values]) => values.length >= minimumRepeats)
      .map(([name, values]) => ({
        name,
        count:values.length,
        average:values.reduce((sum, value) => sum + value, 0) / values.length
      }))
      .sort((a, b) => b.average - a.average);
  }

  global.Halo.features.register('moodInsights', Object.freeze({
    average,
    averages,
    evaluateMetric,
    buildRecommendations,
    factorSummaries
  }));
  document.documentElement.dataset.haloMoodInsights = 'ready';
})(window);
