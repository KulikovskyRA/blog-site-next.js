#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/5f5f85067b2a3bdb54e6df9be0dba54326b1234c090b6020e1a1c9562d16988d/contract';
import startContract from '../../snapshots/5f5f85067b2a3bdb54e6df9be0dba54326b1234c090b6020e1a1c9562d16988d/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/d7ab3107e6e6738d50006adcda0eb9deb28d0f27ac2ddff39087c5c50d4828a1/contract';
import endContract from '../../snapshots/d7ab3107e6e6738d50006adcda0eb9deb28d0f27ac2ddff39087c5c50d4828a1/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'User',
        columns: [
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('login', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('passwordHash', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addColumn({
        schema: 'public',
        table: 'Post',
        column: col('authorId', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
      }),
      this.addUnique({
        schema: 'public',
        table: 'User',
        constraint: 'User_login_key',
        columns: ['login'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Post',
        index: 'Post_authorId_idx_e47547ed',
        columns: ['authorId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Post',
        foreignKey: {
          name: 'Post_authorId_fkey',
          columns: ['authorId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
