/**
 * Who has replied to a wedding, from the local database.
 *
 *   npm run rsvp:replies -- zara-and-rayan
 *   npm run rsvp:replies -- zara-and-rayan --csv > replies.csv
 *
 * A stand-in for the couple's guest dashboard, which comes with the builder.
 * Reads the database file directly and never changes it.
 */
import { existsSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

interface Reply {
  answers: { eventId: string; attending: boolean; guests: number }[];
  whatsapp?: string;
  dietary?: string;
  message?: string;
}

const args = process.argv.slice(2);
const csv = args.includes("--csv");
const slug = args.find((arg) => !arg.startsWith("--"));
const file = path.join(
  path.resolve(process.env.SHAADIVERSE_DATA_DIR ?? ".data"),
  "shaadiverse.sqlite",
);

if (!slug) {
  console.error("Usage: npm run rsvp:replies -- <wedding address> [--csv]");
  process.exit(1);
}
if (!existsSync(file)) {
  console.error(`No database at ${file} yet. Run npm run dev once to create it.`);
  process.exit(1);
}

const db = new DatabaseSync(file, { readOnly: true });
const site = db
  .prepare("SELECT id, published FROM sites WHERE slug = ? AND published IS NOT NULL")
  .get(slug) as { id: string; published: string } | undefined;
if (!site) {
  console.error(`No published wedding at /w/${slug}.`);
  process.exit(1);
}

const content = JSON.parse(site.published) as {
  events: { id: string; name: string; startsAt: string }[];
};
const events = [...content.events].sort(
  (a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt),
);
const households = db
  .prepare(
    `SELECT i.code, i.household, i.side, i.event_ids,
       (SELECT reply FROM rsvp_replies r WHERE r.site_id = i.site_id AND r.code = i.code ORDER BY r.id DESC LIMIT 1) AS reply,
       (SELECT submitted_at FROM rsvp_replies r WHERE r.site_id = i.site_id AND r.code = i.code ORDER BY r.id DESC LIMIT 1) AS submitted_at
     FROM invitations i WHERE i.site_id = ? ORDER BY i.rowid`,
  )
  .all(site.id) as {
  code: string;
  household: string;
  side: string;
  event_ids: string;
  reply: string | null;
  submitted_at: string | null;
}[];

const rows = households.map((row) => ({
  ...row,
  invited: JSON.parse(row.event_ids) as string[],
  reply: row.reply ? (JSON.parse(row.reply) as Reply) : null,
}));

const answerFor = (row: (typeof rows)[number], eventId: string) => {
  if (!row.invited.includes(eventId)) return "";
  const answer = row.reply?.answers.find((a) => a.eventId === eventId);
  if (!answer) return "no reply";
  return answer.attending ? String(answer.guests) : "not attending";
};

if (csv) {
  // Guests wrote some of these values: stop a spreadsheet reading them as formulas.
  const cell = (value: string) =>
    `"${(/^[=+\-@\t\r]/.test(value) ? `'${value}` : value).replaceAll('"', '""')}"`;
  const header = [
    "Code",
    "Household",
    "Side",
    ...events.map((event) => event.name),
    "WhatsApp",
    "Dietary",
    "Message",
    "Replied at",
  ];
  console.log(header.map(cell).join(","));
  for (const row of rows) {
    console.log(
      [
        row.code,
        row.household,
        row.side,
        ...events.map((event) => answerFor(row, event.id)),
        row.reply?.whatsapp ?? "",
        row.reply?.dietary ?? "",
        row.reply?.message ?? "",
        row.submitted_at ?? "",
      ]
        .map(cell)
        .join(","),
    );
  }
} else {
  const replied = rows.filter((row) => row.reply).length;
  console.log(`\n/w/${slug}: ${replied} of ${rows.length} households have replied\n`);
  for (const event of events) {
    const invited = rows.filter((row) => row.invited.includes(event.id));
    const answers = invited.map((row) =>
      row.reply?.answers.find((a) => a.eventId === event.id),
    );
    const coming = answers.filter((a) => a?.attending);
    const guests = coming.reduce((sum, a) => sum + (a?.guests ?? 0), 0);
    const declined = answers.filter((a) => a && !a.attending).length;
    const waiting = answers.filter((a) => !a).length;
    console.log(
      `${event.name.padEnd(20)} ${String(guests).padStart(3)} ${guests === 1 ? "guest" : "guests"} from ${coming.length} ${coming.length === 1 ? "household" : "households"}, ${declined} declined, ${waiting} not replied`,
    );
  }
  console.log("");
  console.table(
    rows.map((row) => ({
      Code: row.code,
      Household: row.household,
      ...Object.fromEntries(
        events.map((event) => [event.name, answerFor(row, event.id)]),
      ),
      Message: row.reply?.message ?? "",
    })),
  );
}
