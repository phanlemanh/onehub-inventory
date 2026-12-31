// Row mot-lan-luu-mot-dong: how the press of a call reaches the save door. A call goes out through the grid's one write or
// straight to the door, and neither carries anything but the change. Both ask the call one last thing as it leaves
// (`WriteTurn.leaves`, call-lost.ts) and call the door in that same step, so the press is handed over there, by unit, and
// the door takes it once: the calls of a unit go one after the other, and nothing of it is left for the save after it.
import type { Press } from "./call-lost";

const handed = new Map<string, Press>();

export const handPress = (listingId: string, press: Press): void => {
  handed.set(listingId, press);
};

/** The press handed over for this unit, taken away with it. */
export const takePress = (listingId: string): Press | undefined => {
  const press = handed.get(listingId);
  handed.delete(listingId);
  return press;
};
