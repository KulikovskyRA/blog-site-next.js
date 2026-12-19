#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/524df3d7295a77f0fb4e6de8251d53fb7417791cd692999b5d774679c2dabe94/contract';
import endContract from '../../snapshots/524df3d7295a77f0fb4e6de8251d53fb7417791cd692999b5d774679c2dabe94/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/d7ab3107e6e6738d50006adcda0eb9deb28d0f27ac2ddff39087c5c50d4828a1/contract';
import startContract from '../../snapshots/d7ab3107e6e6738d50006adcda0eb9deb28d0f27ac2ddff39087c5c50d4828a1/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'Session',
        columns: [
          col('expiresAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('tokenHash', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('userId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['tokenHash'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Session',
        index: 'Session_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Session',
        foreignKey: {
          name: 'Session_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
