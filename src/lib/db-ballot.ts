import 'server-only';
import { MongoClient, type Collection, type Db } from 'mongodb';

/**
 * Physically separate Secret Ballot document stored in DB 2 (MongoDB).
 * HARD PRIVACY INVARIANT: Never store ip, voterId, voterName, userAgent,
 * duplicateHash, or exact unbucketed timestamps in BallotDocument.
 */
export interface BallotDocument {
  roomSlug: string;
  choices: string[];
  writeInText?: string;
  receiptHash: string;
  bucketedAt: Date;
}

/**
 * Physically separate Anonymous Comment document stored in DB 2 (MongoDB).
 * HARD PRIVACY INVARIANT: Never store ip, voterId, voterName, userAgent,
 * duplicateHash, or exact unbucketed timestamps in AnonymousCommentDocument.
 */
export interface AnonymousCommentDocument {
  roomSlug: string;
  commentText: string;
  isApproved: boolean;
  bucketedAt: Date;
}

declare global {
  var __voteboxBallotClientPromise: Promise<MongoClient> | undefined;
  var __voteboxBallotIndexesEnsured: boolean | undefined;
}

async function getBallotClient(): Promise<MongoClient> {
  if (globalThis.__voteboxBallotClientPromise) {
    return globalThis.__voteboxBallotClientPromise;
  }

  const uri = process.env.BALLOT_DATABASE_URI;
  if (!uri) {
    throw new Error(
      'BALLOT_DATABASE_URI is not configured. Set it before accessing DB 2.'
    );
  }

  const client = new MongoClient(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10_000,
  });

  const promise = client.connect().catch((err: unknown) => {
    globalThis.__voteboxBallotClientPromise = undefined;
    throw err;
  });

  globalThis.__voteboxBallotClientPromise = promise;

  return promise;
}

export async function getBallotDb(): Promise<Db> {
  const client = await getBallotClient();
  const dbName = process.env.BALLOT_DB_NAME || 'votebox_ballots';
  return client.db(dbName);
}

export async function getBallotsCollection(): Promise<Collection<BallotDocument>> {
  const db = await getBallotDb();
  return db.collection<BallotDocument>('ballots');
}

export async function getCommentsCollection(): Promise<Collection<AnonymousCommentDocument>> {
  const db = await getBallotDb();
  return db.collection<AnonymousCommentDocument>('anonymous_comments');
}

/**
 * Ensures required indexes exist on DB 2 collections:
 * - ballots: { roomSlug: 1 } and unique { roomSlug: 1, receiptHash: 1 }
 * - anonymous_comments: { roomSlug: 1, isApproved: 1, bucketedAt: -1 }
 */
export async function ensureBallotIndexes(): Promise<void> {
  if (globalThis.__voteboxBallotIndexesEnsured) return;

  const [ballots, comments] = await Promise.all([
    getBallotsCollection(),
    getCommentsCollection(),
  ]);

  await Promise.all([
    ballots.createIndex({ roomSlug: 1 }),
    ballots.createIndex({ roomSlug: 1, receiptHash: 1 }, { unique: true }),
    comments.createIndex({ roomSlug: 1, isApproved: 1, bucketedAt: -1 }),
  ]);

  globalThis.__voteboxBallotIndexesEnsured = true;
}
