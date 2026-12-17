import * as migration_20261210_134149_initial from './20261210_134149_initial';
import * as migration_20261213_094555_user_roles from './20261213_094555_user_roles';
import * as migration_20261213_193016_media_storage from './20261213_193016_media_storage';
import * as migration_20261214_083416_pages from './20261214_083416_pages';
import * as migration_20261217_122845_activity_log_photo_size from './20261217_122845_activity_log_photo_size';
import * as migration_20261217_124132_more_page_sections from './20261217_124132_more_page_sections';

export const migrations = [
  {
    up: migration_20261210_134149_initial.up,
    down: migration_20261210_134149_initial.down,
    name: '20261210_134149_initial',
  },
  {
    up: migration_20261213_094555_user_roles.up,
    down: migration_20261213_094555_user_roles.down,
    name: '20261213_094555_user_roles',
  },
  {
    up: migration_20261213_193016_media_storage.up,
    down: migration_20261213_193016_media_storage.down,
    name: '20261213_193016_media_storage',
  },
  {
    up: migration_20261214_083416_pages.up,
    down: migration_20261214_083416_pages.down,
    name: '20261214_083416_pages',
  },
  {
    up: migration_20261217_122845_activity_log_photo_size.up,
    down: migration_20261217_122845_activity_log_photo_size.down,
    name: '20261217_122845_activity_log_photo_size',
  },
  {
    up: migration_20261217_124132_more_page_sections.up,
    down: migration_20261217_124132_more_page_sections.down,
    name: '20261217_124132_more_page_sections',
  },
];
