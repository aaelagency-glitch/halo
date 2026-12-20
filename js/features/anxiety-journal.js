(function initAnxietyJournal(global) {
  'use strict';

  const { storage, storageKeys:keys, text:{ escapeHtml:escape }, date, features } = global.Halo;
  const $ = id => document.getElementById(id);
  const form = $('anxietyForm');
  if (!form) return;

  const FIELDS = ['situation', 'thoughts', 'actions', 'alternative'];
  const FIELD_IDS = {
    situation:'anxietySituation', thoughts:'anxietyThoughts',
    actions:'anxietyActions', alternative:'anxietyAlternative'
  };
  const CONTEXT_PATTERNS = [
    { label:'работа и учёба', pattern:/работ|руковод|коллег|проект|дедлайн|уч[её]б|экзам|курс|презентац/iu },
    { label:'отношения и общение', pattern:/отношен|партн[её]р|друг|семь|родител|разговор|сообщени|ответил|ответила|общени/iu },
    { label:'неопределённость и ожидание', pattern:/неизвест|неопредел|ожида|жду|решени|не знаю|вдруг|будущ/iu },
    { label:'нагрузка и сроки', pattern:/много дел|не успе|срок|дедлайн|нагруз|устал|слишком много/iu },
    { label:'здоровье и самочувствие', pattern:/здоров|врач|бол|симптом|самочувств|сон|спала|спал/iu },
    { label:'деньги', pattern:/деньг|финанс|оплат|цена|дорог|бюджет|зарплат/iu }
  ];
  const ACTION_PATTERNS = [
    { label:'пауза и отдых', pattern:/пауз|отдох|отдых|перерыв|легла|полеж|сон/iu },
    { label:'прогулка или движение', pattern:/прогул|прошл|вышл|ходил|спорт|трениров|йог|движени/iu },
    { label:'разговор и поддержка', pattern:/поговор|позвон|написал|написала|обсуд|поддержк|попросил|попросила/iu },
    { label:'план и уточнение', pattern:/план|записал|записала|список|уточнил|уточнила|разбил|разбила|шаг/iu },
    { label:'дыхание и заземление', pattern:/дыхан|подыш|заземл|медитац|ощущени|считал|считала/iu }
  ];

  let editingDate = '';
  let draftTimer = 0;

  const readEntries = () => storage.read(keys.anxietyJournal, [], value => Array.isArray(value));
  const readDraft = () => storage.read(keys.anxietyJournalDraft, {}, value => value && typeof value === 'object' && !Array.isArray(value));
  const validRating = value => value === '' || (Number.isInteger(Number(value)) && Number(value) >= 0 && Number(value) <= 10);

  function saveEntries(entries) {
    if (!storage.write(keys.anxietyJournal, entries)) throw new Error('Не удалось сохранить карточку. Освободи место и попробуй ещё раз.');
  }

  function normalizeEntry(raw) {
    const normalized = {
      id:String(raw.id || crypto.randomUUID()),
      date:String(raw.date || ''),
      situation:String(raw.situation || '').trim(),
      thoughts:String(raw.thoughts || '').trim(),
      actions:String(raw.actions || '').trim(),
      alternative:String(raw.alternative || '').trim(),
      before:raw.before === '' || raw.before == null ? null : Number(raw.before),
      after:raw.after === '' || raw.after == null ? null : Number(raw.after),
      createdAt:String(raw.createdAt || new Date().toISOString()),
      updatedAt:String(raw.updatedAt || new Date().toISOString())
    };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(normalized.date) || date.key(new Date(`${normalized.date}T00:00:00`)) !== normalized.date) {
      throw new Error('Проверь дату карточки.');
    }
    if (normalized.date > date.key()) throw new Error('Дневник можно заполнить за сегодняшний или прошедший день.');
    FIELDS.forEach(field => {
      if (!normalized[field]) throw new Error(`Заполни поле «${field === 'situation' ? 'Ситуация' : field === 'thoughts' ? 'Мои мысли' : field === 'actions' ? 'Мои действия' : 'Альтернативный взгляд'}».`);
      if (normalized[field].length > 3000) throw new Error('Каждое текстовое поле должно быть короче 3000 символов.');
    });
    if (!validRating(raw.before) || !validRating(raw.after)) throw new Error('Уровень тревоги должен быть от 0 до 10.');
    return normalized;
  }

  function classify(entries, definitions, source) {
    return definitions.map(item => {
      const matches = entries.filter(entry => item.pattern.test(entry[source] || ''));
      const rated = matches.filter(entry => Number.isFinite(entry.before) && Number.isFinite(entry.after));
      const improved = rated.filter(entry => entry.after < entry.before);
      return {
        label:item.label,
        count:matches.length,
        rated:rated.length,
        improved:improved.length,
        averageChange:rated.length ? rated.reduce((sum, entry) => sum + entry.before - entry.after, 0) / rated.length : null
      };
    }).filter(item => item.count > 0);
  }

  function analyzeEntries(entries) {
    const valid = entries.map(entry => {
      try { return normalizeEntry(entry); } catch { return null; }
    }).filter(Boolean);
    const rated = valid.filter(entry => Number.isFinite(entry.before) && Number.isFinite(entry.after));
    const improved = rated.filter(entry => entry.after < entry.before);
    const averageChange = rated.length
      ? rated.reduce((sum, entry) => sum + entry.before - entry.after, 0) / rated.length
      : null;
    const contexts = classify(valid, CONTEXT_PATTERNS, 'situation').sort((a, b) => b.count - a.count);
    const actions = classify(valid, ACTION_PATTERNS, 'actions')
      .filter(item => item.rated >= 2)
      .sort((a, b) => (b.averageChange || 0) - (a.averageChange || 0) || b.rated - a.rated);
    return { total:valid.length, rated:rated.length, improved:improved.length, averageChange, contexts, actions };
  }

  function setView(view) {
    document.querySelectorAll('[data-notes-view]').forEach(button => {
      const active = button.dataset.notesView === view;
      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
    });
    $('notesPanel').hidden = view !== 'notes';
    $('anxietyPanel').hidden = view !== 'anxiety';
    if (view === 'anxiety') {
      render();
      setTimeout(() => $('anxietySituation')?.focus(), 0);
    }
  }

  function setupRatings() {
    const options = Array.from({length:11}, (_, value) => `<option value="${value}">${value}${value === 0 ? ' — спокойно' : value === 10 ? ' — очень сильная' : ''}</option>`).join('');
    ['anxietyBefore','anxietyAfter'].forEach(id => $(id).insertAdjacentHTML('beforeend', options));
  }

  function clearErrors() {
    FIELDS.forEach(field => {
      $(FIELD_IDS[field]).closest('.anxiety-field').classList.remove('has-error');
      $(`${FIELD_IDS[field]}Error`).textContent = '';
    });
    $('anxietyLevelError').textContent = '';
  }

  function validateForm() {
    clearErrors();
    let firstInvalid = null;
    FIELDS.forEach(field => {
      const input = $(FIELD_IDS[field]);
      if (input.value.trim()) return;
      input.closest('.anxiety-field').classList.add('has-error');
      $(`${FIELD_IDS[field]}Error`).textContent = 'Заполни это поле.';
      firstInvalid ||= input;
    });
    if (!validRating($('anxietyBefore').value) || !validRating($('anxietyAfter').value)) {
      $('anxietyLevelError').textContent = 'Выбери уровень от 0 до 10.';
      firstInvalid ||= $('anxietyBefore');
    }
    firstInvalid?.focus();
    return !firstInvalid;
  }

  function formValue() {
    return {
      date:$('anxietyDate').value,
      situation:$('anxietySituation').value,
      thoughts:$('anxietyThoughts').value,
      actions:$('anxietyActions').value,
      alternative:$('anxietyAlternative').value,
      before:$('anxietyBefore').value,
      after:$('anxietyAfter').value
    };
  }

  function saveDraft() {
    const value = formValue();
    const hasText = FIELDS.some(field => value[field].trim());
    if (!hasText) storage.remove(keys.anxietyJournalDraft);
    else storage.write(keys.anxietyJournalDraft, {...value, savedAt:new Date().toISOString()});
  }

  function scheduleDraft() {
    clearTimeout(draftTimer);
    $('anxietySaveStatus').textContent = '';
    draftTimer = setTimeout(() => {
      saveDraft();
      $('anxietySaveStatus').textContent = 'Черновик сохранён';
    }, 500);
  }

  function resetForm({restoreDraft = false} = {}) {
    clearTimeout(draftTimer);
    editingDate = '';
    form.reset();
    $('anxietyDate').value = date.key();
    $('anxietyDate').max = date.key();
    $('anxietyFormTitle').textContent = 'Карточка дня';
    $('anxietySave').textContent = 'Сохранить карточку';
    $('anxietyCancel').hidden = true;
    $('anxietySaveStatus').textContent = '';
    clearErrors();
    if (restoreDraft) {
      const draft = readDraft();
      if (draft.date && draft.date <= date.key()) fillForm(draft, false);
    }
  }

  function fillForm(entry, editing = true) {
    $('anxietyDate').value = entry.date || date.key();
    FIELDS.forEach(field => { $(FIELD_IDS[field]).value = entry[field] || ''; });
    $('anxietyBefore').value = entry.before == null ? '' : String(entry.before);
    $('anxietyAfter').value = entry.after == null ? '' : String(entry.after);
    editingDate = editing ? entry.date : '';
    $('anxietyFormTitle').textContent = editing ? 'Редактирование карточки' : 'Карточка дня';
    $('anxietySave').textContent = editing ? 'Сохранить изменения' : 'Сохранить карточку';
    $('anxietyCancel').hidden = !editing;
    clearErrors();
  }

  function formatDate(value) {
    return new Date(`${value}T00:00:00`).toLocaleDateString('ru-RU', { day:'numeric', month:'long', year:'numeric' });
  }

  function levelLabel(entry) {
    if (entry.before == null || entry.after == null || !Number.isFinite(Number(entry.before)) || !Number.isFinite(Number(entry.after))) return '';
    const difference = Number(entry.before) - Number(entry.after);
    return difference > 0 ? `${entry.before} → ${entry.after} · −${difference}` : `${entry.before} → ${entry.after}`;
  }

  function renderInsights(entries) {
    const result = analyzeEntries(entries);
    const countWord = result.total % 10 === 1 && result.total % 100 !== 11
      ? 'запись'
      : [2,3,4].includes(result.total % 10) && ![12,13,14].includes(result.total % 100) ? 'записи' : 'записей';
    $('anxietyCount').textContent = `${result.total} ${countWord}`;
    if (result.total < 3) {
      $('anxietyInsights').innerHTML = `<div class="anxiety-empty">Добавь ещё ${3 - result.total} ${3 - result.total === 1 ? 'карточку' : 'карточки'}, чтобы увидеть первые повторяющиеся темы. Пока лучше просто записывать мысли без попытки оценивать себя.</div>`;
      return;
    }
    const context = result.contexts.find(item => item.count >= 2);
    const action = result.actions.find(item => item.averageChange > 0);
    const changeValue = result.rated
      ? `${result.improved} из ${result.rated}`
      : 'Нет оценок';
    const changeText = result.rated
      ? `В ${result.improved} карточках тревога стала ниже после нового взгляда${result.averageChange > 0 ? `; среднее изменение −${result.averageChange.toFixed(1)}` : ''}.`
      : 'Указывай уровни до и после, чтобы увидеть изменение.';
    $('anxietyInsights').innerHTML = `<div class="anxiety-insight-grid">
      <article class="anxiety-insight-card"><strong>Изменение тревоги</strong><div class="anxiety-insight-value">${escape(changeValue)}</div><p>${escape(changeText)}</p></article>
      <article class="anxiety-insight-card"><strong>Повторяющаяся тема</strong><div class="anxiety-insight-value">${context ? context.count : '—'}</div><p>${context ? `Чаще встречается тема «${escape(context.label)}». Можно обсудить эти ситуации с психологом.` : 'Явной повторяющейся темы пока нет.'}</p></article>
      <article class="anxiety-insight-card"><strong>Что могло помогать</strong><div class="anxiety-insight-value">${action ? `−${action.averageChange.toFixed(1)}` : '—'}</div><p>${action ? `После действий из группы «${escape(action.label)}» тревога снижалась в ${action.improved} из ${action.rated} оценённых случаев.` : 'Пока недостаточно повторяющихся оценённых действий.'}</p></article>
    </div><p class="anxiety-insight-note">Это подсказки по твоим записям, а не диагноз и не доказанная причина. Названия тем определяются по словам в тексте и могут ошибаться.</p>`;
  }

  function renderList(entries) {
    const query = $('anxietySearch').value.trim().toLocaleLowerCase('ru-RU');
    const filtered = entries
      .filter(entry => !query || FIELDS.some(field => String(entry[field] || '').toLocaleLowerCase('ru-RU').includes(query)))
      .sort((a, b) => b.date.localeCompare(a.date));
    $('anxietyList').innerHTML = filtered.length ? filtered.map(entry => `<details class="anxiety-entry" data-anxiety-date="${escape(entry.date)}">
      <summary><span class="anxiety-entry-date">${escape(formatDate(entry.date))}</span><span class="anxiety-entry-preview">${escape(entry.situation)}</span><span class="anxiety-entry-level">${escape(levelLabel(entry))}</span><span class="material-symbols-rounded anxiety-entry-chevron" aria-hidden="true">expand_more</span></summary>
      <div class="anxiety-entry-body">
        <div class="anxiety-entry-field"><strong>Ситуация</strong><div>${escape(entry.situation)}</div></div>
        <div class="anxiety-entry-field"><strong>Мои мысли</strong><div>${escape(entry.thoughts)}</div></div>
        <div class="anxiety-entry-field"><strong>Мои действия</strong><div>${escape(entry.actions)}</div></div>
        <div class="anxiety-entry-field alternative"><strong>Альтернативный взгляд</strong><div>${escape(entry.alternative)}</div></div>
        <div class="capture-actions"><button class="btn btn-ghost" type="button" data-anxiety-action="edit">Редактировать</button><button class="btn btn-ghost" type="button" data-anxiety-action="delete">Удалить</button></div>
      </div>
    </details>`).join('') : `<div class="anxiety-empty">${query ? 'По этому запросу записей не найдено.' : 'Карточек пока нет. Заполни первую — на это можно потратить столько времени, сколько тебе комфортно.'}</div>`;
  }

  function render() {
    const entries = readEntries();
    renderInsights(entries);
    renderList(entries);
  }

  document.querySelectorAll('[data-notes-view]').forEach(button => button.addEventListener('click', () => setView(button.dataset.notesView)));
  document.querySelector('.notes-view-tabs')?.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'ArrowRight' ? 'anxiety' : 'notes';
    setView(next);
    document.querySelector(`[data-notes-view="${next}"]`)?.focus();
  });
  form.addEventListener('input', scheduleDraft);
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!validateForm()) return;
    try {
      const existing = readEntries();
      const previous = existing.find(entry => entry.date === (editingDate || $('anxietyDate').value));
      const entry = normalizeEntry({
        ...formValue(), id:previous?.id, createdAt:previous?.createdAt,
        updatedAt:new Date().toISOString()
      });
      const withoutCurrentDate = existing.filter(item => item.date !== entry.date && item.date !== editingDate);
      saveEntries([entry, ...withoutCurrentDate]);
      storage.remove(keys.anxietyJournalDraft);
      resetForm();
      render();
      $('anxietySaveStatus').textContent = 'Карточка сохранена';
      global.toast('Карточка дневника сохранена ✓', 'success');
    } catch (error) {
      $('anxietySaveStatus').textContent = error.message;
      global.toast(error.message, 'error');
    }
  });
  $('anxietyCancel').addEventListener('click', () => resetForm({restoreDraft:true}));
  $('anxietyDate').addEventListener('change', () => {
    if (!$('anxietyDate').value) return;
    if ($('anxietyDate').value > date.key()) {
      $('anxietyDate').value = date.key();
      global.toast('Нельзя создать дневниковую запись на будущую дату', 'error');
    }
    const selectedDate = $('anxietyDate').value;
    const existing = readEntries().find(entry => entry.date === selectedDate);
    if (existing) {
      saveDraft();
      fillForm(existing);
    } else {
      editingDate = '';
      $('anxietyFormTitle').textContent = 'Карточка дня';
      $('anxietySave').textContent = 'Сохранить карточку';
      $('anxietyCancel').hidden = true;
      scheduleDraft();
    }
  });
  $('anxietySearch').addEventListener('input', () => renderList(readEntries()));
  $('anxietyList').addEventListener('click', event => {
    const button = event.target.closest('[data-anxiety-action]');
    if (!button) return;
    event.preventDefault();
    const dateValue = button.closest('[data-anxiety-date]')?.dataset.anxietyDate;
    const entry = readEntries().find(item => item.date === dateValue);
    if (!entry) return;
    if (button.dataset.anxietyAction === 'edit') {
      fillForm(entry);
      form.scrollIntoView({ behavior:'smooth', block:'start' });
      setTimeout(() => $('anxietySituation').focus(), 250);
      return;
    }
    global.askConfirm('Удалить карточку?', `Запись за ${formatDate(entry.date)} будет удалена.`, () => {
      try {
        saveEntries(readEntries().filter(item => item.date !== entry.date));
        if (editingDate === entry.date) {
          storage.remove(keys.anxietyJournalDraft);
          resetForm();
        }
        render();
      } catch (error) { global.toast(error.message, 'error'); }
    });
  });
  global.addEventListener('storage', event => {
    if (event.key === keys.anxietyJournal) render();
  });

  setupRatings();
  resetForm({restoreDraft:true});
  const restoredDraft = readDraft();
  if (!FIELDS.some(field => String(restoredDraft[field] || '').trim())) {
    const todayEntry = readEntries().find(entry => entry.date === date.key());
    if (todayEntry) fillForm(todayEntry);
  }
  render();
  features.register('anxietyJournal', Object.freeze({
    entries:() => readEntries().map(entry => ({...entry})),
    analyze:() => analyzeEntries(readEntries()),
    analyzeEntries
  }));
  document.documentElement.dataset.haloAnxietyJournal = 'ready';
})(window);
