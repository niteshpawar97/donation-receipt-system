// =====================================================================
//  Convert an amount (in Rupees) to Hindi words (Indian numbering system)
//  e.g. 125000 -> "एक लाख पच्चीस हज़ार रुपये मात्र"
//       1500.50 -> "एक हज़ार पाँच सौ रुपये पचास पैसे मात्र"
// =====================================================================

const ONES = [
  'शून्य', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ',
  'दस', 'ग्यारह', 'बारह', 'तेरह', 'चौदह', 'पंद्रह', 'सोलह', 'सत्रह', 'अठारह', 'उन्नीस',
  'बीस', 'इक्कीस', 'बाईस', 'तेईस', 'चौबीस', 'पच्चीस', 'छब्बीस', 'सत्ताईस', 'अट्ठाईस', 'उनतीस',
  'तीस', 'इकतीस', 'बत्तीस', 'तैंतीस', 'चौंतीस', 'पैंतीस', 'छत्तीस', 'सैंतीस', 'अड़तीस', 'उनतालीस',
  'चालीस', 'इकतालीस', 'बयालीस', 'तैंतालीस', 'चौवालीस', 'पैंतालीस', 'छियालीस', 'सैंतालीस', 'अड़तालीस', 'उनचास',
  'पचास', 'इक्यावन', 'बावन', 'तिरेपन', 'चौवन', 'पचपन', 'छप्पन', 'सत्तावन', 'अट्ठावन', 'उनसठ',
  'साठ', 'इकसठ', 'बासठ', 'तिरेसठ', 'चौंसठ', 'पैंसठ', 'छियासठ', 'सड़सठ', 'अड़सठ', 'उनहत्तर',
  'सत्तर', 'इकहत्तर', 'बहत्तर', 'तिहत्तर', 'चौहत्तर', 'पचहत्तर', 'छिहत्तर', 'सतहत्तर', 'अठहत्तर', 'उनासी',
  'अस्सी', 'इक्यासी', 'बयासी', 'तिरासी', 'चौरासी', 'पचासी', 'छियासी', 'सत्तासी', 'अट्ठासी', 'नवासी',
  'नब्बे', 'इक्यानवे', 'बानवे', 'तिरानवे', 'चौरानवे', 'पचानवे', 'छियानवे', 'सत्तानवे', 'अट्ठानवे', 'निन्यानवे',
];

// Converts a number 0-999 into Hindi words.
function twoOrThree(num) {
  let str = '';
  if (num > 99) {
    str += ONES[Math.floor(num / 100)] + ' सौ ';
    num = num % 100;
  }
  if (num > 0) str += ONES[num] + ' ';
  return str;
}

// Converts an integer (>= 0) into Hindi words using the Indian system.
function integerToHindi(num) {
  if (num === 0) return 'शून्य';

  const crore = Math.floor(num / 10000000);
  num = num % 10000000;
  const lakh = Math.floor(num / 100000);
  num = num % 100000;
  const thousand = Math.floor(num / 1000);
  num = num % 1000;
  const hundred = num; // 0-999

  let words = '';
  if (crore) words += twoOrThree(crore) + 'करोड़ ';
  if (lakh) words += twoOrThree(lakh) + 'लाख ';
  if (thousand) words += twoOrThree(thousand) + 'हज़ार ';
  if (hundred) words += twoOrThree(hundred);

  return words.trim().replace(/\s+/g, ' ');
}

/**
 * Convert a rupee amount to a full Hindi sentence.
 * @param {number|string} amount
 * @returns {string}
 */
function amountToHindiWords(amount) {
  const value = Number(amount);
  if (isNaN(value) || value < 0) return '';

  const rupees = Math.floor(value);
  const paise = Math.round((value - rupees) * 100);

  let result = integerToHindi(rupees) + ' रुपये';
  if (paise > 0) {
    result += ' ' + integerToHindi(paise) + ' पैसे';
  }
  result += ' मात्र';
  return result;
}

module.exports = { amountToHindiWords, integerToHindi };
