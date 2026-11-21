import type { DatabaseSync } from 'node:sqlite';

export const DATA_DIR: string;
export const DB_PATH: string;
export const SNAPSHOT_PATH: string;
export const ON_SERVERLESS: boolean;
export const READ_ONLY: boolean;
export function getDb(): DatabaseSync;
export function openDb(): DatabaseSync;
export function reindex(db: DatabaseSync, w: Record<string, unknown>): void;
