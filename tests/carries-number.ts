/**
 * Whether a text carries a phone number, compared on its last nine digits: «0900 000 011», «+84 900 000 011»,
 * «0900.000.011» and «(0900) 000-011» read alike. Digits join across what people write inside one number, never across
 * two values: a price ending in 900000 beside an id starting 012 once read as 0900 000 012 (row 18b).
 */
export const carriesNumber = (text: string, number: string): boolean =>
  new RegExp(number.slice(-9).split("").join("[\\s\\u00a0.()-]*")).test(text);
