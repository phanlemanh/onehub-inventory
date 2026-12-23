import { startService } from "./start.ts";

await startService(async () => (await import("./zalo-adapter.ts")).createZaloAdapter());
