(function initCapture(global) {
  'use strict';
  const {storage, storageKeys:keys, text:{escapeHtml:esc}, date, features} = global.Halo;
  const $ = id => document.getElementById(id);
  const cfg = () => storage.read('tgSettings', {});
  const notes = () => storage.read(keys.notes, [], Array.isArray);
  let editing = null;
  function saveNotes(value) {
    if (!storage.write(keys.notes, value)) throw new Error('Не удалось сохранить запись. Освободи место и повтори.');
    renderNotes();
  }
  function renderNotes() {
    const query = $('noteSearch').value.toLocaleLowerCase();
    const items = notes().filter(n => n.text.toLocaleLowerCase().includes(query));
    $('noteList').innerHTML = items.map(n => `<article class="capture-note${n.done ? ' is-done' : ''}" data-note-id="${esc(n.id)}"><div class="capture-note-text">${esc(n.text)}</div><div class="capture-actions"><button class="btn btn-ghost" data-action="toggle">${n.done ? 'Вернуть' : 'Сделано'}</button><button class="btn btn-ghost" data-action="edit">Редактировать</button><button class="btn btn-ghost" data-action="delete">Удалить</button></div></article>`).join('') || '<p>Здесь пока пусто. Можно записать любую мысль.</p>';
  }
  function addNote(text, id = crypto.randomUUID()) {
    const items = notes();
    if (!items.some(n => n.id === id)) saveNotes([{id, text, done:false}, ...items]);
    return 'Записала в Заметки — без даты и напоминаний ✓';
  }
  $('noteForm').addEventListener('submit', event => {
    event.preventDefault();
    const text = $('noteText').value.trim();
    if (!text) return;
    try {
      if (editing) saveNotes(notes().map(n => n.id === editing ? {...n, text} : n));
      else addNote(text);
      editing = null; $('noteText').value = ''; $('noteCancel').hidden = true;
    } catch (error) { global.toast(error.message, 'error'); }
  });
  $('noteCancel').addEventListener('click', () => { editing = null; $('noteText').value = ''; $('noteCancel').hidden = true; });
  $('noteSearch').addEventListener('input', renderNotes);
  $('noteList').addEventListener('click', event => {
    const button = event.target.closest('[data-action]');
    const id = button?.closest('[data-note-id]')?.dataset.noteId;
    const note = notes().find(n => n.id === id);
    if (!note) return;
    if (button.dataset.action === 'edit') {
      editing = id; $('noteText').value = note.text; $('noteCancel').hidden = false; $('noteText').focus(); return;
    }
    if (button.dataset.action === 'delete') {
      global.askConfirm('Удалить заметку?', 'Эта запись будет удалена.', () => {
        saveNotes(notes().filter(n => n.id !== id));
        if (editing === id) $('noteCancel').click();
      }); return;
    }
    try { saveNotes(notes().map(n => n.id === id ? {...n, done:!n.done} : n)); }
    catch(error) { global.toast(error.message, 'error'); }
  });
  global.addEventListener('storage', event => { if (event.key === keys.notes) renderNotes(); });

  // Dates and times stay in the local calendar's timezone. Never infer an end time.
  function parse(raw) {
    let text = String(raw).trim();
    if (!text || text.length > 8000) throw new Error('Напиши от 1 до 8000 символов.');
    if (/^(?:заметка|запиши|запомни)\s*[:—-]?\s*/iu.test(text)) {
      const body = text.replace(/^(?:заметка|запиши|запомни)\s*[:—-]?\s*/iu, '').trim();
      if (!body) throw new Error('Что записать в заметку?');
      return {note:body};
    }
    let lead = Number(cfg().reminderMinutes ?? 15);
    const reminder = text.match(/(?:напомни(?:ть)?|напоминание)\s+за\s+(\d+)\s*(?:минут[уы]?|мин\.?)/iu);
    if (reminder) { lead = Number(reminder[1]); text = text.replace(reminder[0], ''); }
    if (/без напоминани[яй]/iu.test(text)) { lead = 0; text = text.replace(/без напоминани[яй]/iu, ''); }
    if (![0,15,30].includes(lead)) throw new Error('Напоминание можно поставить за 15 или 30 минут. Укажи один из этих вариантов.');
    const clock = '(\\d{1,2}):(\\d{2})';
    const range = text.match(new RegExp('(?:с\\s*)?' + clock + '\\s*(?:до|[-–—])\\s*' + clock, 'iu'));
    const single = range || text.match(new RegExp('(?:(?:в|с|на)\\s*)?' + clock, 'iu'));
    let start = '', end = '';
    const time = (h,m) => {
      if (+h > 23 || +m > 59) throw new Error('Проверь время: например, 18:30.');
      return `${h.padStart(2,'0')}:${m}`;
    };
    if (single) { start = time(single[1],single[2]); text = text.replace(single[0], ''); }
    if (range) end = time(range[3],range[4]);
    const assistant = global.HaloTaskChatbot;
    const iso = text.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
    const info = iso ? {date:new Date(`${iso[0]}T00:00:00`), matched:iso[0]} : assistant.parseDate(text);
    if (iso && date.key(info.date) !== iso[0]) throw new Error('Такой даты нет. Проверь день и месяц.');
    if (!info.matched && /\d{1,2}[./-]\d{1,2}|\d+\s+(?:январ|феврал|март|апрел|мая|июн|июл|август|сентябр|октябр|ноябр|декабр)/iu.test(text)) throw new Error('Не удалось понять дату. Напиши её в формате ДД.ММ.ГГГГ.');
    if (info.matched) text = text.replace(new RegExp(info.matched.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'), 'iu'), '');
    if (!start) {
      const simple = text.match(/(?:в|с|на)\s+(\d{1,2})(?:\s*час(?:а|ов)?)?(?:\s*(утра|вечера|дня|ночи))?(?!\d)/iu);
      if (simple) {
        if (!simple[2] && +simple[1] >= 1 && +simple[1] <= 12) throw new Error('Уточни время в 24-часовом формате, например 07:00 или 19:00.');
        const parsed = assistant.parseTime(text); start = parsed.value;
        if (!start) throw new Error('Проверь время начала.');
        text = text.replace(parsed.matched, '');
      }
    }
    if (!info.matched) {
      if (start || reminder || /(?:напомни|задач[ау]|запланируй)/iu.test(text)) throw new Error('На какой день? Напиши целиком, например: «Завтра английский в 18:00».');
      return {note:String(raw).trim()};
    }
    if (/(?:кажд|ежеднев|еженедел|через\s+\d|до\s+\d)/iu.test(text)) throw new Error('Пока могу записать одно событие. Укажи конкретную дату и время, например: «Завтра английский с 18:00 до 19:00».');
    text = text.replace(/^(?:добавь|создай|запланируй|напомни|мне нужно|нужно|у меня)\s*/iu,'').replace(/^[\s,;:—-]+|[\s,;:—-]+$/g,'').trim();
    if (!text) throw new Error('Как называется событие или дело?');
    const key = date.key(info.date);
    if (key < date.key() || (start && new Date(`${key}T${start}:00`) <= new Date())) throw new Error('Это время уже прошло. Укажи будущую дату и время.');
    if (end && end <= start) throw new Error('Окончание должно быть позже начала в тот же день.');
    return {title:text, date:key, startTime:start, time:end, reminderMinutes:lead};
  }
  async function capture(raw, id = crypto.randomUUID()) {
    await global.haloKanbanReady;
    try {
      if (/^(\/start|\/help|помощь)$/iu.test(raw.trim())) return 'Напиши: «Завтра английский с 18:00 до 19:00, напомни за 15 минут». Или «Заметка: купить подарок». Без даты текст сохраню в Заметки. Время — по часовому поясу компьютера.';
      const value = parse(raw);
      if (value.note) return addNote(value.note, id);
      if (!Array.from(document.querySelectorAll('.kanban-card')).some(c => c.dataset.id === id)) {
        const duration = value.time ? (Number(value.time.slice(0,2))*60 + Number(value.time.slice(3))) - (Number(value.startTime.slice(0,2))*60 + Number(value.startTime.slice(3))) : 30;
        global.addKanbanCard(global.ensureDayColumnForDate(new Date(`${value.date}T00:00:00`)), {...value, startDate:value.date, duration, desc:String(raw), cat:'', prio:'med'}, id);
        await global.saveKanban();
        const persisted = Object.values(storage.read(keys.kanban, {})).flat().some(t => t.id === id);
        if (!persisted) throw new Error('Не удалось сохранить задачу. Проверь свободное место и повтори.');
        global.refreshGcalCards?.();
      }
      return `Добавила ✓ ${value.title}\n${value.date}${value.startTime ? ` · ${value.startTime}${value.time ? '–'+value.time : ' · конец не указан'}` : ' · без времени'}${value.startTime ? `\n${value.reminderMinutes ? 'Напомню за '+value.reminderMinutes+' минут, пока Halo открыт.' : 'Без напоминания.'}` : ''}`;
    } catch (error) { return error.message; }
  }
  const cards = () => Array.from(document.querySelectorAll('.kanban-card'));
  const active = c => c.dataset.done !== '1' && c.dataset.cancelled !== '1';
  const ledger = () => storage.read(keys.captureLedger, {});
  function mark(key, value = true) {
    if (!storage.write(keys.captureLedger, {...ledger(), [key]:value})) throw new Error('Не удалось сохранить статус отправки.');
  }
  async function send(text, options={}) {
    const settings = cfg();
    if (!settings.token || !settings.chatId) return false;
    try {
      const response = await fetch(`https://api.telegram.org/bot${settings.token}/sendMessage`, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:settings.chatId,text:text.slice(0,4000),...options}),signal:AbortSignal.timeout(12000)});
      return (await response.json()).ok === true;
    } catch { return false; }
  }
  function rollover() {
    if (cfg().rollover === false) return [];
    const today = date.key();
    const names = [];
    for (const c of cards()) {
      const d = c.dataset.startDate || c.dataset.date;
      if (!active(c) || !d || d >= today || c.dataset.startTime || c.dataset.recur) continue;
      c.dataset.startDate = today; c.dataset.date = today;
      const col = global.ensureDayColumnForDate(new Date(`${today}T00:00:00`));
      $('col-'+col).appendChild(c); global.renderCardInner(c, col); names.push(c.dataset.title);
    }
    if (names.length) { global.saveKanban(); global.updateCounts(); global.refreshGcalCards?.(); }
    return names;
  }
  const names = list => list.slice(0,12).map(c => '• '+c.dataset.title.slice(0,150)).join('\n') + (list.length > 12 ? `\nИ ещё ${list.length-12}` : '');
  async function scheduled(kind, time, now) {
    const stamp = date.key(now);
    const key = `${cfg().chatId}:${kind}:${stamp}`;
    if (ledger()[key]) return;
    const minutes = now.getHours()*60+now.getMinutes();
    const [h,m] = time.split(':').map(Number);
    if (minutes < h*60+m || minutes > h*60+m+60) return;
    let message;
    if (kind === 'morning') {
      const movedKey = `${key}:moved`;
      const moved = ledger()[movedKey] || rollover();
      mark(movedKey, moved);
      const tasks = cards().filter(c => active(c) && (c.dataset.startDate || c.dataset.date) === stamp);
      message = `☀️ Доброе утро, Лера!\nСегодня запланировано дел: ${tasks.length}. Выбери комфортный темп 💛\n${names(tasks)}${moved.length ? '\n\nПеренесла на сегодня:\n'+moved.slice(0,12).map(n=>'• '+n.slice(0,150)).join('\n') : ''}`;
    } else {
      const done = cards().filter(c => c.dataset.done === '1' && c.dataset.completedDate === stamp);
      const pending = cards().filter(c => active(c) && (c.dataset.startDate || c.dataset.date) && (c.dataset.startDate || c.dataset.date) <= stamp && !c.dataset.startTime && !c.dataset.recur);
      message = `🌙 ${kind === 'bedtime' ? 'Спокойной ночи' : 'Добрый вечер'}, Лера!\nСегодня выполнено дел: ${done.length}. ${done.length ? 'Ты молодец 💛' : 'Отдых тоже важен 💛'}\n${names(done)}${pending.length ? '\n\n'+(cfg().rollover === false ? 'Остались без времени:' : 'Завтра утром перенесу:')+'\n'+names(pending) : '\nМожно отдохнуть.'}`;
    }
    if (await send(message)) mark(key);
  }
  async function reminders() {
    for (const c of cards()) {
      if (!active(c) || !c.dataset.startTime) continue;
      const start = new Date(`${c.dataset.startDate || c.dataset.date}T${c.dataset.startTime}:00`).getTime();
      const lead = Number(c.dataset.reminderMinutes ?? cfg().reminderMinutes ?? 15);
      const remaining = (start-Date.now())/60000;
      if (!lead || !Number.isFinite(remaining) || remaining <= 0 || remaining > lead) continue;
      const key = `${c.dataset.id}:${start}:${lead}`;
      const body = `${c.dataset.title} · начало в ${c.dataset.startTime}${c.dataset.time ? ', окончание в '+c.dataset.time : ''}`;
      if (!ledger()['tg:'+cfg().chatId+':'+key] && await send(`⏰ Через ${Math.ceil(remaining)} мин: ${body}`)) mark('tg:'+cfg().chatId+':'+key);
      if ('Notification' in global && Notification.permission === 'granted' && !ledger()['browser:'+key]) {
        new Notification('Скоро событие', {body, tag:key}); mark('browser:'+key);
      }
    }
  }
  async function incoming() {
    const settings = cfg();
    if (!settings.token || !settings.chatId) return;
    const account = settings.token.split(':')[0]+':'+settings.chatId;
    const offsetKey = 'offset:'+account;
    try {
      const response = await fetch(`https://api.telegram.org/bot${settings.token}/getUpdates`, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({offset:ledger()[offsetKey] || 0,timeout:0,allowed_updates:['message']}),signal:AbortSignal.timeout(12000)});
      const data = await response.json();
      if (!data.ok) throw new Error(data.error_code === 409 ? 'Бот занят другим подключением. Оставь одно подключение к боту.' : 'Не удалось подключиться. Проверь токен и интернет.');
      for (const update of data.result) {
        const message = update.message;
        if (message && String(message.chat.id) === String(settings.chatId) && message.chat.type === 'private') {
          const key = `reply:${account}:${update.update_id}`;
          let reply = ledger()[key];
          if (!reply) {
            const itemKey = `item:${account}:${update.update_id}`;
            const itemId = ledger()[itemKey] || crypto.randomUUID();
            mark(itemKey, itemId);
            reply = message.text ? await capture(message.text, itemId) : 'Пока принимаю текстовые сообщения. Напиши событие или заметку текстом.';
            mark(key, reply);
          }
          if (!await send(reply)) throw new Error('Ответ пока не отправлен. Повторю при восстановлении связи.');
        }
        mark(offsetKey, update.update_id+1);
      }
      $('tgIncomingStatus').textContent = 'Приём сообщений работает · '+new Date().toLocaleTimeString()+' · '+Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch (error) { $('tgIncomingStatus').textContent = error.message.includes('Бот занят') ? error.message : 'Связь с Telegram недоступна. Проверь подключение и настройки бота; повторю автоматически.'; }
  }
  let boardChanged = false;
  global.addEventListener('storage', event => { if (event.key === keys.kanban) boardChanged = true; });
  let busy = false;
  async function tick() {
    if (busy) return;
    busy = true;
    const run = async () => {
      await global.haloKanbanReady;
      if (boardChanged) { await global.loadKanban(); boardChanged = false; }
      await incoming();
      const settings = cfg();
      const now = new Date();
      if (settings.token && settings.chatId) {
        await scheduled('morning', settings.morningTime || '07:00', now);
        await scheduled('evening', settings.eveningTime || '21:00', now);
        await scheduled('bedtime', settings.bedtimeTime || '22:30', now);
        const hhmm = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
        if (hhmm === (settings.moodTime || '20:00')) await global.tgSendMoodReminder?.(false);
      }
      await reminders();
    };
    try {
      if (navigator.locks) await navigator.locks.request('halo-telegram-worker', {ifAvailable:true}, lock => lock ? run() : undefined);
      else if (document.visibilityState === 'visible') await run();
    } catch { /* Retry next tick; success markers are only written after delivery. */ }
    finally { busy = false; }
  }
  features.register('capture', {capture, parse, rollover, tick});
  renderNotes();
  setInterval(tick, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  // Allow legacy local/cloud hydration to finish before reading the task board.
  setTimeout(tick, 5000);
})(window);
