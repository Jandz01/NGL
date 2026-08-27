import { createRepo, type AppDb } from "./repo";

export async function createLocalRepo(): Promise<AppDb> {
  const Database = (await import("better-sqlite3")).default;
  const url = (process.env.DATABASE_URL || "file:./prisma/dev.db").replace(/^file:/, "");
  const sqlite = new Database(url);
  sqlite.pragma("foreign_keys = ON");

  const db = {
    prepare(sql: string) {
      const stmt = sqlite.prepare(sql);
      let bound: unknown[] = [];
      const api = {
        bind(...args: unknown[]) {
          bound = args;
          return api;
        },
        async first<T = Record<string, unknown>>() {
          return (stmt.get(...bound) as T) ?? null;
        },
        async all<T = Record<string, unknown>>() {
          return { results: stmt.all(...bound) as T[] };
        },
        async run() {
          return stmt.run(...bound);
        },
      };
      return api;
    },
  };

  return createRepo(db);
}
