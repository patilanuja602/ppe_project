import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import bcrypt from 'bcryptjs';

const dbPath = path.resolve(process.cwd(), 'ppe_system.db');
const db = new Database(dbPath);

export function initDb() {
  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS companies (
      company_id TEXT PRIMARY KEY,
      name TEXT,
      subscription TEXT,
      max_cameras INTEGER,
      escalation_timeout_minutes INTEGER DEFAULT 5
    );

    CREATE TABLE IF NOT EXISTS cameras (
      cam_id TEXT PRIMARY KEY,
      company_id TEXT,
      video_path TEXT,
      zone_polygon TEXT,
      location_name TEXT,
      active INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS users (
      user_id TEXT PRIMARY KEY,
      company_id TEXT,
      role TEXT,
      email TEXT UNIQUE,
      password_hash TEXT
    );

    CREATE TABLE IF NOT EXISTS monitoring_sessions (
      session_id TEXT PRIMARY KEY,
      company_id TEXT,
      mode TEXT,
      triggered_by TEXT,
      started_at TEXT,
      ended_at TEXT,
      selected_cameras TEXT,
      selected_classes TEXT
    );

    CREATE TABLE IF NOT EXISTS alerts (
      alert_id TEXT PRIMARY KEY,
      event_id TEXT,
      company_id TEXT,
      camera_id TEXT,
      zone_id TEXT,
      violation_type TEXT,
      track_id INTEGER,
      snapshot_path TEXT,
      status TEXT DEFAULT 'PENDING',
      created_at TEXT,
      manager_notified_at TEXT,
      manager_action TEXT,
      manager_action_at TEXT,
      escalated INTEGER DEFAULT 0,
      escalated_at TEXT,
      resolved INTEGER DEFAULT 0,
      resolved_by TEXT,
      resolved_at TEXT
    );
  `);

  // Seed demo data
  const companyCount = db.prepare('SELECT COUNT(*) as count FROM companies').get() as { count: number };
  if (companyCount.count === 0) {
    console.log('Seeding demo data...');
    
    db.prepare(`
      INSERT INTO companies (company_id, name, subscription, max_cameras)
      VALUES (?, ?, ?, ?)
    `).run('factory_demo', 'ABC Manufacturing', 'active', 5);

    const defaultZone = JSON.stringify([[0,0], [1280,0], [1280,720], [0,720]]);
    const insertCam = db.prepare(`
      INSERT INTO cameras (cam_id, company_id, video_path, zone_polygon, location_name, active)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    insertCam.run('cam_01', 'factory_demo', 'videos/cam_01.mp4', defaultZone, 'Main Entrance', 1);
    insertCam.run('cam_02', 'factory_demo', 'videos/cam_02.mp4', defaultZone, 'Loading Dock', 1);
    insertCam.run('cam_03', 'factory_demo', 'videos/cam_03.mp4', defaultZone, 'Assembly Line', 1);

    const insertUser = db.prepare(`
      INSERT INTO users (user_id, company_id, role, email, password_hash)
      VALUES (?, ?, ?, ?, ?)
    `);

    insertUser.run('u1', 'factory_demo', 'manager', 'manager@abc.com', bcrypt.hashSync('manager123', 10));
    insertUser.run('u2', 'factory_demo', 'supervisor', 'supervisor@abc.com', bcrypt.hashSync('supervisor123', 10));
    
    console.log('Demo data seeded successfully.');
  }

  // Create evidence directory
  const evidenceDir = path.resolve(process.cwd(), 'evidence');
  if (!fs.existsSync(evidenceDir)) {
    fs.mkdirSync(evidenceDir);
  }

  const videosDir = path.resolve(process.cwd(), 'videos');
  if (!fs.existsSync(videosDir)) {
    fs.mkdirSync(videosDir);
  }
}

export default db;
