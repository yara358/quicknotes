import { Pool } from 'pg';
import dotenv from 'dotenv';


dotenv.config();


export const pool = new Pool({
  host: process.env.POSTGRES_HOST,
  // Use a default port if the env var is missing, ensuring safe parsing
  port: parseInt(process.env.POSTGRES_PORT || '5432', 10), 
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DB,
});


export async function migrate() {
    console.log("Running database schema migration...");
    
    // We use the pool to execute the migration queries
    try {
        // You can run multiple statements in one query string
        await pool.query(`
            -- Create the 'users' table
            CREATE TABLE IF NOT EXISTS users (
              id SERIAL PRIMARY KEY,
              email TEXT UNIQUE NOT NULL,
              password_hash TEXT NOT NULL,
              created_at TIMESTAMP DEFAULT NOW()
            );
            
            -- Create the 'notes' table
            CREATE TABLE IF NOT EXISTS notes (
              id SERIAL PRIMARY KEY,
              user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
              title TEXT NOT NULL,
              content TEXT NOT NULL,
              tags TEXT[] DEFAULT '{}',
              created_at TIMESTAMP DEFAULT NOW(),
              updated_at TIMESTAMP DEFAULT NOW()
            );
        `);
        console.log("✅ Migration completed successfully.");
    } catch (err) {
        console.error('❌ MIGRATION FAILED!', err);
        throw err;
    } finally {
        // CRITICAL: Close the pool connection after migration is done.
        // The 'migrator' container exits immediately after this, 
        // ensuring it doesn't leave an open connection.
        await pool.end();
    }
}

// =========================================================
// 3. Execution Control (The Fix for the Race Condition)
// =========================================================
// This checks if the file is being executed directly (as the main module).
// This only happens when the 'migrator' service runs 'node dist/modules/db.js'.
if (require.main === module) {
  migrate().catch(err => {
    // Log the error and exit with a non-zero code to signal failure to Docker Compose.
    console.error('FATAL: Migrator process exiting with error.', err);
    process.exit(1);
  });
}
