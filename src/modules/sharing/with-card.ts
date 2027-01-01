/** One message of the words a person typed and the card of a unit: a blank line between, or the card alone (row ZL-7). */
export function withCard(words: string, card: string): string {
  const said = words.trim();
  return said ? `${said}\n\n${card}` : card;
}
