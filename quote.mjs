const baseRates = { liability: 65, comprehensive: 105 };

export function calculateMonthlyPremium(age, coverage, claims) {
  const youngDriverFee = age < 25 ? 30 : 0;
  return baseRates[coverage] + youngDriverFee + 20 * claims;
}
