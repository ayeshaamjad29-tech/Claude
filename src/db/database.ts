import "server-only";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { migrations } from "./migrations";
import { samplesVersion, seedSamples } from "./seed";
import { transaction } from "./transaction";

/**
 * The local database: one SQLite file on this machine, using the SQLite
 * built into Node.js, so there is no server to run and nothing to pay for.
 *
 * Everything that reads or writes it goes through the repositories
 * (src/content/repository.ts and the modules in src/rsvp),
 * so moving to a hosted database later changes only those files.
 *
 * SHAADIVERSE_DATA_DIR chooses the folder (default: .data in the project).
 * The end-to-end tests use their own folder so they never touch yours.
 */
export const dataDir = path.resolve(
  // Runtime data, not part of the app: keep the build from tracing it.
  /*turbopackIgnore: true*/ process.env.SHAADIVERSE_DATA_DIR ?? ".data",
);

const globalForDb = globalThis as typeof globalThis & {
  shaadiverseDb?: DatabaseSync;
  shaadiverseSamples?: string;
};

/** The shared connection, opened, migrated and seeded on first use. */
export function database(): DatabaseSync {
  // One connection per process, kept across hot reloads in development.
  let db = globalForDb.shaadiverseDb;
  if (!db) {
    mkdirSync(dataDir, { recursive: true });
    db = new DatabaseSync(path.join(dataDir, "shaadiverse.sqlite"));
    // Wait rather than fail while another process (such as a build worker) writes.
    db.exec("PRAGMA busy_timeout = 10000");
    db.exec("PRAGMA journal_mode = WAL");
    db.exec("PRAGMA synchronous = NORMAL");
    db.exec("PRAGMA foreign_keys = ON");
    migrate(db);
    globalForDb.shaadiverseDb = db;
  }
  // Copy the sample weddings in at start, and again after a sample file is edited.
  if (globalForDb.shaadiverseSamples !== samplesVersion) {
    seedSamples(db);
    globalForDb.shaadiverseSamples = samplesVersion;
  }
  return db;
}

function migrate(db: DatabaseSync) {
  transaction(db, () => {
    const { user_version: applied } = db.prepare("PRAGMA user_version").get() as {
      user_version: number;
    };
    for (let index = applied; index < migrations.length; index++) {
      db.exec(migrations[index]);
    }
    if (applied < migrations.length)
      db.exec(`PRAGMA user_version = ${migrations.length}`);
  });
}
