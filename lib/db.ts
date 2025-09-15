import { Pool } from 'pg';

// Create a connection pool
const pool = new Pool({
  host: 'localhost',
  database: 'todoapp',
  user: 'user1',
  password: 'password1',
  port: 5432,
  max: 10, // maximum number of clients in the pool
  idleTimeoutMillis: 30000,
});

export default pool;
