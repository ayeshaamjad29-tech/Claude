import type { DatabaseSync } from "node:sqlite";

/**
 * Run `work` in a write transaction. BEGIN IMMEDIATE takes the write lock up
 * front, so two processes can't both read, decide, then write.
 */
export function transaction<T>(db: DatabaseSync, work: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = work();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

/** The current time as stored in the database: ISO 8601 in UTC. */
export function now() {
  return new Date().toISOString();
}
