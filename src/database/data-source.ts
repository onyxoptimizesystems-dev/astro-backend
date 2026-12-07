import 'reflect-metadata';
import 'dotenv/config';
import { DataSource } from 'typeorm';
import { buildDataSourceOptions } from '../config/database.config';

/** Used by the TypeORM CLI (migrations) and seed scripts — not by the Nest app. */
export default new DataSource(buildDataSourceOptions());
