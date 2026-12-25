import 'server-only';
import crypto from 'node:crypto';
import { MongoClient, type Collection, type Db } from 'mongodb';
import { bucketTimestamp } from '@/lib/crypto';
import { getBallotDatabaseUri, getBallotDbName } from '@/lib/env';

/**
 * Physically separate Secret Ballot document stored in DB 2 (MongoDB).
 * HARD PRIVACY INVARIANT: Never store ip, voterId, voterName, userAgent,
 * duplicateHash, or exact unbucketed timestamps in BallotDocument.
 * Uses a random UUID v4 string `_id` instead of MongoDB ObjectId to avoid
 * embedding a 1-second creation timestamp in `_id`.
 */
export interface BallotDocument {
  _id: string;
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
 * Uses a random UUID v4 string `_id` instead of MongoDB ObjectId to avoid
 * embedding a 1-second creation timestamp in `_id`.
 */
export interface AnonymousCommentDocument {
  _id: string;
  roomSlug: string;
  commentText: string;
  isApproved: boolean;
  bucketedAt: Date;
}

export function createBallotDocument(
  input: Omit<BallotDocument, '_id' | 'bucketedAt'>,
  now: Date = new Date()
): BallotDocument {
  return {
    _id: crypto.randomUUID(),
    roomSlug: input.roomSlug,
    choices: input.choices,
    ...(input.writeInText !== undefined ? { writeInText: input.writeInText } : {}),
    receiptHash: input.receiptHash,
    bucketedAt: bucketTimestamp(now),
  };
}

export function createAnonymousCommentDocument(
  input: Omit<AnonymousCommentDocument, '_id' | 'bucketedAt'>,
  now: Date = new Date()
): AnonymousCommentDocument {
  return {
    _id: crypto.randomUUID(),
    roomSlug: input.roomSlug,
    commentText: input.commentText,
    isApproved: input.isApproved,
    bucketedAt: bucketTimestamp(now),
  };
}

declare global {
  var __voteboxBallotClientPromise: Promise<MongoClient> | undefined;
  var __voteboxBallotIndexesEnsured: boolean | undefined;
}

async function getBallotClient(): Promise<MongoClient> {
  if (globalThis.__voteboxBallotClientPromise) {
    return globalThis.__voteboxBallotClientPromise;
  }

  const uri = getBallotDatabaseUri();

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
  return client.db(getBallotDbName());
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
