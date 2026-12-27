/*
 * IBAN validation (ISO 13616, mod 97-10) with country formats from the SWIFT IBAN Registry.
 * Browser: window.IBAN. Node: require('./iban.js').
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.IBAN = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // country: [IBAN length, BBAN format, bank id start, bank id end (1-based, within BBAN), name]
  var R = {
    AE: [23, '3!n16!n', 1, 3, 'United Arab Emirates'], BH: [22, '4!a14!c', 1, 4, 'Bahrain'],
    KW: [30, '4!a22!c', 1, 4, 'Kuwait'], OM: [23, '3!n16!c', 1, 3, 'Oman'],
    QA: [29, '4!a21!c', 1, 4, 'Qatar'], SA: [24, '2!n18!c', 1, 2, 'Saudi Arabia'],
    AD: [24, '4!n4!n12!c', 1, 4, 'Andorra'], AL: [28, '8!n16!c', 1, 3, 'Albania'], AT: [20, '5!n11!n', 1, 5, 'Austria'],
    AZ: [28, '4!a20!c', 1, 4, 'Azerbaijan'], BA: [20, '3!n3!n8!n2!n', 1, 3, 'Bosnia and Herzegovina'], BE: [16, '3!n7!n2!n', 1, 3, 'Belgium'],
    BG: [22, '4!a4!n2!n8!c', 1, 4, 'Bulgaria'], BI: [27, '5!n5!n11!n2!n', 1, 5, 'Burundi'], BR: [29, '8!c5!n10!n1!c1!c', 1, 8, 'Brazil'],
    BY: [28, '4!c4!n16!c', 1, 4, 'Belarus'], CH: [21, '5!n12!c', 1, 5, 'Switzerland'], CR: [22, '4!n14!n', 1, 4, 'Costa Rica'],
    CY: [28, '3!n5!n16!c', 1, 3, 'Cyprus'], CZ: [24, '4!n16!n', 1, 4, 'Czechia'], DE: [22, '8!n10!n', 1, 8, 'Germany'],
    DJ: [27, '5!n5!n11!n2!n', 1, 5, 'Djibouti'], DK: [18, '4!n9!n1!n', 1, 4, 'Denmark'], DO: [28, '4!c20!n', 1, 4, 'Dominican Republic'],
    EE: [20, '2!n14!n', 1, 2, 'Estonia'], EG: [29, '4!n4!n17!n', 1, 4, 'Egypt'], ES: [24, '4!n4!n1!n1!n10!n', 1, 4, 'Spain'],
    FI: [18, '3!n11!n', 1, 3, 'Finland'], FK: [18, '2!a12!n', 1, 2, 'Falkland Islands'], FO: [18, '4!n9!n1!n', 1, 4, 'Faroe Islands'],
    FR: [27, '5!n5!n11!c2!n', 1, 5, 'France'], GB: [22, '4!a6!n8!n', 1, 4, 'United Kingdom'], GE: [22, '2!a16!n', 1, 2, 'Georgia'],
    GI: [23, '4!a15!c', 1, 4, 'Gibraltar'], GL: [18, '4!n9!n1!n', 1, 4, 'Greenland'], GR: [27, '3!n4!n16!c', 1, 3, 'Greece'],
    GT: [28, '4!c20!c', 1, 4, 'Guatemala'], HN: [28, '4!a20!n', 1, 4, 'Honduras'], HR: [21, '7!n10!n', 1, 7, 'Croatia'],
    HU: [28, '3!n4!n1!n15!n1!n', 1, 3, 'Hungary'], IE: [22, '4!a6!n8!n', 1, 4, 'Ireland'], IL: [23, '3!n3!n13!n', 1, 3, 'Israel'],
    IQ: [23, '4!a3!n12!n', 1, 4, 'Iraq'], IS: [26, '4!n2!n6!n10!n', 1, 2, 'Iceland'], IT: [27, '1!a5!n5!n12!c', 2, 6, 'Italy'],
    JO: [30, '4!a4!n18!c', 1, 4, 'Jordan'], KZ: [20, '3!n13!c', 1, 3, 'Kazakhstan'], LB: [28, '4!n20!c', 1, 4, 'Lebanon'],
    LC: [32, '4!a24!c', 1, 4, 'Saint Lucia'], LI: [21, '5!n12!c', 1, 5, 'Liechtenstein'], LT: [20, '5!n11!n', 1, 5, 'Lithuania'],
    LU: [20, '3!n13!c', 1, 3, 'Luxembourg'], LV: [21, '4!a13!c', 1, 4, 'Latvia'], LY: [25, '3!n3!n15!n', 1, 3, 'Libya'],
    MC: [27, '5!n5!n11!c2!n', 1, 5, 'Monaco'], MD: [24, '2!c18!c', 1, 2, 'Moldova'], ME: [22, '3!n13!n2!n', 1, 3, 'Montenegro'],
    MK: [19, '3!n10!c2!n', 1, 3, 'North Macedonia'], MN: [20, '4!n12!n', 1, 4, 'Mongolia'], MR: [27, '5!n5!n11!n2!n', 1, 5, 'Mauritania'],
    MT: [31, '4!a5!n18!c', 1, 4, 'Malta'], MU: [30, '4!a2!n2!n12!n3!n3!a', 1, 6, 'Mauritius'], NI: [28, '4!a20!n', 1, 4, 'Nicaragua'],
    NL: [18, '4!a10!n', 1, 4, 'Netherlands'], NO: [15, '4!n6!n1!n', 1, 4, 'Norway'], PK: [24, '4!a16!c', 1, 4, 'Pakistan'],
    PL: [28, '8!n16!n', 1, 8, 'Poland'], PS: [29, '4!a21!c', 1, 4, 'Palestine'], PT: [25, '4!n4!n11!n2!n', 1, 4, 'Portugal'],
    RO: [24, '4!a16!c', 1, 4, 'Romania'], RS: [22, '3!n13!n2!n', 1, 3, 'Serbia'], RU: [33, '9!n5!n15!c', 1, 9, 'Russia'],
    SC: [31, '4!a2!n2!n16!n3!a', 1, 6, 'Seychelles'], SD: [18, '2!n12!n', 1, 2, 'Sudan'], SE: [24, '3!n16!n1!n', 1, 3, 'Sweden'],
    SI: [19, '5!n8!n2!n', 1, 5, 'Slovenia'], SK: [24, '4!n6!n10!n', 1, 4, 'Slovakia'], SM: [27, '1!a5!n5!n12!c', 2, 6, 'San Marino'],
    SO: [23, '4!n3!n12!n', 1, 4, 'Somalia'], ST: [25, '4!n4!n11!n2!n', 1, 4, 'Sao Tome and Principe'], SV: [28, '4!a20!n', 1, 4, 'El Salvador'],
    TL: [23, '3!n14!n2!n', 1, 3, 'Timor-Leste'], TN: [24, '2!n3!n13!n2!n', 1, 2, 'Tunisia'], TR: [26, '5!n1!n16!c', 1, 5, 'Turkey'],
    UA: [29, '6!n19!c', 1, 6, 'Ukraine'], VA: [22, '3!n15!n', 1, 3, 'Vatican City'], VG: [24, '4!a16!n', 1, 4, 'British Virgin Islands'],
    XK: [20, '4!n10!n2!n', 1, 2, 'Kosovo']
  };
  var GCC = ['OM', 'AE', 'SA', 'QA', 'BH', 'KW'];
  var CLASS = { n: '[0-9]', a: '[A-Z]', c: '[A-Z0-9]' };
  var cache = {};

  function bbanRegex(fmt) {
    if (cache[fmt]) return cache[fmt];
    var re = '', m, rx = /(\d+)!([nac])/g;
    while ((m = rx.exec(fmt))) re += CLASS[m[2]] + '{' + m[1] + '}';
    return (cache[fmt] = new RegExp('^' + re + '$'));
  }

  function clean(s) { return westernDigits(s).toUpperCase().replace(/^\s*IBAN[:\s]*/, '').replace(/[\s\-.\u200e\u200f]/g, ''); }

  /** mod 97 of the rearranged IBAN, computed in chunks so it works without BigInt. */
  function mod97(str) {
    var rem = 0;
    for (var i = 0; i < str.length; i++) {
      var ch = str.charCodeAt(i);
      var v = ch >= 65 ? String(ch - 55) : str[i];
      for (var j = 0; j < v.length; j++) rem = (rem * 10 + (v.charCodeAt(j) - 48)) % 97;
    }
    return rem;
  }

  function format(iban) { return clean(iban).replace(/(.{4})(?=.)/g, '$1 '); }

  /** Make the two check digits for a country code and BBAN. */
  function checkDigits(country, bban) {
    var r = 98 - mod97(clean(bban) + country.toUpperCase() + '00');
    return (r < 10 ? '0' : '') + r;
  }

  function validate(input) {
    var s = clean(input);
    var res = { input: input, iban: s, formatted: format(s), valid: false, errors: [], country: s.slice(0, 2) };
    if (!s) { res.errors.push('empty'); return res; }
    if (!/^[A-Z0-9]+$/.test(s)) { res.errors.push('chars'); return res; }
    var spec = R[res.country];
    if (!/^[A-Z]{2}\d{2}/.test(s)) { res.errors.push('start'); return res; }
    if (!spec) { res.errors.push('country'); return res; }
    res.countryName = spec[4];
    res.expectedLength = spec[0];
    if (s.length !== spec[0]) res.errors.push('length');
    var bban = s.slice(4);
    if (!res.errors.length && !bbanRegex(spec[1]).test(bban)) res.errors.push('bban');
    if (!res.errors.length && mod97(bban + s.slice(0, 4)) !== 1) res.errors.push('checksum');
    res.bankCode = bban.slice(spec[2] - 1, spec[3]);
    res.account = bban.slice(spec[3]);
    res.valid = res.errors.length === 0;
    if (!res.valid && (res.errors[0] === 'checksum')) res.suggestedCheck = checkDigits(res.country, bban);
    return res;
  }


  function allowed(fmt, pos) { var m, rx = /(\d+)!([nac])/g, at = 0; while ((m = rx.exec(fmt))) { at += +m[1]; if (pos < at) return m[2]; } return 'c'; }
  /** When the check digits fail: IBANs one typo away (one wrong character, or two neighbours swapped) that pass. */
  function typoFixes(input, max) {
    var s = clean(input), spec = R[s.slice(0, 2)], out = [], seen = {};
    if (!spec || s.length !== spec[0] || validate(s).valid) return out;
    function tryIt(c, how) { if (seen[c]) return; seen[c] = 1; var r = validate(c); if (r.valid) out.push({ iban: c, formatted: r.formatted, change: how }); }
    for (var i = 2; i < s.length; i++) {
      var kind = i < 4 ? 'n' : allowed(spec[1], i - 4), chars = kind === 'n' ? '0123456789' : kind === 'a' ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      for (var k = 0; k < chars.length; k++) if (chars[k] !== s[i]) tryIt(s.slice(0, i) + chars[k] + s.slice(i + 1), 'character ' + (i + 1) + ': ' + s[i] + ' → ' + chars[k]);
      if (i < s.length - 1 && s[i] !== s[i + 1]) tryIt(s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2), 'swap characters ' + (i + 1) + ' and ' + (i + 2));
    }
    out.sort(function (a, b) { return (/^swap/.test(a.change) ? 0 : 1) - (/^swap/.test(b.change) ? 0 : 1); });
    return out.slice(0, max || 6);
  }
  /** Hide the middle for sharing: OM64 •••• •••• •••• •••0 000. */
  function mask(iban, keep) {
    var s = clean(iban), k = keep == null ? 4 : keep;
    if (s.length <= 4 + k) return format(s);
    return format(s.slice(0, 4) + s.slice(4, s.length - k).replace(/./g, '•') + s.slice(-k));
  }
  /** Build an IBAN from a bank code and account number, padding the account with zeros on the left. */
  function build(country, bankCode, account) {
    var cc = String(country || '').toUpperCase(), spec = R[cc]; if (!spec) return { error: 'Unknown country code.' };
    var bankLen = spec[3] - spec[2] + 1, b = clean(bankCode), a = clean(account), restLen = spec[0] - 4 - bankLen;
    if (spec[2] !== 1) return { error: 'For this country, build the IBAN with your bank.' };
    if (b.length !== bankLen) return { error: 'The bank code for ' + spec[4] + ' has ' + bankLen + ' characters.' };
    if (!a || a.length > restLen) return { error: 'The account part for ' + spec[4] + ' has up to ' + restLen + ' characters.' };
    var bban = b + new Array(restLen - a.length + 1).join('0') + a;
    if (!bbanRegex(spec[1]).test(bban)) return { error: 'That bank code or account number does not fit the ' + spec[4] + ' format.' };
    var iban = cc + checkDigits(cc, bban) + bban;
    return { iban: iban, formatted: format(iban), padded: restLen - a.length };
  }
  /** Accept Arabic-Indic and Persian digits too. */
  function westernDigits(s) { return String(s || '').replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x660); }).replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x6F0); }); }

  return { typoFixes: typoFixes, mask: mask, build: build, westernDigits: westernDigits, REGISTRY: R, GCC: GCC, clean: clean, mod97: mod97, format: format, checkDigits: checkDigits, validate: validate };
});
