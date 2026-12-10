import * as migration_20261210_134149_initial from './20261210_134149_initial';

export const migrations = [
  {
    up: migration_20261210_134149_initial.up,
    down: migration_20261210_134149_initial.down,
    name: '20261210_134149_initial'
  },
];
