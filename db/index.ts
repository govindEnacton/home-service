import "dotenv/config";
import { createConnection } from "node:net";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const client = postgres(process.env.DATABASE_URL!, {
  prepare: false,
  socket: ({ path }, host, port) => {
    const socket = createConnection(
      path
        ? { path }
        : {
            host,
            port,
            noDelay: true,
            autoSelectFamilyAttemptTimeout: 2_000,
          },
    );
    return socket as postgres.SocketLike;
  },
});

export const db = drizzle(client, { schema });
