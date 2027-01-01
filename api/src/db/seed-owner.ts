/**
 * Seed script to create the initial owner account.
 * Update the email, name, and password below before running.
 *
 * Usage: npx tsx src/db/seed-owner.ts
 */
import 'dotenv/config';
import crypto from 'crypto';
import bcrypt from 'bcrypt';
import { pool } from './pool';

async function seedOwner() {
  const email = process.env.OWNER_EMAIL ?? 'owner@example.com';
  const name = process.env.OWNER_NAME ?? 'Property Owner';
  const password = process.env.OWNER_PASSWORD ?? 'ChangeMe123!';

  // Check if user already exists
  const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rows.length > 0) {
    console.log(`User ${email} already exists (id: ${existing.rows[0].id})`);
    console.log('Updating role to owner...');
    await pool.query('UPDATE users SET role = $1 WHERE email = $2', ['owner', email]);
    console.log('Done. User is now an owner.');
    await pool.end();
    process.exit(0);
  }

  // Create the user and its Better Auth credential row directly
  // (self sign-up is disabled, so auth.api.signUpEmail is refused).
  console.log(`Creating owner account for ${email}...`);
  try {
    const userId = crypto.randomUUID();
    const passwordHash = await bcrypt.hash(password, 12);
    await pool.query(
      `INSERT INTO users (id, email, name, role, active, email_verified, created_at, updated_at)
       VALUES ($1, $2, $3, 'owner', true, false, now(), now())`,
      [userId, email, name]
    );
    await pool.query(
      `INSERT INTO account (id, user_id, account_id, provider_id, password, created_at, updated_at)
       VALUES ($1, $2, $3, 'credential', $4, now(), now())`,
      [crypto.randomUUID(), userId, userId, passwordHash]
    );

    console.log('Owner account created successfully!');
    console.log(`  Email: ${email}`);
    console.log(`  Name: ${name}`);
    console.log(`  Password: ${password}`);
    console.log(`  User ID: ${userId}`);
    console.log('\n⚠️  Change the password after first login!\n  Tip: set OWNER_EMAIL, OWNER_NAME, OWNER_PASSWORD in your .env to customise.');
  } catch (err) {
    console.error('Error creating owner:', err);
  }

  await pool.end();
  process.exit(0);
}

seedOwner();
