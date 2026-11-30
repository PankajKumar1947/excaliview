import { MongoClient, type Db } from "mongodb";

export class MongoConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MongoConfigError";
  }
}

declare global {
  var __excaliviewMongoClientPromise: Promise<MongoClient> | undefined;
}

function getClientPromise(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new MongoConfigError(
      "MONGODB_URI is not configured. Add it to your environment variables to enable short links."
    );
  }

  if (process.env.NODE_ENV === "development") {
    if (!globalThis.__excaliviewMongoClientPromise) {
      const client = new MongoClient(uri, {
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
      });
      globalThis.__excaliviewMongoClientPromise = client.connect();
    }
    return globalThis.__excaliviewMongoClientPromise;
  }

  if (!globalThis.__excaliviewMongoClientPromise) {
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
    });
    globalThis.__excaliviewMongoClientPromise = client.connect();
  }

  return globalThis.__excaliviewMongoClientPromise;
}

export async function getDatabase(): Promise<Db> {
  const client = await getClientPromise();
  const dbName = process.env.MONGODB_DB?.trim() || "excaliview";
  return client.db(dbName);
}
