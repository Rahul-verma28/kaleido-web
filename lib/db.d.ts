import type { DatabaseSync } from 'node:sqlite';

export const DATA_DIR: string;
export function getDb(): DatabaseSync;
export function openDb(): DatabaseSync;
export function reindex(db: DatabaseSync, w: Record<string, unknown>): void;
