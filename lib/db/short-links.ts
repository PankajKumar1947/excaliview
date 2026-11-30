import { randomBytes } from "node:crypto";
import type { Collection } from "mongodb";
import type { ParsedGitHubUrl } from "@/types/preview";
import { getDatabase } from "./mongodb";

export interface ShortLinkDocument {
  code: string;
  sourceUrl: string;
  owner: string;
  repo: string;
  fileName: string;
  createdAt: Date;
}

const COLLECTION_NAME = "short_links";
const CODE_ALPHABET =
  "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const CODE_LENGTH = 6;
const SHORT_CODE_PATTERN = /^[A-Za-z0-9]{4,16}$/;

let indexesReadyPromise: Promise<void> | null = null;

async function getShortLinksCollection(): Promise<
  Collection<ShortLinkDocument>
> {
  const db = await getDatabase();
  const collection = db.collection<ShortLinkDocument>(COLLECTION_NAME);

  if (!indexesReadyPromise) {
    indexesReadyPromise = Promise.all([
      collection.createIndex({ code: 1 }, { unique: true }),
      collection.createIndex({ sourceUrl: 1 }),
    ])
      .then(() => undefined)
      .catch((err) => {
        indexesReadyPromise = null;
        throw err;
      });
  }

  await indexesReadyPromise;
  return collection;
}

function generateShortCode(length = CODE_LENGTH): string {
  const bytes = randomBytes(length);
  let code = "";
  for (let i = 0; i < length; i += 1) {
    code += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return code;
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === 11000
  );
}

export async function createOrGetShortLink(
  parsed: ParsedGitHubUrl
): Promise<ShortLinkDocument> {
  const collection = await getShortLinksCollection();

  const existing = await collection.findOne({ sourceUrl: parsed.sourceUrl });
  if (existing) {
    return existing;
  }

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const doc: ShortLinkDocument = {
      code: generateShortCode(),
      sourceUrl: parsed.sourceUrl,
      owner: parsed.owner,
      repo: parsed.repo,
      fileName: parsed.fileName,
      createdAt: new Date(),
    };

    try {
      await collection.insertOne(doc);
      return doc;
    } catch (err) {
      if (isDuplicateKeyError(err)) {
        continue;
      }
      throw err;
    }
  }

  throw new Error("Could not generate a unique short code.");
}

export async function getShortLinkByCode(
  code: string
): Promise<ShortLinkDocument | null> {
  if (!SHORT_CODE_PATTERN.test(code)) {
    return null;
  }

  const collection = await getShortLinksCollection();
  return collection.findOne({ code });
}
