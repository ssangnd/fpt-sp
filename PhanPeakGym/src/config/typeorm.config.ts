import { DataSource, DataSourceOptions } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { config } from 'dotenv';

config();

const configService = new ConfigService();

const isProduction = configService.get('NODE_ENV') === 'production';

export const typeormConfig: DataSourceOptions = {
  type: 'postgres',
  host: configService.get('DB_HOST', 'localhost'),
  port: configService.get('DB_PORT', 5432),
  username: configService.get('DB_USERNAME', 'admin'),
  password: configService.get('DB_PASSWORD', '123456'),
  database: configService.get('DB_NAME', isProduction ? 'gym_prod' : 'gym_dev'),
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/../migrations/*{.ts,.js}'],
  synchronize: false, // Disabled - use migrations instead to avoid constraint conflicts
  logging: !isProduction, // Logging enabled in dev only
  ssl: isProduction ? { rejectUnauthorized: false } : false,
};

export default new DataSource(typeormConfig);

