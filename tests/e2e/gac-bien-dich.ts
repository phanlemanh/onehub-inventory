// What the dev server built or reloaded while the tests ran (VP11-2). lam-nong.ts asks for every route before the first
// test; from then on the server should have nothing left to build. The server's own output reaches every reporter
// (playwright.config.ts pipes it, request lines left out); this reporter counts the lines that say the server built
// something or reloaded pages once a test has begun, names the tests running when each one arrived, and prints the
// count at the end. It does not turn the run red: the count is how a person reads whether the warm-up holds.
import type { Reporter, TestCase } from "@playwright/test/reporter";

/** Lines of `next dev` that say it built something, or that pages were reloaded. */
export const MAU_BIEN_DICH = [/Compiling\b/, /Compiled\b/];
export const MAU_TAI_LAI = [/full reload/i];

export function demDong(text: string): { bienDich: number; taiLai: number } {
  const lines = text.split("\n");
  return {
    bienDich: lines.filter((l) => MAU_BIEN_DICH.some((m) => m.test(l))).length,
    taiLai: lines.filter((l) => MAU_TAI_LAI.some((m) => m.test(l))).length,
  };
}

export default class GacBienDich implements Reporter {
  private started = false;
  private readonly running = new Set<TestCase>();
  private readonly hits: string[] = [];
  private bienDich = 0;
  private taiLai = 0;

  onTestBegin(test: TestCase): void {
    this.started = true;
    this.running.add(test);
  }

  onTestEnd(test: TestCase): void {
    this.running.delete(test);
  }

  onStdOut(chunk: string | Buffer): void {
    this.read(chunk);
  }

  onStdErr(chunk: string | Buffer): void {
    this.read(chunk);
  }

  private read(chunk: string | Buffer): void {
    if (!this.started) return;
    const text = chunk.toString();
    const n = demDong(text);
    if (n.bienDich + n.taiLai === 0) return;
    this.bienDich += n.bienDich;
    this.taiLai += n.taiLai;
    const names =
      [...this.running]
        .map((t) => t.titlePath().filter(Boolean).slice(1).join(" › "))
        .join(" | ") || "(khong bai nao)";
    for (const line of text.split("\n")) {
      if (MAU_BIEN_DICH.some((m) => m.test(line)) || MAU_TAI_LAI.some((m) => m.test(line)))
        this.hits.push(`${line.trim()} <- ${names}`);
    }
  }

  onEnd(): Promise<undefined> {
    process.stdout.write(
      `gac-bien-dich: ${this.bienDich} dong bien dich, ${this.taiLai} dong tai lai trong pha bai\n`,
    );
    for (const hit of this.hits) process.stdout.write(`  ${hit}\n`);
    return Promise.resolve(undefined);
  }

  printsToStdio(): boolean {
    return false;
  }
}
