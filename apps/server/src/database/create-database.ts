import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function createDatabase() {
  // Connect without specifying database
  const tempDataSource = new DataSource({
    type: 'mysql',
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || '3306'),
    username: process.env.DATABASE_USERNAME || 'root',
    password: process.env.DATABASE_PASSWORD || '',
    charset: 'utf8mb4',
    timezone: '+07:00',
  });

  try {
    await tempDataSource.initialize();
    console.log('🔌 Connected to MySQL server');

    // Create database if not exists
    const databaseName = process.env.DATABASE_NAME || 'monynextgen';
    await tempDataSource.query(`CREATE DATABASE IF NOT EXISTS \`${databaseName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log(`✅ Database '${databaseName}' created successfully`);

  } catch (error) {
    console.error('❌ Error creating database:', error);
    throw error;
  } finally {
    await tempDataSource.destroy();
  }
}

createDatabase().catch(console.error);
