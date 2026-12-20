(function initFinancePdfImport(global) {
  'use strict';

  const MAX_FILES = 14;
  const MAX_FILE_BYTES = 25 * 1024 * 1024;
  const DATE_RE = /\b(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b|\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})\b/;
  const SHORT_DATE_RE = /^(\d{1,2})\/(\d{1,2})$/;
  const VALUE_DATE_CODE_RE = /^\d{6}$/;
  const HEADER_RE = /\b(date|description|details|transaction|debit|credit|balance|withdrawal|deposit|amount|value date|дата|описание|дебет|кредит|баланс|сумма)\b/i;
  const IGNORE_ROW_RE = /^(page\s+\d+|statement|account\s+(number|name)|opening balance|closing balance|carried forward|brought forward)/i;
  const BALANCE_BF_RE = /balance\s*b\/f/i;

  const CATEGORY_RULES = [
    ['transfers', /\b(revolut|wise|transfer|money transfer|bank transfer|remittance|cash withdrawal|atm|vivid money|hb\d{8,})\b/i],
    ['groceries', /\b(tesco|lidl|aldi|alphamega|metro supermarket|sainsbury|waitrose|carrefour|supermarket|grocery|groceries|sultan food|food market|bakery)\b/i],
    ['cafe', /\b(cafe|coffee|restaurant|taverna|bar\b|pub\b|pret a manger|greggs|starbucks|costa|mcdonald|burger king|kfc|wolt|foody|deliveroo|zebrano|joe.?juice|arabica|ocean basket)\b/i],
    ['transport', /\b(tfl|trainline|uber|bolt|ridenow|taxi|bus\b|rail|petrol|gas station|ramoil|shell|esso|parking)\b/i],
    ['subscriptions', /\b(apple\.com|google one|figma|openai|chatgpt|netflix|spotify|adobe|icloud|youtube|subscription|canva|dropbox)\b/i],
    ['utilities', /\b(eac|electricity|water board|waterboard|utility|utilities|energy bill|gas bill)\b/i],
    ['housing', /\b(rent|landlord|property management|maintenance fee|housing)\b/i],
    ['phone', /\b(primetel|vodafone|cyta|epic|mobile|telephone|internet provider|broadband)\b/i],
    ['education', /\b(course|school|university|tuition|english|lesson|training|borshchina|education)\b/i],
    ['beauty', /\b(nail|salon|beauty|cosmetic|sephora|hairdresser|spa\b)\b/i],
    ['clothes', /\b(zara|h&m|bershka|pull&bear|stradivarius|uniqlo|asos|clothing|clothes|fashion)\b/i],
    ['travel', /\bwizz|\b(booking\.com|airbnb|hotel|airline|ryanair|easyjet|british airways|flight|airport)\b/i],
    ['household', /\b(ikea|jumbo|home centre|superhome|household|hardware|homeware|amzn|amazon|temu)\b/i],
    ['hobbies', /\b(gym|fitness|pilates|yoga|cinema|theatre|museum|sport)\b/i],
    ['parents', /\b(parents?|мама|папа|родител)\b/i]
  ];

  function pad(value) {
    return String(value).padStart(2, '0');
  }

  function parseDateToken(value) {
    const text = String(value || '').trim();
    const match = text.match(DATE_RE);
    if (!match) return '';
    let year;
    let month;
    let day;
    if (match[1]) {
      year = Number(match[1]);
      month = Number(match[2]);
      day = Number(match[3]);
    } else {
      day = Number(match[4]);
      month = Number(match[5]);
      year = Number(match[6]);
      if (year < 100) year += year < 70 ? 2000 : 1900;
    }
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return '';
    return `${year}-${pad(month)}-${pad(day)}`;
  }

  function parseAmountToken(value) {
    const original = String(value || '').replace(/\u00a0/g, ' ').trim();
    if (!original || DATE_RE.test(original)) return null;
    const hasCurrency = /(?:€|£|\$|\bEUR\b|\bGBP\b|\bUSD\b)/i.test(original);
    const hasMarker = /(?:^|\s)(?:CR|DR)(?:\s|$)/i.test(original);
    const hasDecimal = /[.,]\d{2}(?:\D|$)/.test(original);
    const hasSign = /(^|\s)[+-]/.test(original) || /^\(.*\)$/.test(original);
    if (!hasCurrency && !hasMarker && !hasDecimal && !hasSign) return null;
    if (/[A-QS-Z]/i.test(original.replace(/EUR|GBP|USD|CR|DR/gi, ''))) return null;

    const negative = /(^|\s)-/.test(original) || /^\(.*\)$/.test(original) || /(?:^|\s)DR(?:\s|$)/i.test(original);
    const positiveMarker = /(^|\s)\+/.test(original) || /(?:^|\s)CR(?:\s|$)/i.test(original);
    let numeric = original
      .replace(/EUR|GBP|USD|CR|DR/gi, '')
      .replace(/[€£$()+'\s]/g, '')
      .replace(/^-/, '');
    if (!/^\d[\d.,]*$/.test(numeric)) return null;

    const comma = numeric.lastIndexOf(',');
    const dot = numeric.lastIndexOf('.');
    const decimalIndex = Math.max(comma, dot);
    if (decimalIndex >= 0 && numeric.length - decimalIndex - 1 === 2) {
      const whole = numeric.slice(0, decimalIndex).replace(/[.,]/g, '');
      numeric = `${whole}.${numeric.slice(decimalIndex + 1)}`;
    } else {
      numeric = numeric.replace(/[.,]/g, '');
    }
    const amount = Number(numeric);
    if (!Number.isFinite(amount) || amount <= 0 || amount > 100000000) return null;
    return { amount, negative, positiveMarker };
  }

  function classifyTransaction(title) {
    const text = String(title || '');
    for (const [category, pattern] of CATEGORY_RULES) {
      if (pattern.test(text)) return category;
    }
    return 'other';
  }

  function likelyIncome(title) {
    return /\b(salary|payroll|income|incoming|received|refund|reimbursement|deposit|interest paid|credit transfer|brightminds)\b/i.test(title);
  }

  function rowsFromTextItems(items, pageNumber) {
    const groups = new Map();
    items.forEach(item => {
      const text = String(item.str || '').trim();
      if (!text) return;
      const x = Number(item.transform?.[4]) || 0;
      const y = Number(item.transform?.[5]) || 0;
      const key = Math.round(y / 2) * 2;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push({ text, x });
    });
    return [...groups.entries()]
      .sort((left, right) => right[0] - left[0])
      .map(([y, rowItems]) => {
        rowItems.sort((left, right) => left.x - right.x);
        return { pageNumber, y, items:rowItems, text:rowItems.map(item => item.text).join(' ') };
      });
  }

  function detectColumns(rows) {
    const columns = { debit:null, credit:null, balance:null, amount:null };
    rows.slice(0, 80).forEach(row => {
      row.items.forEach(item => {
        const label = item.text.toLocaleLowerCase('en-US');
        if (/debit|withdrawal|дебет/.test(label)) columns.debit = item.x;
        if (/credit|deposit|кредит/.test(label)) columns.credit = item.x;
        if (/balance|баланс/.test(label)) columns.balance = item.x;
        if (/^amount$|сумма/.test(label)) columns.amount = item.x;
      });
    });
    return columns;
  }

  function nearestCandidate(candidates, x, tolerance = 90) {
    if (x == null) return null;
    const sorted = candidates
      .map(candidate => ({ ...candidate, distance:Math.abs(candidate.x - x) }))
      .filter(candidate => candidate.distance <= tolerance)
      .sort((left, right) => left.distance - right.distance);
    return sorted[0] || null;
  }

  function descriptionForBlock(block, amountCandidates) {
    const ignored = new Set(amountCandidates.map(item => item.item));
    const pieces = [];
    block.forEach(row => {
      row.items.forEach(item => {
        if (ignored.has(item)) return;
        if (parseDateToken(item.text)) return;
        if (HEADER_RE.test(item.text)) return;
        if (IGNORE_ROW_RE.test(item.text)) return;
        const trimmed = item.text.trim();
        if (trimmed && !/^\d{8,}$/.test(trimmed)) pieces.push(trimmed);
      });
    });
    return pieces.join(' ').replace(/\s+/g, ' ').trim().slice(0, 280) || 'Операция из банковской выписки';
  }

  function parseGenericStatementRows(rows, sourceFile) {
    const transactions = [];
    const columnsByPage = new Map();
    [...new Set(rows.map(row => row.pageNumber))].forEach(pageNumber => {
      columnsByPage.set(pageNumber, detectColumns(rows.filter(row => row.pageNumber === pageNumber)));
    });
    const starts = [];
    rows.forEach((row, index) => {
      if (parseDateToken(row.text)) starts.push(index);
    });

    starts.forEach((start, position) => {
      const end = starts[position + 1] ?? rows.length;
      const block = rows.slice(start, end).filter(row => row.pageNumber === rows[start].pageNumber);
      const date = parseDateToken(rows[start].text);
      if (!date) return;
      const amountCandidates = [];
      block.forEach(row => row.items.forEach(item => {
        if (parseDateToken(item.text)) return;
        const parsed = parseAmountToken(item.text);
        if (parsed) amountCandidates.push({ ...parsed, x:item.x, item, raw:item.text });
      }));
      if (!amountCandidates.length) return;

      const columns = columnsByPage.get(rows[start].pageNumber) || {};
      const debit = nearestCandidate(amountCandidates, columns.debit);
      const credit = nearestCandidate(amountCandidates, columns.credit);
      const amountColumn = nearestCandidate(amountCandidates, columns.amount);
      let chosen = debit || credit || amountColumn;
      let type = credit && (!debit || credit.distance < debit.distance) ? 'inc' : 'exp';

      if (!chosen) {
        const withoutBalance = columns.balance == null
          ? amountCandidates
          : amountCandidates.filter(candidate => Math.abs(candidate.x - columns.balance) > 70);
        const candidates = withoutBalance.length ? withoutBalance : amountCandidates;
        chosen = candidates.length > 1 ? candidates[candidates.length - 2] : candidates[0];
        if (chosen.positiveMarker) type = 'inc';
        if (chosen.negative) type = 'exp';
      }
      if (!chosen) return;

      const title = descriptionForBlock(block, amountCandidates);
      if (likelyIncome(title) && !chosen.negative) type = 'inc';
      transactions.push({
        date,
        title,
        amount:chosen.amount,
        type,
        cat:type === 'inc' ? 'other' : classifyTransaction(title),
        sourceFile,
        pageNumber:rows[start].pageNumber
      });
    });
    return transactions;
  }

  // Bilingual (EL/EN) statement layout used by Hellenic Bank: transaction rows carry a
  // day/month-only date (no year) and the real description/debit/credit/balance columns
  // repeat per page alongside an unrelated "penalty for excess" mini-table that reuses the
  // same column labels further down the page, so columns must be read from the real table
  // header row only, never from the first match found anywhere on the page.
  function hellenicPageTransactions(rows, pageNumber, sourceFile) {
    const headerRow = rows.find(row =>
      row.items.some(item => /^description$/i.test(item.text.trim())) &&
      row.items.some(item => /^debit$/i.test(item.text.trim())));
    if (!headerRow) return null;
    const headerY = headerRow.y;
    const columns = { debit:null, credit:null, balance:null };
    headerRow.items.forEach(item => {
      const text = item.text.trim();
      if (/^debit$/i.test(text)) columns.debit = item.x;
      if (/^credit$/i.test(text)) columns.credit = item.x;
      if (/^balance$/i.test(text)) columns.balance = item.x;
    });

    let statementDate = null;
    for (const row of rows) {
      if (row.y <= headerY) break;
      for (const item of row.items) {
        const match = item.text.match(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/);
        if (match) { statementDate = { day:Number(match[1]), month:Number(match[2]), year:Number(match[3]) }; break; }
      }
      if (statementDate) break;
    }
    if (!statementDate) return null;

    const txRows = rows.filter(row => row.y < headerY);
    const anchors = [];
    txRows.forEach((row, index) => {
      for (const item of row.items) {
        const parsed = parseAmountToken(item.text);
        if (!parsed) continue;
        const toDebit = columns.debit == null ? Infinity : Math.abs(item.x - columns.debit);
        const toCredit = columns.credit == null ? Infinity : Math.abs(item.x - columns.credit);
        const toBalance = columns.balance == null ? Infinity : Math.abs(item.x - columns.balance);
        const nearest = Math.min(toDebit, toCredit, toBalance);
        if (nearest > 50 || nearest === toBalance) continue;
        anchors.push({ index, amount:parsed.amount, type: nearest === toDebit ? 'exp' : 'inc', rows:[] });
        return;
      }
    });
    if (!anchors.length) return [];

    txRows.forEach((row, index) => {
      let bestAnchor = anchors[0];
      let bestDistance = Infinity;
      anchors.forEach(anchor => {
        const distance = Math.abs(index - anchor.index);
        if (distance < bestDistance) { bestDistance = distance; bestAnchor = anchor; }
      });
      bestAnchor.rows.push(row);
    });

    const transactions = [];
    anchors.forEach(anchor => {
      const joined = anchor.rows.map(row => row.text).join(' ');
      if (BALANCE_BF_RE.test(joined)) return;
      let dateItem = null;
      for (const row of anchor.rows) {
        const match = row.items.find(item => item.x < 60 && SHORT_DATE_RE.test(item.text));
        if (match) { dateItem = match; break; }
      }
      if (!dateItem) return;
      const [, dayStr, monthStr] = dateItem.text.match(SHORT_DATE_RE);
      const month = Number(monthStr);
      let year = statementDate.year;
      if (month > statementDate.month) year -= 1;
      const date = `${year}-${pad(month)}-${pad(Number(dayStr))}`;

      const descParts = [];
      anchor.rows.forEach(row => row.items.forEach(item => {
        if (item === dateItem) return;
        if (SHORT_DATE_RE.test(item.text)) return;
        if (VALUE_DATE_CODE_RE.test(item.text)) return;
        if (parseAmountToken(item.text)) return;
        if (/^(date|description|debit|credit|balance|value date)$/i.test(item.text.trim())) return;
        descParts.push(item.text.trim());
      }));
      const title = descParts.join(' ').replace(/\s+/g, ' ').trim() || 'Операция из банковской выписки';

      transactions.push({
        date,
        title,
        amount:anchor.amount,
        type:anchor.type,
        cat:anchor.type === 'inc' ? 'other' : classifyTransaction(title),
        sourceFile,
        pageNumber
      });
    });
    return transactions;
  }

  function parseStatementRows(rows, sourceFile) {
    const pages = [...new Set(rows.map(row => row.pageNumber))];
    const hellenicPages = new Set();
    const transactions = [];
    pages.forEach(pageNumber => {
      const pageRows = rows.filter(row => row.pageNumber === pageNumber);
      const hellenic = hellenicPageTransactions(pageRows, pageNumber, sourceFile);
      if (hellenic) {
        hellenicPages.add(pageNumber);
        transactions.push(...hellenic);
      }
    });
    const genericRows = rows.filter(row => !hellenicPages.has(row.pageNumber));
    if (genericRows.length) transactions.push(...parseGenericStatementRows(genericRows, sourceFile));
    return transactions;
  }

  function formatMoney(value) {
    return `€${Number(value || 0).toLocaleString('en-GB', { minimumFractionDigits:2, maximumFractionDigits:2 })}`;
  }

  global.HaloFinanceImportParser = Object.freeze({
    parseDateToken,
    parseAmountToken,
    classifyTransaction,
    rowsFromTextItems,
    parseStatementRows
  });

  function initialize() {
    const finance = global.Halo?.features?.get('finances');
    const fileInput = document.getElementById('finPdfFiles');
    if (!finance || !fileInput) return;

    const dropzone = document.getElementById('finPdfDropzone');
    const status = document.getElementById('finImportStatus');
    const filesBox = document.getElementById('finImportFiles');
    const preview = document.getElementById('finImportPreview');
    const previewRows = document.getElementById('finImportRows');
    const previewMeta = document.getElementById('finImportPreviewMeta');
    const confirmButton = document.getElementById('finImportConfirmBtn');
    const cancelButton = document.getElementById('finImportCancelBtn');
    const fromSelect = document.getElementById('finPeriodFrom');
    const toSelect = document.getElementById('finPeriodTo');
    let pending = [];

    if (global.pdfjsLib?.GlobalWorkerOptions) {
      global.pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdfjs/pdf.worker.min.js';
    }

    function showStatus(message, type = 'info') {
      status.className = `finance-import-status is-${type}`;
      status.textContent = message;
    }

    function clearStatus() {
      status.className = 'finance-import-status';
      status.textContent = '';
    }

    function categoryOptions(selected) {
      return finance.categories.map(([value, label]) => `<option value="${value}"${value === selected ? ' selected' : ''}>${label}</option>`).join('');
    }

    function renderPreview() {
      previewRows.innerHTML = '';
      pending.forEach((transaction, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
          <td><input type="checkbox" data-import-check="${index}" checked aria-label="Добавить операцию ${index + 1}"></td>
          <td>${transaction.date}</td>
          <td class="finance-preview-description">${global.Halo.text.escapeHtml(transaction.title)}<br><small>${global.Halo.text.escapeHtml(transaction.sourceFile)}</small></td>
          <td>${transaction.type === 'inc' ? '<span>Доход</span>' : `<select data-import-category="${index}" aria-label="Категория операции ${index + 1}">${categoryOptions(transaction.cat)}</select>`}</td>
          <td class="finance-preview-amount${transaction.type === 'inc' ? ' is-income' : ''}">${transaction.type === 'inc' ? '+' : '−'}${formatMoney(transaction.amount)}</td>`;
        previewRows.appendChild(row);
      });
      const months = [...new Set(pending.map(item => item.date.slice(0, 7)))].sort();
      previewMeta.textContent = `${pending.length} операций · ${months.length} мес. · ${months[0] || ''}${months.length > 1 ? ` — ${months.at(-1)}` : ''}`;
      preview.hidden = pending.length === 0;
      previewRows.querySelectorAll('[data-import-category]').forEach(select => {
        select.addEventListener('change', () => { pending[Number(select.dataset.importCategory)].cat = select.value; });
      });
    }

    async function readPdf(file) {
      if (!global.pdfjsLib) throw new Error('PDF-парсер не загрузился. Открой Halo через локальный сервер и попробуй снова.');
      const buffer = new Uint8Array(await file.arrayBuffer());
      const loadingTask = global.pdfjsLib.getDocument({ data:buffer });
      const pdf = await loadingTask.promise;
      const rows = [];
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();
        rows.push(...rowsFromTextItems(content.items, pageNumber));
      }
      return parseStatementRows(rows, file.name);
    }

    async function processFiles(fileList) {
      const files = [...fileList];
      clearStatus();
      pending = [];
      preview.hidden = true;
      filesBox.innerHTML = '';
      if (!files.length) return;
      if (files.length > MAX_FILES) {
        showStatus(`За один раз можно выбрать до ${MAX_FILES} PDF.`, 'error');
        return;
      }
      const invalid = files.find(file => file.type !== 'application/pdf' && !file.name.toLocaleLowerCase('en-US').endsWith('.pdf'));
      if (invalid) {
        showStatus(`Файл «${invalid.name}» не является PDF.`, 'error');
        return;
      }
      const tooLarge = files.find(file => file.size > MAX_FILE_BYTES);
      if (tooLarge) {
        showStatus(`Файл «${tooLarge.name}» больше 25 МБ.`, 'error');
        return;
      }

      files.forEach(file => {
        const row = document.createElement('div');
        row.className = 'finance-import-file';
        row.innerHTML = `<span class="material-symbols-rounded" aria-hidden="true">picture_as_pdf</span><span>${global.Halo.text.escapeHtml(file.name)}</span><small>${(file.size / 1024 / 1024).toFixed(1)} МБ</small>`;
        filesBox.appendChild(row);
      });

      const errors = [];
      for (let index = 0; index < files.length; index += 1) {
        const file = files[index];
        showStatus(`Читаю ${index + 1} из ${files.length}: ${file.name}`, 'info');
        try {
          const transactions = await readPdf(file);
          if (!transactions.length) errors.push(`${file.name}: операции не распознаны`);
          pending.push(...transactions);
        } catch (error) {
          const protectedPdf = /password/i.test(String(error?.name || error?.message || ''));
          errors.push(`${file.name}: ${protectedPdf ? 'PDF защищён паролем' : 'не удалось прочитать'}`);
        }
      }
      pending.sort((left, right) => left.date.localeCompare(right.date));
      renderPreview();
      if (pending.length) {
        showStatus(`Распознано ${pending.length} операций. Проверь категории перед добавлением.${errors.length ? ` Не удалось обработать: ${errors.join('; ')}.` : ''}`, errors.length ? 'info' : 'success');
      } else {
        showStatus(`Операции не найдены. ${errors.join('; ')}. Попробуй текстовую банковскую выписку, а не скан.`, 'error');
      }
    }

    function resetImport() {
      pending = [];
      fileInput.value = '';
      filesBox.innerHTML = '';
      previewRows.innerHTML = '';
      preview.hidden = true;
      clearStatus();
    }

    function renderPeriodSelectors() {
      const transactions = finance.getTransactions();
      const months = [...new Set(transactions.map(item => item.month).filter(Boolean))].sort();
      if (!months.length) return;
      const previousFrom = fromSelect.value;
      const previousTo = toSelect.value;
      const options = months.map(month => `<option value="${month}">${month}</option>`).join('');
      fromSelect.innerHTML = options;
      toSelect.innerHTML = options;
      fromSelect.value = months.includes(previousFrom) ? previousFrom : months[Math.max(0, months.length - 7)];
      toSelect.value = months.includes(previousTo) ? previousTo : months.at(-1);
      renderPeriod();
    }

    function renderPeriod() {
      let from = fromSelect.value;
      let to = toSelect.value;
      if (!from || !to) return;
      if (from > to) {
        [from, to] = [to, from];
        fromSelect.value = from;
        toSelect.value = to;
      }
      const includeTransfers = document.getElementById('finInclTr')?.checked;
      const expenses = finance.getTransactions().filter(item => item.type === 'exp' && item.month >= from && item.month <= to && (includeTransfers || item.cat !== 'transfers'));
      const totals = {};
      expenses.forEach(item => { totals[item.cat] = (totals[item.cat] || 0) + Number(item.amount || 0); });
      const total = Object.values(totals).reduce((sum, value) => sum + value, 0);
      const monthCount = finance.getMonths().filter(month => month >= from && month <= to).length;
      document.getElementById('finPeriodTotal').textContent = formatMoney(total);
      document.getElementById('finPeriodAverage').textContent = formatMoney(monthCount ? total / monthCount : 0);
      document.getElementById('finPeriodMonths').textContent = String(monthCount);
      const chart = document.getElementById('finPeriodChart');
      const empty = document.getElementById('finPeriodEmpty');
      chart.innerHTML = '';
      empty.hidden = total > 0;
      if (!total) return;
      const categoryNames = Object.fromEntries(finance.categories);
      const sorted = Object.entries(totals).sort((left, right) => right[1] - left[1]);
      const maximum = sorted[0]?.[1] || 1;
      sorted.forEach(([category, value]) => {
        const row = document.createElement('div');
        row.className = 'finance-period-row';
        row.innerHTML = `<span>${categoryNames[category] || category}</span><div class="finance-period-track"><div class="finance-period-fill" style="width:${Math.max(2, Math.round(value / maximum * 100))}%"></div></div><strong class="finance-period-value">${formatMoney(value)}</strong><span class="finance-period-share">${Math.round(value / total * 100)}%</span>`;
        chart.appendChild(row);
      });
    }

    fileInput.addEventListener('change', () => processFiles(fileInput.files));
    ['dragenter', 'dragover'].forEach(eventName => dropzone.addEventListener(eventName, event => {
      event.preventDefault();
      dropzone.classList.add('is-dragover');
    }));
    ['dragleave', 'drop'].forEach(eventName => dropzone.addEventListener(eventName, event => {
      event.preventDefault();
      dropzone.classList.remove('is-dragover');
    }));
    dropzone.addEventListener('drop', event => processFiles(event.dataTransfer.files));
    cancelButton.addEventListener('click', resetImport);
    confirmButton.addEventListener('click', () => {
      const selected = pending.filter((item, index) => previewRows.querySelector(`[data-import-check="${index}"]`)?.checked);
      if (!selected.length) {
        showStatus('Выбери хотя бы одну операцию для импорта.', 'error');
        return;
      }
      const result = finance.addImportedTransactions(selected);
      showStatus(`Добавлено: ${result.added}. Пропущено повторов: ${result.skipped}.`, 'success');
      pending = [];
      preview.hidden = true;
      fileInput.value = '';
      renderPeriodSelectors();
    });
    fromSelect.addEventListener('change', renderPeriod);
    toSelect.addEventListener('change', renderPeriod);
    document.getElementById('finInclTr')?.addEventListener('change', renderPeriod);
    global.addEventListener('halo:finance-updated', renderPeriodSelectors);
    renderPeriodSelectors();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, { once:true });
  else initialize();
})(window);
