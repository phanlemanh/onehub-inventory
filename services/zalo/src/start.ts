import type { ZaloAdapter } from "./adapter.ts";
import { loadConfig } from "./config.ts";
import { instanceName, takeFolder } from "./data-folder.ts";
import { checkSecret } from "./key-file.ts";
import { log } from "./log.ts";
import { createProductClient } from "./product-client.ts";
import { runService } from "./service-loop.ts";

/** The library is loaded only once the settings and the folder are right, so that a missing one is told by its name. */
export async function startService(loadAdapter: () => Promise<ZaloAdapter>): Promise<void> {
  // Node would print the error, and an error of the Zalo library can carry the session.
  const giveUp = () => {
    log("internal-error");
    process.exit(1);
  };
  process.on("uncaughtException", giveUp);
  process.on("unhandledRejection", giveUp);

  let leave: () => Promise<void>;
  let service: ReturnType<typeof runService>;
  try {
    const config = loadConfig(process.env);
    leave = await takeFolder(config.dataDir);
    try {
      await checkSecret(config.dataDir, config.sessionSecret);
      service = runService({
        exchange: createProductClient(config),
        adapter: await loadAdapter(),
        dir: config.dataDir,
        secret: config.sessionSecret,
        instance: await instanceName(config.dataDir),
        exit: (code) => process.exit(code),
      });
    } catch (error) {
      await leave();
      throw error;
    }
  } catch (error) {
    // Our own checks, the disk and a library that is not installed: these messages name a variable, a file or a
    // package, never a value.
    console.error(error instanceof Error ? error.message : "the service cannot start");
    process.exit(1);
  }
  log("started");

  const stop = async () => {
    await service.stop();
    await leave();
    log("stopped");
    process.exit(0);
  };
  process.once("SIGTERM", () => void stop());
  process.once("SIGINT", () => void stop());
}
