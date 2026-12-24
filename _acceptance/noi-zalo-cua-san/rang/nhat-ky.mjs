// Reads the log of the Zalo service as thu-that.pw.ts sees it: lines of JSON among whatever else the process printed.

/** The times at which the service logged `event`, in the order of the log. */
export function eventsOf(output, event) {
  return output
    .split("\n")
    .filter((line) => line.startsWith("{") && line.endsWith("}"))
    .map((line) => JSON.parse(line))
    .filter((line) => line.event === event)
    .map((line) => line.at);
}
