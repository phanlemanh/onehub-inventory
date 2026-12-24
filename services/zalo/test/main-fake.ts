// The service with a fake Zalo, for tests with real processes. src/main.ts has no switch that leads here.
import { startService } from "../src/start.ts";
import { createFakeAdapter } from "./fake-adapter.ts";

await startService(async () => createFakeAdapter(process.env.FAKE_ZALO_URL!));

// What an error of the Zalo library can look like when nobody catches it: the answer it got is in the text.
const crash = process.env.FAKE_CRASH;
if (crash) setTimeout(() => void Promise.reject(new Error(crash)), 200);
