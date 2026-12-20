
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  console.log('.env finns redan – inget ändrat.');
  process.exit(0);
}

const secret = () => crypto.randomBytes(16).toString('base64');

const content = `HOST=0.0.0.0
PORT=1337

APP_KEYS=${[secret(), secret(), secret(), secret()].join(',')}
API_TOKEN_SALT=${secret()}
ADMIN_JWT_SECRET=${secret()}
TRANSFER_TOKEN_SALT=${secret()}
JWT_SECRET=${secret()}
ENCRYPTION_KEY=${secret()}

DATABASE_CLIENT=sqlite
DATABASE_FILENAME=.tmp/data.db

# Adresser som får anropa API:t (React-appen)
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174

# Sätt till false om du inte vill ha exempeldata
SEED_DATA=true
`;

fs.writeFileSync(envPath, content);
console.log('Skapade backend/.env med nya hemligheter.');
