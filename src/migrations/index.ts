import * as migration_20261017_015000_initial_d1 from './20261017_015000_initial_d1';
import * as migration_20261019_164208_editorial_publication from './20261019_164208_editorial_publication';
import * as migration_20261019_192233_standalone_intake from './20261019_192233_standalone_intake';

export const migrations = [
  {
    up: migration_20261017_015000_initial_d1.up,
    down: migration_20261017_015000_initial_d1.down,
    name: '20261017_015000_initial_d1',
  },
  {
    up: migration_20261019_164208_editorial_publication.up,
    down: migration_20261019_164208_editorial_publication.down,
    name: '20261019_164208_editorial_publication',
  },
  {
    up: migration_20261019_192233_standalone_intake.up,
    down: migration_20261019_192233_standalone_intake.down,
    name: '20261019_192233_standalone_intake'
  },
];
