import * as migration_20261210_134149_initial from './20261210_134149_initial';
import * as migration_20261213_094555_user_roles from './20261213_094555_user_roles';

export const migrations = [
  {
    up: migration_20261210_134149_initial.up,
    down: migration_20261210_134149_initial.down,
    name: '20261210_134149_initial',
  },
  {
    up: migration_20261213_094555_user_roles.up,
    down: migration_20261213_094555_user_roles.down,
    name: '20261213_094555_user_roles'
  },
];
