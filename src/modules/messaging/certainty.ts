// How sure it is that the owner of a contact is who writes in a conversation (row ZL-5), as pieces of SQL for the stores of this
// module. The answer is that of app.messaging_unsure alone, through app.conversation_lock, which asks the right to read first.

/**
 * How sure, to sort by, the surest first: certain; known as the owner by a number that was corrected since; in doubt; set aside by
 * a call. `unsure` is a column with that answer.
 */
export const byCertainty = (unsure: string) =>
  `case when ${unsure} is null then 0 when ${unsure} = 'number-changed' then 1 when ${unsure} = 'other-confirmed' then 3 else 2 end`;
