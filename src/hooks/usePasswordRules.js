export function evaluatePasswordRules(password, firstName, email) {
  const pw = password ?? ''

  return {
    capital: /[A-Z]/.test(pw),
    lowercase: /[a-z]/.test(pw),
    number: /\d/.test(pw),
    special: /[^A-Za-z0-9]/.test(pw),
    length: pw.length >= 8 && pw.length <= 16,
  }
}

export function allRulesPass(rules) {
  return rules.capital && rules.lowercase && rules.number && rules.special && rules.length
}
