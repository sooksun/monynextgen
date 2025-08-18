import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const configService = new ConfigService();

const AppDataSource = new DataSource({
  type: 'mysql',
  host: configService.get('DATABASE_HOST', 'localhost'),
  port: parseInt(configService.get('DATABASE_PORT', '3306')),
  username: configService.get('DATABASE_USERNAME', 'root'),
  password: configService.get('DATABASE_PASSWORD', ''),
  database: configService.get('DATABASE_NAME', 'monynextgen'),
  charset: 'utf8mb4',
  timezone: '+07:00', // Thailand timezone
  synchronize: false, // Use migrations instead
  logging: configService.get('NODE_ENV') === 'development',
  entities: [
    __dirname + '/../**/*.entity{.ts,.js}',
  ],
  migrations: [
    __dirname + '/migrations/*{.ts,.js}',
  ],
  subscribers: [
    __dirname + '/subscribers/*{.ts,.js}',
  ],
});

export default AppDataSource;