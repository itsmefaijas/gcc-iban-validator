const test = require('node:test');
const assert = require('node:assert/strict');
const I = require('../iban.js');

test('known valid examples', () => {
  // Registry examples
  for (const x of ['AE070331234567890123456', 'GB29NWBK60161331926819', 'DE89370400440532013000', 'SA0380000000608010167519', 'QA58DOHB00001234567890ABCDEFG', 'BH67BMAG00001299123456', 'KW81CBKU0000000000001234560101']) {
    const r = I.validate(x);
    assert.equal(r.valid, true, x + ' ' + r.errors);
  }
});

test('Oman IBAN built from check digits is valid and parsed', () => {
  const bban = '0250000000000000000';
  const iban = 'OM' + I.checkDigits('OM', bban) + bban;
  assert.equal(iban, 'OM640250000000000000000'); // independently checked with Python
  const r = I.validate(iban);
  assert.equal(r.valid, true);
  assert.equal(r.bankCode, '025');
  assert.equal(r.countryName, 'Oman');
});

test('spaces, dashes and lower case are accepted', () => {
  assert.equal(I.validate('ae07 0331 2345-6789 0123 456').valid, true);
  assert.equal(I.format('AE070331234567890123456'), 'AE07 0331 2345 6789 0123 456');
});

test('errors are reported', () => {
  assert.deepEqual(I.validate('AE070331234567890123457').errors, ['checksum']);
  assert.equal(I.validate('AE070331234567890123457').suggestedCheck, I.checkDigits('AE', '0331234567890123457'));
  assert.deepEqual(I.validate('AE07033123456789012345').errors, ['length']);
  assert.deepEqual(I.validate('ZZ070331234567890123456').errors, ['country']);
  assert.deepEqual(I.validate('AE07033123456789012345X').errors, ['bban']);
  assert.deepEqual(I.validate('').errors, ['empty']);
  assert.deepEqual(I.validate('AE07@331234567890123456').errors, ['chars']);
});

test('registry lengths match BBAN formats', () => {
  for (const [cc, spec] of Object.entries(I.REGISTRY)) {
    const n = spec[1].match(/\d+(?=!)/g).reduce((a, b) => a + Number(b), 0);
    assert.equal(n + 4, spec[0], cc);
  }
});

test('typo fixes find the IBAN one mistake away', () => {
  const good = 'AE070331234567890123456';
  const swapped = 'AE070331234567809123456';
  const f = I.typoFixes(swapped); assert.ok(f.some(x => x.iban === good)); assert.match(f[0].change, /swap/);
  const wrong = 'AE070331234567890123459'; const g = I.typoFixes(wrong); assert.ok(g.some(x => x.iban === good)); assert.ok(g.every(x => I.validate(x.iban).valid));
  assert.deepEqual(I.typoFixes(good), []); assert.deepEqual(I.typoFixes('AE07'), []);
});

test('mask, build, Arabic digits', () => {
  assert.equal(I.mask('OM640250000000000000000'), 'OM64 •••• •••• •••• •••0 000');
  const b = I.build('OM', '025', '0'); assert.equal(b.iban, 'OM640250000000000000000'); assert.equal(b.padded, 15);
  assert.equal(I.build('AE', '033', '1234567890123456').iban, 'AE070331234567890123456');
  assert.match(I.build('AE', '33', '1').error, /3 characters/); assert.match(I.build('ZZ', '1', '1').error, /Unknown/);
  assert.match(I.build('AE', '033', '12345678901234567').error, /up to 16/);
  assert.equal(I.validate('IBAN: AE٠٧ ٠٣٣١ ٢٣٤٥ ٦٧٨٩ ٠١٢٣ ٤٥٦').valid, true);
});
