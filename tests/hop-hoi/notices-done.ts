// The last thing a test file with real notices does: afterAll(noticesDone).
//
// The library keeps a notice it takes away for LIBRARY_KEEPS_MS, on a timer it never clears, and what that timer does needs
// the page. A file that ends sooner is green on a quick machine and red on GitHub, «window is not defined», after every
// test of it has passed (28/12/2026). Timers go off in the order of their time however late the machine is, and nothing is
// drawn any more once the last test has cleaned up, so none is set after this one that this one does not come after.
export const LIBRARY_KEEPS_MS = 200;
export const noticesDone = () => new Promise<void>((ok) => setTimeout(ok, LIBRARY_KEEPS_MS + 50));
