require("dotenv").config();
const { Pool } = require("pg");

const url = process.env.DATABASE_URL || "";
const pool = new Pool({
  connectionString: url,
  ssl: url.includes("localhost") ? false : { rejectUnauthorized: false },
});

pool.query(`
  CREATE TABLE IF NOT EXISTS records (
    id SERIAL PRIMARY KEY,
    title VARCHAR(80) NOT NULL,
    category VARCHAR(40) NOT NULL,
    description VARCHAR(300) NOT NULL,
    status VARCHAR(20) NOT NULL
      CHECK (status IN ('Pending','In progress','Completed'))
  )
`)
.then(() => pool.query("SELECT COUNT(*) FROM records"))
.then(r => {
  if (Number(r.rows[0].count) > 0) return;
  return pool.query(`
    INSERT INTO records (title, category, description, status) VALUES
    ('Laptop will not start','Hardware','Office laptop shows a black screen.','Pending'),
    ('Wi-Fi keeps dropping','Network','Wi-Fi disconnects often in Lab 2.','In progress'),
    ('Printer offline','Hardware','Printer in the office shows offline.','Pending'),
    ('Password reset','Account','Staff member cannot log in to email.','Completed'),
    ('Software install','Software','Need Office installed on a new PC.','Pending'),
    ('Slow computer','Hardware','Desktop takes ten minutes to boot.','In progress'),
    ('Email not syncing','Software','Phone email stopped syncing.','Pending'),
    ('Projector no signal','Hardware','Projector in Room A3 shows no signal.','Completed')
  `);
})
.catch(e => console.error("Table setup failed:", e));

module.exports = pool;