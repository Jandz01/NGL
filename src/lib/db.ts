import { createRepo, type AppDb } from "./repo";

const globalForDb = globalThis as unknown as {
  localDb?: AppDb;
};

function shouldUseLocalFile() {
  if (process.env.USE_D1_LOCAL === "1") return false;
  if (process.env.NODE_ENV === "development") return true;
  return false;
}

export async function getDb(): Promise<AppDb> {
  if (shouldUseLocalFile()) {
    if (!globalForDb.localDb) {
      const { createLocalRepo } = await import("./db-local");
      globalForDb.localDb = await createLocalRepo();
    }
    return globalForDb.localDb;
  }

  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const { env } = await getCloudflareContext({ async: true });
    const d1 = (env as { DB?: Parameters<typeof createRepo>[0] } | undefined)?.DB;
    if (d1) {
      return createRepo(d1);
    }
  } catch {
    // no Cloudflare context
  }

  if (!globalForDb.localDb) {
    const { createLocalRepo } = await import("./db-local");
    globalForDb.localDb = await createLocalRepo();
  }
  return globalForDb.localDb;
}
