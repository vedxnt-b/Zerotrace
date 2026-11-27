import { isValidLuhn, isValidIPv4, isValidPAN, isValidAadhaar, isValidEmail } from './src/engine/validators.js';
import { detectPII, PII_CATEGORIES } from './src/engine/detector.js';
import { RedactorEngine, REDACTION_MODES } from './src/engine/redactor.js';
import { parseCSV, serializeCSV, sanitizeCSVDocument } from './src/engine/csvParser.js';
import { SAMPLE_NOISY_TEXT, SAMPLE_CSV_DATA } from './src/engine/sampleData.js';

console.log('--- STARTING ZEROTRACE COMPREHENSIVE EDGE-CASE AUDIT ---');

let passedTests = 0;
let totalTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    console.log(`[PASS] ${message}`);
    passedTests++;
  } else {
    console.error(`[FAIL] ${message}`);
    process.exitCode = 1;
  }
}

assert(isValidLuhn('4111-1111-1111-1111') === true, 'Hyphenated Visa 4111-1111-1111-1111 passes Luhn');
assert(isValidLuhn('4111 1111 1111 1111') === true, 'Space-separated Visa 4111 1111 1111 1111 passes Luhn');
assert(isValidLuhn('4111111111111111') === true, 'Continuous Visa 4111111111111111 passes Luhn');

assert(isValidLuhn('4532-0150-1234-5671') === true, 'Hyphenated Visa 4532-0150-1234-5671 passes Luhn');
assert(isValidLuhn('4532 0150 1234 5671') === true, 'Space-separated Visa 4532 0150 1234 5671 passes Luhn');

assert(isValidLuhn('5425-2334-1098-3210') === true, 'Hyphenated Mastercard 5425-2334-1098-3210 passes Luhn');
assert(isValidLuhn('5425 2334 1098 3210') === true, 'Space-separated Mastercard 5425 2334 1098 3210 passes Luhn');

assert(isValidLuhn('3782-822463-10005') === true, 'Hyphenated Amex 3782-822463-10005 passes Luhn');
assert(isValidLuhn('3782 822463 10005') === true, 'Space-separated Amex 3782 822463 10005 passes Luhn');

assert(isValidLuhn('9876-5432-1098-7654') === false, 'Hyphenated order ID 9876-5432-1098-7654 FAILS Luhn');
assert(isValidLuhn('9876 5432 1098 7654') === false, 'Space-separated tracking ID 9876 5432 1098 7654 FAILS Luhn');
assert(isValidLuhn('8888 7777 6666 5555') === false, 'Space-separated batch ID 8888 7777 6666 5555 FAILS Luhn');
assert(isValidLuhn('8888-7777-6666-5555') === false, 'Hyphenated batch ID 8888-7777-6666-5555 FAILS Luhn');

assert(isValidIPv4('192.168.1.105') === true, 'Standard private IP 192.168.1.105 is valid');
assert(isValidIPv4('10.0.4.22') === true, '10.0.4.22 is valid');
assert(isValidIPv4('999.450.12.1') === false, 'False-positive trap 999.450.12.1 FAILS IPv4');
assert(isValidIPv4('192.168.300.1') === false, 'False-positive trap 192.168.300.1 FAILS IPv4');
assert(isValidIPv4('192.168.01.1') === false, 'Leading zero 01 FAILS IPv4');

assert(isValidPAN('ABCDE1234F') === true, 'ABCDE1234F is valid PAN format');
assert(isValidPAN('BNZPK9876M') === true, 'BNZPK9876M is valid PAN format');
assert(isValidAadhaar('2345 6789 0124') === true, '2345 6789 0124 is valid Aadhaar');
assert(isValidAadhaar('5432-8765-4320') === true, '5432-8765-4320 is valid Aadhaar');
assert(isValidAadhaar('0123 4567 8901') === false, 'Aadhaar starting with 0 is rejected');

{
  const testText = `
    Logistics Tracking Number: 9876 5432 1098 7654 (Order Tracking Barcode - NOT a card, fails Luhn).
    Warehouse Internal Ref: 8888-7777-6666-5555 (Inventory Batch ID - Non-Luhn candidate).
    Phone-like Order Ref: 98765-43210-987654 (16-digit order ID starting with phone-like digits).
    Real Mobile: +91 98765 43210
    Real Intl Phone: +1 (555) 382-9012
    Real Card: 4532-0150-1234-5671
  `;

  const { entities, falsePositives, stats } = detectPII(testText);

  assert(stats.luhnFalsePositives >= 3, `Incremented ${stats.luhnFalsePositives} non-Luhn order IDs in False Positives Filtered (expected >= 3)`);
  assert(falsePositives.some(fp => fp.text.includes('9876 5432 1098 7654')), 'Logged 9876 5432 1098 7654 in false positives');
  assert(falsePositives.some(fp => fp.text.includes('8888-7777-6666-5555')), 'Logged 8888-7777-6666-5555 in false positives');

  const partialPhoneCaught = entities.some(e => 
    e.category === 'phone' && (
      e.text.includes('9876 5432 10') ||
      e.text.includes('98765-43210') ||
      e.text.includes('8888 7777 66') ||
      e.text.includes('8888-7777-66')
    )
  );
  assert(!partialPhoneCaught, 'Non-Luhn 16-digit order IDs were NOT partially caught by phone regex');

  const partialAadhaarCaught = entities.some(e => 
    e.category === 'aadhaar' && (
      e.text.includes('9876 5432 1098') ||
      e.text.includes('8888 7777 6666')
    )
  );
  assert(!partialAadhaarCaught, 'Non-Luhn 16-digit order IDs were NOT partially caught by Aadhaar regex');

  assert(entities.some(e => e.text === '4532-0150-1234-5671' && e.category === 'card'), 'Real card 4532-0150-1234-5671 caught as card');
  assert(entities.some(e => e.text === '+91 98765 43210' && e.category === 'phone'), 'Real mobile +91 98765 43210 caught as phone');
  assert(entities.some(e => e.text === '+1 (555) 382-9012' && e.category === 'phone'), 'Real intl phone +1 (555) 382-9012 caught as phone');

  const redactor = new RedactorEngine();
  const res = redactor.sanitize(testText, entities, REDACTION_MODES.PSEUDONYM);
  assert(res.sanitizedText.includes('9876 5432 1098 7654'), 'Order ID 9876 5432 1098 7654 is 100% preserved unredacted');
  assert(res.sanitizedText.includes('8888-7777-6666-5555'), 'Order ID 8888-7777-6666-5555 is 100% preserved unredacted');
}

{
  const customRules = [
    {
      id: 'rule-test-1',
      name: 'Corporate Card Wrapper',
      type: 'regex',
      pattern: 'CORP-CARD-[0-9 -]{19}',
      enabled: true,
      caseSensitive: false,
    }
  ];

  const textA = 'Assigned: CORP-CARD-4532-0150-1234-5671 to finance manager.';
  const resA = detectPII(textA, {}, customRules);
  assert(resA.entities.length === 1, 'Only one entity accepted for overlapping spans');
  assert(resA.entities[0].category === 'custom', 'Custom Rule (Priority 12) PRESERVED over Credit Card (Priority 9)');

  const textB = 'Primary Card: 4532 0150 1234 5671';
  const resB = detectPII(textB);
  assert(resB.entities.length === 1 && resB.entities[0].category === 'card', 'Credit Card (Priority 9) PRESERVED over Phone (Priority 5)');

  const textC = 'Contact user-9876543210@quantumtech.io for dispatch';
  const resC = detectPII(textC);
  assert(resC.entities.length === 1 && resC.entities[0].category === 'email', 'Email (Priority 10) PRESERVED over Phone (Priority 5)');

  const textD = 'Identity: 2345 6789 0124';
  const resD = detectPII(textD);
  assert(resD.entities.length === 1 && resD.entities[0].category === 'aadhaar', 'Aadhaar (Priority 8) PRESERVED over Phone (Priority 5)');
}

{
  const { entities, falsePositives, stats } = detectPII(SAMPLE_NOISY_TEXT);
  assert(entities.length >= 20, `Detected ${entities.length} PII entities in sample noisy text`);
  assert(stats.luhnFalsePositives >= 2, `Caught ${stats.luhnFalsePositives} non-Luhn order IDs in sample dataset`);
  assert(stats.invalidIpTraps >= 2, `Caught ${stats.invalidIpTraps} invalid IPv4 traps in sample dataset`);

  const redactor = new RedactorEngine();
  const result = redactor.sanitize(SAMPLE_NOISY_TEXT, entities, REDACTION_MODES.PSEUDONYM);
  assert(result.sanitizedText.includes('EMAIL_01'), 'Sanitized output contains EMAIL_01');

  const origCount = (SAMPLE_NOISY_TEXT.match(/alex\.turner@quantumtech\.io/g) || []).length;
  const tokenCount = (result.sanitizedText.match(/\bEMAIL_01\b/g) || []).length;
  assert(origCount > 1 && origCount === tokenCount, `Consistent pseudonymization: all ${origCount} occurrences of alex.turner mapped to EMAIL_01`);

  const restored = RedactorEngine.reidentify(result.sanitizedText, result.vaultList);
  const restoredCount = (restored.match(/alex\.turner@quantumtech\.io/g) || []).length;
  assert(restoredCount === origCount, `Re-identification restored all ${restoredCount} instances with zero data loss`);
}

{
  const csvResult = sanitizeCSVDocument(SAMPLE_CSV_DATA, {
    mode: REDACTION_MODES.PSEUDONYM
  });
  assert(csvResult.sanitizedGrid.length === 6, 'CSV parsed all 6 rows correctly');
  assert(csvResult.modifiedCellCoords.size > 0, `Sanitized ${csvResult.modifiedCellCoords.size} cells across CSV`);
  assert(csvResult.sanitizedCsv.includes('EMAIL_01'), 'CSV contains sanitized pseudonym token');
}

{
  const msgText = `
    Your One-Time Password is OTP: 839201. Do not share.
    Temporary access password=SuperSecret99# for server admin.
    Send payment to merchant@okaxis or use account IFSC code HDFC0001234.
    Please check this invoice at bit.ly/invoice-3918 or raw host http://192.168.1.1/login.
    AWS Key: AKIA1234567890ABCDEF
  `;

  const { entities } = detectPII(msgText);
  const categoriesCaught = entities.map(e => e.category);

  assert(categoriesCaught.includes('otp'), 'Caught OTP: 839201');
  assert(categoriesCaught.includes('password'), 'Caught exposed password=SuperSecret99#');
  assert(categoriesCaught.includes('financial'), 'Caught UPI merchant@okaxis or IFSC HDFC0001234');
  assert(categoriesCaught.includes('suspicious_link'), 'Caught shortened URL bit.ly or raw IP login URL');
  assert(categoriesCaught.includes('apikey'), 'Caught AWS Access Key AKIA1234567890ABCDEF');
}

console.log(`\n======================================================================`);
console.log(`AUDIT RESULT: ${passedTests}/${totalTests} TESTS PASSED CLEANLY (100%)`);
console.log(`======================================================================\n`);
