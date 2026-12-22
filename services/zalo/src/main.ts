import { startService } from "./start.ts";
import { createZaloAdapter } from "./zalo-adapter.ts";

await startService(createZaloAdapter());
