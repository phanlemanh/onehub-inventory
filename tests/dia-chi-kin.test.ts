// db/scripts/dia-chi-kin.sh: the password of a connection address leaves the command line and reaches the tool whole.
// No database here: the splitting runs in the shell itself, and a stand-in psql writes down what it was given. Real
// servers that ask for the password: tests/db/khoi-phuc-thu-khong-do-oan.db.test.ts.
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { tempDir } from "./support/temp-dir";

const ROOT = join(import.meta.dirname, "..");
const SCRIPTS = join(ROOT, "db/scripts");
/** macOS runs these scripts with its own bash 3.2 when no other is on PATH; Linux has one bash at both places. */
const SHELLS = ["bash", "/bin/bash"].filter((s) => s === "bash" || existsSync(s));

function split(shell: string, address: string) {
  const r = spawnSync(
    shell,
    [
      "-c",
      // A password of the call before must not stay behind.
      `. "$1"; kin_tach 'postgres://u:lan-truoc@h/db'; kin_tach "$DIA_CHI" || { printf 'tu choi'; exit 0; }; printf '%s\\n%s' "$KIN_DIA_CHI" "$KIN_MAT_KHAU"`,
      "_",
      join(SCRIPTS, "dia-chi-kin.sh"),
    ],
    { env: { ...process.env, DIA_CHI: address }, encoding: "utf8" },
  );
  expect(r.stderr).toBe("");
  return r.stdout;
}

describe.each(SHELLS)("kin_tach, %s", (shell) => {
  it.each([
    ["postgres://u:p@h/db", "postgres://u@h/db\np"],
    [
      "postgresql://postgres.ref:a%40b%2Fc%25@h.example:5432/postgres?sslmode=require",
      "postgresql://postgres.ref@h.example:5432/postgres?sslmode=require\na@b/c%",
    ],
    ["postgres://u@h/db", "postgres://u@h/db\n"],
    ["postgres://u:@h/db", "postgres://u@h/db\n"],
    ["postgres:///db", "postgres:///db\n"],
    ["dbname=x", "dbname=x\n"],
    ["postgres://u:a\\nb$x`y@h/db", "postgres://u@h/db\na\\nb$x`y"],
    ["postgres://u:a:b@h/db", "postgres://u@h/db\na:b"],
    ["postgres://u:m%E1%BA%ADt@h/db", "postgres://u@h/db\nmật"],
    // The word itself, in the password, is no second password.
    [
      "postgres://u:mypassword@h/db?sslmode=require",
      "postgres://u@h/db?sslmode=require\nmypassword",
    ],
  ])("%s", (address, wanted) => {
    expect(split(shell, address)).toBe(wanted);
  });

  it.each([
    "postgres://u:a@b@h/db",
    "postgres://u:a/b@h/db",
    "postgres://u:a%zz@h/db",
    "postgres://u:a%4@h/db",
    "postgres://u@h/db?password=x",
    "postgres://h/db?PassWord=x",
    "host=h user=u password=x",
  ])("refused, since the end of the password cannot be told: %s", (address) => {
    expect(split(shell, address)).toBe("tu choi");
  });
});

describe("the three commands", () => {
  const PASSWORD = "gia@1/x%";
  const URL = `postgres://u:${encodeURIComponent(PASSWORD)}@h/db`;

  /** A stand-in tool: one JSON line per call with its arguments and the password it would use. */
  function recorder(name: string) {
    const dir = tempDir("kin-");
    const log = join(dir, "ghi.txt");
    writeFileSync(log, "");
    const tool = join(dir, name);
    writeFileSync(
      tool,
      `#!${process.execPath}\nrequire("node:fs").appendFileSync(${JSON.stringify(log)}, JSON.stringify({ argv: process.argv.slice(2), password: process.env.PGPASSWORD ?? null }) + "\\n");\n`,
    );
    chmodSync(tool, 0o755);
    const calls = () =>
      readFileSync(log, "utf8")
        .split("\n")
        .filter(Boolean)
        .map((l) => JSON.parse(l) as { argv: string[]; password: string | null });
    return { tool, calls };
  }

  it("a tool on this machine gets the password in its environment, not among its arguments", () => {
    const { tool, calls } = recorder("psql");
    spawnSync("bash", [join(SCRIPTS, "cach-ly-dich.sh")], {
      env: {
        ...process.env,
        PSQL_DICH: tool,
        MIGRATE_DATABASE_URL: URL,
        LOGIN_DATABASE_URL: URL,
      },
    });
    const seen = calls();
    expect(seen.length).toBeGreaterThan(3);
    for (const c of seen) {
      expect(c.password).toBe(PASSWORD);
      expect(c.argv.slice(-2)).toEqual(["-d", "postgres://u@h/db"]);
    }
  });

  it.each([
    ["exec", "-i c psql"],
    ["run", "--rm -i postgres:17 psql"],
  ])("docker %s is told the name of the variable, never the value", (verb, rest) => {
    const { tool, calls } = recorder("docker");
    spawnSync("bash", [join(SCRIPTS, "cach-ly-dich.sh")], {
      env: {
        ...process.env,
        PSQL_DICH: `${tool} ${verb} ${rest}`,
        MIGRATE_DATABASE_URL: URL,
        LOGIN_DATABASE_URL: URL,
      },
    });
    const seen = calls();
    expect(seen.length).toBeGreaterThan(3);
    for (const c of seen) {
      expect(c.argv.slice(0, 3)).toEqual([verb, "-e", "PGPASSWORD"]);
      expect(c.argv.join(" ")).not.toContain("gia");
      expect(c.password).toBe(PASSWORD);
    }
  });

  it.each([
    ["sao-luu.sh", "sao-luu", "MIGRATE_DATABASE_URL"],
    ["khoi-phuc-thu.sh", "khoi-phuc", "KHOI_PHUC_ADMIN_URL"],
    ["cach-ly-dich.sh", "cach-ly-dich", "MIGRATE_DATABASE_URL"],
  ])(
    "%s stops before it calls anything when the password cannot be taken out",
    (script, head, name) => {
      const { tool, calls } = recorder("psql");
      const bad = "postgres://u:lo-mat-khau@x@h/db";
      const file = join(tempDir("kin-tep-"), "a.dump");
      if (script === "khoi-phuc-thu.sh") {
        writeFileSync(file, "x");
        writeFileSync(`${file}.dem`, "public.a\t1\n");
      }
      const r = spawnSync("bash", [join(SCRIPTS, script), file], {
        env: {
          ...process.env,
          PSQL_DICH: tool,
          PG_DUMP_CMD: tool,
          PG_RESTORE_CMD: tool,
          MIGRATE_DATABASE_URL: bad,
          LOGIN_DATABASE_URL: bad,
          KHOI_PHUC_ADMIN_URL: bad,
          KHOI_PHUC_LOGIN_URL: bad,
        },
        encoding: "utf8",
      });
      expect(calls(), "an address nobody can split reached a tool").toEqual([]);
      expect(r.status, "the command did not stop at the address").toBe(2);
      expect(r.stderr).toContain(`${head}: mật khẩu trong ${name} không tách ra được`);
      expect(r.stdout + r.stderr).not.toContain("lo-mat-khau");
    },
  );

  it("the runbook says what to do when the password cannot be taken out", () => {
    const book = readFileSync(join(ROOT, "docs/van-hanh/khoi-phuc.md"), "utf8");
    expect(
      book.includes("`mật khẩu trong <tên biến> không tách ra được`"),
      "nobody told the operator",
    ).toBe(true);
  });
});
