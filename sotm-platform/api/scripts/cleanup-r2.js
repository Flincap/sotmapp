/**
 * Finds files in R2 that no message links to (uploads whose form was never
 * saved, audio or images replaced in the edit form) and optionally deletes
 * them.
 *
 *   npm run cleanup:r2             # list only, changes nothing
 *   npm run cleanup:r2 -- --delete # delete what the list shows
 *
 * Only our own upload folders are scanned, and files younger than a day are
 * skipped so an upload whose form is still being filled in is never removed.
 */
const {
  ListObjectsV2Command,
  DeleteObjectsCommand,
} = require("@aws-sdk/client-s3");
const { PrismaClient } = require("../generated/prisma/client");
const { PrismaNeon } = require("@prisma/adapter-neon");
const { r2Client, r2KeyFromUrl } = require("../src/r2.provider");

const FOLDERS = ["audio/", "messages/"];
const MIN_AGE_MS = 24 * 60 * 60 * 1000;

const out = (line) => process.stdout.write(`${line}\n`);
const mb = (bytes) => `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

async function listFolder(bucket, prefix) {
  const objects = [];
  let token;
  do {
    const page = await r2Client.send(
      new ListObjectsV2Command({
        Bucket: bucket,
        Prefix: prefix,
        ContinuationToken: token,
      }),
    );
    objects.push(...(page.Contents ?? []));
    token = page.IsTruncated ? page.NextContinuationToken : undefined;
  } while (token);
  return objects;
}

async function main() {
  const { DATABASE_URL, R2_BUCKET_NAME, R2_PUBLIC_URL } = process.env;
  if (!DATABASE_URL || !R2_BUCKET_NAME || !R2_PUBLIC_URL) {
    console.error("Set DATABASE_URL, R2_BUCKET_NAME and R2_PUBLIC_URL.");
    process.exit(1);
  }
  const doDelete = process.argv.includes("--delete");

  const prisma = new PrismaClient({
    adapter: new PrismaNeon({ connectionString: DATABASE_URL }),
  });
  const messages = await prisma.message.findMany({
    select: { downloadUrl: true, imageUrl: true },
  });
  await prisma.$disconnect();

  const used = new Set(
    messages
      .flatMap((m) => [r2KeyFromUrl(m.downloadUrl), r2KeyFromUrl(m.imageUrl)])
      .filter(Boolean),
  );

  const cutoff = Date.now() - MIN_AGE_MS;
  const unused = [];
  for (const folder of FOLDERS) {
    for (const obj of await listFolder(R2_BUCKET_NAME, folder)) {
      if (used.has(obj.Key)) continue;
      if (obj.LastModified && obj.LastModified.getTime() > cutoff) continue;
      unused.push(obj);
    }
  }

  out(`Messages in database: ${messages.length}`);
  for (const obj of unused) {
    out(
      `  ${obj.Key}  ${mb(obj.Size ?? 0)}  ${obj.LastModified?.toISOString()}`,
    );
  }
  const total = unused.reduce((sum, obj) => sum + (obj.Size ?? 0), 0);
  out(`Unused files older than a day: ${unused.length} (${mb(total)})`);

  if (!doDelete) {
    if (unused.length)
      out("Nothing deleted. Rerun with --delete to remove them.");
    return;
  }

  let failed = 0;
  for (let i = 0; i < unused.length; i += 1000) {
    const batch = unused.slice(i, i + 1000);
    const res = await r2Client.send(
      new DeleteObjectsCommand({
        Bucket: R2_BUCKET_NAME,
        Delete: { Objects: batch.map((obj) => ({ Key: obj.Key })) },
      }),
    );
    for (const err of res.Errors ?? []) {
      failed += 1;
      console.error(`Couldn't delete ${err.Key}: ${err.Code} ${err.Message}`);
    }
  }
  out(`Deleted ${unused.length - failed} file(s).`);
  if (failed) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
