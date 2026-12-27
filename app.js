(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var MSG = {
    empty: 'Type or paste an IBAN.', chars: 'Only letters and digits are allowed.',
    start: 'An IBAN starts with a 2-letter country code and 2 check digits.',
    country: 'This country code does not use IBANs in the SWIFT registry.',
    length: 'Wrong length.', bban: 'The account part has the wrong format for this country.',
    checksum: 'Check digits do not match. There is a typing mistake somewhere.'
  };
  function el(tag, text, cls) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }

  function showOne() {
    var v = $('iban').value, box = $('result');
    box.innerHTML = '';
    if (!v.trim()) return;
    var r = IBAN.validate(v);
    box.appendChild(el('p', r.valid ? '✓ Valid IBAN' : '✗ ' + MSG[r.errors[0]], r.valid ? 'ok' : 'bad'));
    var dl = el('dl');
    function row(k, val) { if (val == null || val === '') return; dl.appendChild(el('dt', k)); dl.appendChild(el('dd', val, 'mono')); }
    row('Formatted', r.formatted);
    row('Country', r.countryName ? r.countryName + ' (' + r.country + ')' : '');
    if (r.expectedLength) row('Length', r.iban.length + ' of ' + r.expectedLength);
    row('Bank code', r.bankCode);
    row('Account part', r.account);
    if (r.suggestedCheck) row('Check digits would be', r.suggestedCheck + ' (only if the rest is correct)');
    box.appendChild(dl);
    if (r.errors[0] === 'checksum') {
      var fx = IBAN.typoFixes(r.iban);
      if (fx.length) {
        box.appendChild(el('p', 'Possible typing mistakes. Pick one only if it matches the paper or message you copied from:', 'muted'));
        var ul = el('ul', null, 'fixes');
        fx.forEach(function (f) { var li = el('li'), b = el('button', f.formatted, 'mono'); b.type = 'button'; b.onclick = function () { $('iban').value = f.formatted; showOne(); }; li.appendChild(b); li.appendChild(el('span', ' ' + f.change, 'muted')); ul.appendChild(li); });
        box.appendChild(ul);
      }
    }
    if (r.valid) {
      var acts = el('div', null, 'actions');
      [['Copy without spaces', r.iban], ['Copy with spaces', r.formatted], ['Copy hidden (for a screenshot)', IBAN.mask(r.iban)]].forEach(function (x) {
        var b = el('button', x[0]); b.type = 'button'; b.onclick = function () { navigator.clipboard.writeText(x[1]); var o = b.textContent; b.textContent = 'Copied'; setTimeout(function () { b.textContent = o; }, 1200); }; acts.appendChild(b);
      });
      box.appendChild(acts);
    }
  }

  var lastBulk = [];
  function checkList() {
    var lines = $('list').value.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    lastBulk = lines.map(IBAN.validate);
    var tb = $('bulkTable').tBodies[0]; tb.innerHTML = '';
    var ok = 0;
    lastBulk.forEach(function (r) {
      if (r.valid) ok++;
      var tr = el('tr');
      tr.appendChild(el('td', r.formatted, 'mono'));
      tr.appendChild(el('td', r.country));
      tr.appendChild(el('td', r.bankCode || '', 'mono'));
      tr.appendChild(el('td', r.valid ? 'valid' : MSG[r.errors[0]], r.valid ? 'ok' : 'bad'));
      tb.appendChild(tr);
    });
    $('bulkTable').hidden = !lastBulk.length;
    $('bulkSummary').textContent = lastBulk.length ? ok + ' of ' + lastBulk.length + ' valid' : 'Paste at least one IBAN.';
  }

  function downloadCsv() {
    if (!lastBulk.length) checkList();
    var q = function (s) { return '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"'; };
    var rows = [['iban', 'country', 'bank_code', 'valid', 'error']].concat(lastBulk.map(function (r) {
      return [r.iban, r.country, r.bankCode, r.valid, r.valid ? '' : r.errors[0]];
    }));
    var blob = new Blob([rows.map(function (r) { return r.map(q).join(','); }).join('\n')], { type: 'text/csv' });
    var a = el('a'); a.href = URL.createObjectURL(blob); a.download = 'iban-check.csv'; a.click();
  }

  function tab(which) {
    ['one', 'bulk', 'build'].forEach(function (k) { $(k).hidden = which !== k; $('t-' + k).setAttribute('aria-selected', which === k); });
  }
  Object.keys(IBAN.REGISTRY).filter(function (cc) { return IBAN.REGISTRY[cc][2] === 1; }).sort(function (a, b) { var ga = IBAN.GCC.indexOf(a), gb = IBAN.GCC.indexOf(b); if (ga >= 0 || gb >= 0) return (ga < 0 ? 99 : ga) - (gb < 0 ? 99 : gb); return IBAN.REGISTRY[a][4].localeCompare(IBAN.REGISTRY[b][4]); })
    .forEach(function (cc) { var o = el('option', IBAN.REGISTRY[cc][4] + ' (' + cc + ')'); o.value = cc; $('bCountry').appendChild(o); });
  function buildIt() {
    var cc = $('bCountry').value, sp = IBAN.REGISTRY[cc], bl = sp[3] - sp[2] + 1; $('bHint').textContent = sp[4] + ': bank code ' + bl + ' characters, account part up to ' + (sp[0] - 4 - bl) + '. IBAN length ' + sp[0] + '.';
    var box = $('bOut'); box.innerHTML = ''; if (!$('bBank').value.trim() || !$('bAcc').value.trim()) return;
    var r = IBAN.build(cc, $('bBank').value, $('bAcc').value);
    if (r.error) { box.appendChild(el('p', r.error, 'bad')); return; }
    box.appendChild(el('p', r.formatted, 'mono big ok'));
    if (r.padded) box.appendChild(el('p', 'Added ' + r.padded + ' zero' + (r.padded === 1 ? '' : 's') + ' before the account number, as banks usually do.', 'muted'));
    var b = el('button', 'Copy'); b.type = 'button'; b.onclick = function () { navigator.clipboard.writeText(r.iban); b.textContent = 'Copied'; }; box.appendChild(b);
  }
  ['bCountry', 'bBank', 'bAcc'].forEach(function (k) { $(k).addEventListener('input', buildIt); $(k).addEventListener('change', buildIt); });
  buildIt();

  IBAN.GCC.forEach(function (cc) {
    var s = IBAN.REGISTRY[cc], tr = el('tr');
    var bankLen = s[3] - s[2] + 1;
    var layout = cc + 'kk ' + 'b'.repeat(bankLen) + ' ' + 'x'.repeat(s[0] - 4 - bankLen);
    [s[4], s[0], bankLen + ' chars', layout].forEach(function (v, i) { tr.appendChild(el('td', String(v), i === 3 ? 'mono' : '')); });
    $('gcc').tBodies[0].appendChild(tr);
  });
  $('iban').addEventListener('input', showOne);
  $('check').addEventListener('click', checkList);
  $('csv').addEventListener('click', downloadCsv);
  $('t-one').addEventListener('click', function () { tab('one'); });
  $('t-bulk').addEventListener('click', function () { tab('bulk'); });
  $('t-build').addEventListener('click', function () { tab('build'); });
})();
