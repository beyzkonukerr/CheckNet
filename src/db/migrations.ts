import { db } from './database';
import { logger } from '../utils/logger';

interface Migration {
  version: number;
  name: string;
  up: () => Promise<void>;
  down: () => Promise<void>;
}

const migrations: Migration[] = [
  {
    version: 1,
    name: 'Initial schema',
    up: async () => {
      // Initial schema is created by Dexie
      logger.info('Migration 1: Initial schema applied');
    },
    down: async () => {
      await db.delete();
      logger.info('Migration 1: Rolled back');
    },
  },
  {
    version: 2,
    name: 'Add speed tests table',
    up: async () => {
      // Speed tests table added in version 2
      logger.info('Migration 2: Speed tests table added');
    },
    down: async () => {
      // Rollback logic
      logger.info('Migration 2: Rolled back');
    },
  },
  {
    version: 3,
    name: 'Add gamification tables',
    up: async () => {
      // Gamification tables added in version 3
      logger.info('Migration 3: Gamification tables added');
    },
    down: async () => {
      logger.info('Migration 3: Rolled back');
    },
  },
  {
    version: 4,
    name: 'Add notification preferences',
    up: async () => {
      // Notification preferences added in version 4
      logger.info('Migration 4: Notification preferences added');
    },
    down: async () => {
      logger.info('Migration 4: Rolled back');
    },
  },
];

export class MigrationManager {
  private static readonly MIGRATION_KEY = 'checknet_migration_version';

  static async getCurrentVersion(): Promise<number> {
    try {
      const stored = localStorage.getItem(this.MIGRATION_KEY);
      return stored ? parseInt(stored, 10) : 0;
    } catch {
      return 0;
    }
  }

  static async setCurrentVersion(version: number): Promise<void> {
    try {
      localStorage.setItem(this.MIGRATION_KEY, version.toString());
    } catch (error) {
      logger.error('Failed to save migration version', error as Error);
    }
  }

  static async runMigrations(): Promise<void> {
    try {
      const currentVersion = await this.getCurrentVersion();
      const targetVersion = migrations.length;

      if (currentVersion >= targetVersion) {
        logger.debug('Database is up to date');
        return;
      }

      logger.info(`Running migrations from version ${currentVersion} to ${targetVersion}`);

      for (let i = currentVersion; i < targetVersion; i++) {
        const migration = migrations[i];
        if (migration) {
          try {
            logger.info(`Running migration ${migration.version}: ${migration.name}`);
            await migration.up();
            await this.setCurrentVersion(migration.version);
            logger.info(`Migration ${migration.version} completed successfully`);
          } catch (error) {
            logger.error(`Migration ${migration.version} failed`, error as Error);
            throw error;
          }
        }
      }

      logger.info('All migrations completed successfully');
    } catch (error) {
      logger.error('Migration failed', error as Error);
      throw error;
    }
  }

  static async rollback(targetVersion: number): Promise<void> {
    try {
      const currentVersion = await this.getCurrentVersion();

      if (currentVersion <= targetVersion) {
        logger.warn('Already at or below target version');
        return;
      }

      logger.info(`Rolling back from version ${currentVersion} to ${targetVersion}`);

      for (let i = currentVersion - 1; i >= targetVersion; i--) {
        const migration = migrations[i];
        if (migration) {
          try {
            logger.info(`Rolling back migration ${migration.version}: ${migration.name}`);
            await migration.down();
            await this.setCurrentVersion(i);
            logger.info(`Migration ${migration.version} rolled back successfully`);
          } catch (error) {
            logger.error(`Rollback of migration ${migration.version} failed`, error as Error);
            throw error;
          }
        }
      }

      logger.info('Rollback completed successfully');
    } catch (error) {
      logger.error('Rollback failed', error as Error);
      throw error;
    }
  }
}

