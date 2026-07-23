const express = require('express');
const mysql = require('mysql2/promise');
const path = require('node:path');
const fs = require('node:fs');

const app = express();
app.disable('x-powered-by');
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

const dbConfig = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
};

// OWASP Top 10 2024, Proactive Control C7: Secure Digital Identities
// Level 1 password requirements (no MFA required):
// - minimum 10 characters (since MFA is not enforced)
// - block common/leaked passwords
async function isCommonPassword(password) {
  const [rows] = await (await mysql.createConnection(dbConfig))
    .execute('SELECT 1 FROM common_passwords WHERE password = ? LIMIT 1', [password.toLowerCase()]);
  return rows.length > 0;
}

function meetsLengthRequirement(password) {
  return typeof password === 'string' && password.length >= 10;
}

app.get('/', (req, res) => {
  res.send(`
    <h1>Login / Create Account</h1>
    <form method="POST" action="/" id="loginForm">
      <label>Username: <input type="text" name="username" id="username" required></label><br><br>
      <label>Password: <input type="password" name="password" id="password" required></label><br><br>
      <button type="submit">Login</button>
    </form>
    <p id="error" style="color:red;"></p>

    <script>
      // FRONTEND validation - OWASP C7 Level 1 password requirement (min 10 chars)
      document.getElementById('loginForm').addEventListener('submit', function (e) {
        const password = document.getElementById('password').value;
        if (password.length < 10) {
          e.preventDefault();
          document.getElementById('error').textContent =
            'Password must be at least 10 characters long.';
        }
      });
    </script>
  `);
});

app.post('/', async (req, res) => {
  const { username, password } = req.body;

  // BACKEND validation - OWASP C7 Level 1 password requirement
  if (!meetsLengthRequirement(password)) {
    return res.send('<h1>Login / Create Account</h1><p style="color:red;">Password must be at least 10 characters.</p><a href="/">Back</a>');
  }

  if (await isCommonPassword(password)) {
    return res.send('<h1>Login / Create Account</h1><p style="color:red;">This password is too common. Choose another.</p><a href="/">Back</a>');
  }

  // Passed validation - log username + creation time only (never the password)
  const conn = await mysql.createConnection(dbConfig);
  await conn.execute(
    'CREATE TABLE IF NOT EXISTS `2403318` (id INT AUTO_INCREMENT PRIMARY KEY, username VARCHAR(255), created_at DATETIME)'
  );
  await conn.execute(
    'INSERT INTO `2403318` (username, created_at) VALUES (?, NOW())',
    [username]
  );

  res.send(`
    <h1>Welcome</h1>
    <p>Your password is: ${password}</p>
    <a href="/"><button>Logout</button></a>
  `);
});

const PORT = 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});