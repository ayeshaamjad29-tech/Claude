/**
 * The database schema, as an ordered list of migrations. Each runs once, in a
 * transaction, and SQLite's user_version records how many have run. Never edit
 * a migration that has shipped: append a new one.
 *
 * Content documents (a site's draft and its published version) are stored as
 * JSON validated by the Zod schemas in src/content and src/builder, so the
 * tables only hold what needs querying or constraining.
 */
export const migrations: readonly string[] = [
  /* 1. Sites, guest lists, RSVP replies and invitation-code attempts. */
  `
  CREATE TABLE sites (
    id TEXT PRIMARY KEY,
    -- The web address. Null for a builder draft until it is published.
    slug TEXT UNIQUE,
    source TEXT NOT NULL CHECK (source IN ('sample', 'builder')),
    -- The live site: a WeddingSite document. Null until published.
    published TEXT,
    -- Work in progress from the builder: a SiteDraft document.
    draft TEXT,
    -- SHA-256 of the secret in the couple's edit link, and of the family
    -- preview link. The links themselves are never stored.
    edit_key_hash TEXT UNIQUE,
    preview_key_hash TEXT UNIQUE,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  ) STRICT;

  CREATE TABLE invitations (
    site_id TEXT NOT NULL REFERENCES sites (id) ON DELETE CASCADE,
    code TEXT NOT NULL,
    household TEXT NOT NULL,
    side TEXT NOT NULL CHECK (side IN ('bride', 'groom', 'both')),
    -- Null: the site's usual guest limit applies.
    max_guests INTEGER,
    -- JSON array of event ids.
    event_ids TEXT NOT NULL,
    PRIMARY KEY (site_id, code)
  ) STRICT;

  -- Every reply a household sends is kept; the latest is the current one.
  CREATE TABLE rsvp_replies (
    id INTEGER PRIMARY KEY,
    site_id TEXT NOT NULL,
    code TEXT NOT NULL,
    reply TEXT NOT NULL,
    submitted_at TEXT NOT NULL,
    FOREIGN KEY (site_id, code) REFERENCES invitations (site_id, code) ON DELETE CASCADE
  ) STRICT;
  CREATE INDEX rsvp_replies_by_invitation ON rsvp_replies (site_id, code, id);

  -- Codes tried that matched no invitation, to slow down guessing. The client
  -- is a hash, never a raw IP address.
  CREATE TABLE code_attempts (
    client TEXT NOT NULL,
    attempted_at INTEGER NOT NULL
  ) STRICT;
  CREATE INDEX code_attempts_by_client ON code_attempts (client, attempted_at);
  `,
];
