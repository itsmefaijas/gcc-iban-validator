# GCC IBAN Validator

Check an IBAN for **Oman, UAE, Saudi Arabia, Qatar, Bahrain, Kuwait** and 80+ other countries, right in the browser.

**Live demo:** https://itsmefaijas.github.io/gcc-iban-validator/

- Country, length and BBAN format from the SWIFT IBAN Registry
- ISO 13616 mod 97-10 check digits (no BigInt needed)
- Shows the bank code and account part, and the correct check digits when only they are wrong
- Bulk mode: paste a list, get a table and a CSV
- Typing-mistake finder: when the check digits fail, lists the IBANs one wrong character or one swap away that would pass
- Make an IBAN from a bank code and account number (zero-padded, correct check digits)
- Copy without spaces, with spaces, or with the middle hidden for screenshots
- Arabic-Indic digits and hidden direction marks from copied text are handled
- Accepts spaces, dashes, lower case and an `IBAN` prefix
- Nothing is sent to a server

| Country | Length | Layout |
|---|---|---|
| Oman | 23 | `OMkk bbb` + 16 |
| UAE | 23 | `AEkk bbb` + 16 digits |
| Saudi Arabia | 24 | `SAkk bb` + 18 |
| Qatar | 29 | `QAkk bbbb` + 21 |
| Bahrain | 22 | `BHkk bbbb` + 14 |
| Kuwait | 30 | `KWkk bbbb` + 22 |

A valid IBAN only means the number is well formed. Always confirm payment details with the payee directly.

## Library

```js
const IBAN = require('./iban.js');
IBAN.validate('AE07 0331 2345 6789 0123 456'); // { valid: true, bankCode: '033', ... }
IBAN.checkDigits('OM', '0250000000000000000');   // '64'
```

## Tests

```bash
node --test
```

## License

MIT © Faijas · AutoTechServe
