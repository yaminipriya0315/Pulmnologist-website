import crypto from 'node:crypto';

const TOKEN_SECRET = process.env.ADMIN_TOKEN_SECRET || 'respirocare-pulmonology-secret-2026';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@respirocare.clinic';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'RespiroAdmin@2026';

// Precompute salted scrypt hash for the configured admin password
const SALT = 'respirocare-salt-v1';
const ADMIN_HASH = crypto.scryptSync(ADMIN_PASSWORD, SALT, 64);

export function verifyAdminCredentials(email, password) {
  if (!email || !password) return false;
  const normalized = String(email).trim().toLowerCase();
  if (normalized !== ADMIN_EMAIL.toLowerCase()) return false;
  const candidate = crypto.scryptSync(String(password), SALT, 64);
  return crypto.timingSafeEqual(candidate, ADMIN_HASH);
}

export function createAdminToken(email) {
  const payload = {
    email,
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAdminToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  const cookieHeader = req.headers.cookie || '';
  const cookieMatch = cookieHeader.match(/(?:^|;\s*)respiro_admin_token=([^;]+)/);
  const cookieToken = cookieMatch ? decodeURIComponent(cookieMatch[1]) : null;

  const token = bearerToken || cookieToken;
  const decoded = verifyAdminToken(token);
  if (!decoded) {
    return res.status(401).json({ error: 'Unauthorized: Valid administrator login required.' });
  }
  req.admin = decoded;
  next();
}

export function getAdminPublicHint() {
  return {
    email: ADMIN_EMAIL,
  };
}
