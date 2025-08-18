import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateInitialTables1734502800000 implements MigrationInterface {
  name = 'CreateInitialTables1734502800000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create Users table
    await queryRunner.query(`
      CREATE TABLE \`users\` (
        \`id\` varchar(36) NOT NULL,
        \`username\` varchar(100) NOT NULL,
        \`password\` varchar(255) NOT NULL,
        \`firstName\` varchar(100) NOT NULL,
        \`lastName\` varchar(100) NOT NULL,
        \`email\` varchar(150) NOT NULL,
        \`phone\` varchar(20) NULL,
        \`position\` varchar(100) NULL,
        \`department\` varchar(100) NULL,
        \`primaryRole\` enum('director', 'policy_planner', 'project_owner', 'procurement_officer', 'finance_officer', 'internal_auditor', 'inventory_officer') NOT NULL DEFAULT 'project_owner',
        \`isActive\` tinyint NOT NULL DEFAULT 1,
        \`lastLoginAt\` datetime NULL,
        \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        \`createdBy\` varchar(36) NULL,
        \`updatedBy\` varchar(36) NULL,
        UNIQUE INDEX \`IDX_USER_USERNAME\` (\`username\`),
        UNIQUE INDEX \`IDX_USER_EMAIL\` (\`email\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Create Roles table
    await queryRunner.query(`
      CREATE TABLE \`roles\` (
        \`id\` varchar(36) NOT NULL,
        \`name\` varchar(50) NOT NULL,
        \`displayName\` varchar(100) NOT NULL,
        \`description\` varchar(255) NULL,
        \`isActive\` tinyint NOT NULL DEFAULT 1,
        \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        \`createdBy\` varchar(36) NULL,
        \`updatedBy\` varchar(36) NULL,
        UNIQUE INDEX \`IDX_ROLE_NAME\` (\`name\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Create Permissions table
    await queryRunner.query(`
      CREATE TABLE \`permissions\` (
        \`id\` varchar(36) NOT NULL,
        \`name\` varchar(50) NOT NULL,
        \`displayName\` varchar(100) NOT NULL,
        \`description\` varchar(255) NULL,
        \`module\` varchar(50) NOT NULL,
        \`action\` varchar(50) NOT NULL,
        \`resource\` varchar(50) NULL,
        \`isActive\` tinyint NOT NULL DEFAULT 1,
        \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        \`createdBy\` varchar(36) NULL,
        \`updatedBy\` varchar(36) NULL,
        UNIQUE INDEX \`IDX_PERMISSION_NAME\` (\`name\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Create junction tables
    await queryRunner.query(`
      CREATE TABLE \`user_roles\` (
        \`userId\` varchar(36) NOT NULL,
        \`roleId\` varchar(36) NOT NULL,
        INDEX \`IDX_USER_ROLES_USER\` (\`userId\`),
        INDEX \`IDX_USER_ROLES_ROLE\` (\`roleId\`),
        PRIMARY KEY (\`userId\`, \`roleId\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await queryRunner.query(`
      CREATE TABLE \`role_permissions\` (
        \`roleId\` varchar(36) NOT NULL,
        \`permissionId\` varchar(36) NOT NULL,
        INDEX \`IDX_ROLE_PERMISSIONS_ROLE\` (\`roleId\`),
        INDEX \`IDX_ROLE_PERMISSIONS_PERMISSION\` (\`permissionId\`),
        PRIMARY KEY (\`roleId\`, \`permissionId\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Create Fiscal Years table
    await queryRunner.query(`
      CREATE TABLE \`fiscal_years\` (
        \`id\` varchar(36) NOT NULL,
        \`year\` year NOT NULL,
        \`name\` varchar(100) NOT NULL,
        \`startDate\` date NOT NULL,
        \`endDate\` date NOT NULL,
        \`carryOverAmount\` decimal(15,2) NOT NULL DEFAULT '0.00',
        \`status\` enum('draft', 'submitted', 'in_review', 'approved', 'rejected', 'locked') NOT NULL DEFAULT 'draft',
        \`isLocked\` tinyint NOT NULL DEFAULT 0,
        \`isActive\` tinyint NOT NULL DEFAULT 1,
        \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        \`createdBy\` varchar(36) NULL,
        \`updatedBy\` varchar(36) NULL,
        UNIQUE INDEX \`IDX_FISCAL_YEAR\` (\`year\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Create Budget Heads table
    await queryRunner.query(`
      CREATE TABLE \`budget_heads\` (
        \`id\` varchar(36) NOT NULL,
        \`code\` varchar(20) NOT NULL,
        \`name\` varchar(255) NOT NULL,
        \`description\` varchar(500) NULL,
        \`ratePerStudent\` decimal(10,2) NOT NULL DEFAULT '0.00',
        \`category\` varchar(50) NULL,
        \`isActive\` tinyint NOT NULL DEFAULT 1,
        \`sortOrder\` int NOT NULL DEFAULT 0,
        \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        \`createdBy\` varchar(36) NULL,
        \`updatedBy\` varchar(36) NULL,
        \`fiscalYearId\` varchar(36) NOT NULL,
        INDEX \`IDX_BUDGET_HEAD_FISCAL_YEAR\` (\`fiscalYearId\`),
        UNIQUE INDEX \`IDX_BUDGET_HEAD_CODE_YEAR\` (\`fiscalYearId\`, \`code\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Add Foreign Key Constraints
    await queryRunner.query(`
      ALTER TABLE \`user_roles\` 
      ADD CONSTRAINT \`FK_USER_ROLES_USER\` FOREIGN KEY (\`userId\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE \`user_roles\` 
      ADD CONSTRAINT \`FK_USER_ROLES_ROLE\` FOREIGN KEY (\`roleId\`) REFERENCES \`roles\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE \`role_permissions\` 
      ADD CONSTRAINT \`FK_ROLE_PERMISSIONS_ROLE\` FOREIGN KEY (\`roleId\`) REFERENCES \`roles\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE \`role_permissions\` 
      ADD CONSTRAINT \`FK_ROLE_PERMISSIONS_PERMISSION\` FOREIGN KEY (\`permissionId\`) REFERENCES \`permissions\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE \`budget_heads\` 
      ADD CONSTRAINT \`FK_BUDGET_HEAD_FISCAL_YEAR\` FOREIGN KEY (\`fiscalYearId\`) REFERENCES \`fiscal_years\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`budget_heads\` DROP FOREIGN KEY \`FK_BUDGET_HEAD_FISCAL_YEAR\``);
    await queryRunner.query(`ALTER TABLE \`role_permissions\` DROP FOREIGN KEY \`FK_ROLE_PERMISSIONS_PERMISSION\``);
    await queryRunner.query(`ALTER TABLE \`role_permissions\` DROP FOREIGN KEY \`FK_ROLE_PERMISSIONS_ROLE\``);
    await queryRunner.query(`ALTER TABLE \`user_roles\` DROP FOREIGN KEY \`FK_USER_ROLES_ROLE\``);
    await queryRunner.query(`ALTER TABLE \`user_roles\` DROP FOREIGN KEY \`FK_USER_ROLES_USER\``);
    await queryRunner.query(`DROP TABLE \`budget_heads\``);
    await queryRunner.query(`DROP TABLE \`fiscal_years\``);
    await queryRunner.query(`DROP TABLE \`role_permissions\``);
    await queryRunner.query(`DROP TABLE \`user_roles\``);
    await queryRunner.query(`DROP TABLE \`permissions\``);
    await queryRunner.query(`DROP TABLE \`roles\``);
    await queryRunner.query(`DROP TABLE \`users\``);
  }
}
