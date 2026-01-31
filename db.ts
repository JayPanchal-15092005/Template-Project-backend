import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false, // <--- This is the key fix for Neon
  },
});

// Listener to catch errors globally to prevent crashing
pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

// Test the connection
pool.connect()
  .then((client) => {
    console.log('✅ Connected to Neon Database via PG');
    client.release(); // Important: Release the client back to the pool
  })
  .catch((err) => {
    console.error('❌ Connection error', err.stack);
  });

export default pool;