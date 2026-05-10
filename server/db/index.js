const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');

const dbPath = path.join(__dirname, 'traveloop.sqlite');
const db = new sqlite3.Database(dbPath);

// Initialize schema if empty
const initSchema = () => {
  const schemaSql = fs.readFileSync(path.join(__dirname, 'sqlite-schema.sql'), 'utf8');
  db.exec(schemaSql, (err) => {
    if (err) console.error('Failed to initialize sqlite schema:', err);
  });
};
initSchema();

const pool = {
  query: async (text, params = []) => {
    return new Promise((resolve, reject) => {
      // 1. Convert $1, $2, etc to ?
      let sqliteText = text.replace(/\$\d+/g, '?');

      // 2. Inject UUIDs for inserts since sqlite doesn't natively do gen_random_uuid() inline
      // Find "insert into table (col1, col2) values (?, ?)" without id
      if (/insert into \w+\s*\(/i.test(sqliteText) && !/insert into \w+\s*\(id/i.test(sqliteText)) {
        sqliteText = sqliteText.replace(/insert into\s+(\w+)\s*\((.*?)\)\s*values\s*\((.*?)\)/is, (match, table, cols, vals) => {
          return `insert into ${table} (id, ${cols}) values ('${crypto.randomUUID()}', ${vals})`;
        });
      }

      // 3. PostgreSQL ON CONFLICT (col) DO NOTHING -> SQLite ON CONFLICT (col) DO NOTHING
      // SQLite supports this!

      // 4. Booleans: Postgres TRUE/FALSE are boolean, SQLite stores 1/0.
      const sqliteParams = params.map(p => {
        if (typeof p === 'boolean') return p ? 1 : 0;
        return p;
      });

      db.all(sqliteText, sqliteParams, function(err, rows) {
        if (err) {
          console.error('SQLite Error:', err, 'Query:', sqliteText);
          // Map unique constraint error
          if (err.message.includes('UNIQUE constraint failed: users.email')) {
            err.code = '23505'; // Postgres unique violation code
          }
          return reject(err);
        }

        // 5. Convert 1/0 back to boolean for SQLite boolean fields
        const mappedRows = rows?.map(r => {
          if (r.is_public !== undefined) r.is_public = Boolean(r.is_public);
          if (r.packed !== undefined) r.packed = Boolean(r.packed);
          return r;
        }) || [];

        resolve({ rows: mappedRows, rowCount: mappedRows.length || this.changes });
      });
    });
  }
};

module.exports = { pool, db };
