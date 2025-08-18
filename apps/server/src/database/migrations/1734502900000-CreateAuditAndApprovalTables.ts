import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAuditAndApprovalTables1734502900000 implements MigrationInterface {
  name = 'CreateAuditAndApprovalTables1734502900000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create Audit Logs table
    await queryRunner.query(`
      CREATE TABLE \`audit_logs\` (
        \`id\` varchar(36) NOT NULL,
        \`module\` varchar(50) NOT NULL,
        \`action\` varchar(50) NOT NULL,
        \`recordId\` varchar(36) NOT NULL,
        \`recordType\` varchar(100) NULL,
        \`oldData\` json NULL,
        \`newData\` json NULL,
        \`description\` varchar(255) NULL,
        \`ipAddress\` varchar(45) NULL,
        \`userAgent\` varchar(255) NULL,
        \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`userId\` varchar(36) NOT NULL,
        INDEX \`IDX_AUDIT_MODULE_RECORD\` (\`module\`, \`recordId\`),
        INDEX \`IDX_AUDIT_USER_DATE\` (\`userId\`, \`createdAt\`),
        INDEX \`IDX_AUDIT_DATE\` (\`createdAt\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Create Approvals table
    await queryRunner.query(`
      CREATE TABLE \`approvals\` (
        \`id\` varchar(36) NOT NULL,
        \`module\` varchar(50) NOT NULL,
        \`recordId\` varchar(36) NOT NULL,
        \`recordType\` varchar(100) NULL,
        \`step\` int NOT NULL,
        \`stepName\` varchar(100) NULL,
        \`approverId\` varchar(36) NOT NULL,
        \`status\` enum('draft', 'submitted', 'in_review', 'approved', 'rejected', 'locked') NOT NULL DEFAULT 'submitted',
        \`comments\` text NULL,
        \`metadata\` json NULL,
        \`actedAt\` datetime NULL,
        \`dueDate\` datetime NULL,
        \`isRequired\` tinyint NOT NULL DEFAULT 0,
        \`canDelegate\` tinyint NOT NULL DEFAULT 0,
        \`delegatedTo\` varchar(36) NULL,
        \`delegatedAt\` datetime NULL,
        \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`createdBy\` varchar(36) NULL,
        INDEX \`IDX_APPROVAL_MODULE_RECORD\` (\`module\`, \`recordId\`),
        INDEX \`IDX_APPROVAL_APPROVER\` (\`approverId\`),
        INDEX \`IDX_APPROVAL_STATUS\` (\`status\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Add Foreign Key Constraints
    await queryRunner.query(`
      ALTER TABLE \`audit_logs\` 
      ADD CONSTRAINT \`FK_AUDIT_LOG_USER\` FOREIGN KEY (\`userId\`) REFERENCES \`users\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE \`approvals\` 
      ADD CONSTRAINT \`FK_APPROVAL_APPROVER\` FOREIGN KEY (\`approverId\`) REFERENCES \`users\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE \`approvals\` 
      ADD CONSTRAINT \`FK_APPROVAL_DELEGATE\` FOREIGN KEY (\`delegatedTo\`) REFERENCES \`users\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`approvals\` DROP FOREIGN KEY \`FK_APPROVAL_DELEGATE\``);
    await queryRunner.query(`ALTER TABLE \`approvals\` DROP FOREIGN KEY \`FK_APPROVAL_APPROVER\``);
    await queryRunner.query(`ALTER TABLE \`audit_logs\` DROP FOREIGN KEY \`FK_AUDIT_LOG_USER\``);
    await queryRunner.query(`DROP TABLE \`approvals\``);
    await queryRunner.query(`DROP TABLE \`audit_logs\``);
  }
}
