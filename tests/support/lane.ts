// The database lane a test run talks to (row luat-cham-va-bai-do-hong, class C5). There is no default lane: a run that
// lacks DB_LANE or DB_PORT would otherwise reach the Postgres of another lane (one run of lane R once called migrate.sh
// on lane N's database). CI sets both in db/scripts/ci-db.sh; a lane sets its own (make db-up).

/** A lane variable the caller must set; stops with the variable's name when it is missing. */
export function laneVar(name: "DB_LANE" | "DB_PORT"): string {
  const v = process.env[name];
  if (!v)
    throw new Error(
      `tests: ${name} is not set — set DB_LANE and DB_PORT of your own lane (make db-up); there is no default lane`,
    );
  return v;
}
