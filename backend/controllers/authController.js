import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'crypto';
import userModel from '../models/userModel.js';

const accessSecret = () => process.env.ACCESS_TOKEN_SECRET || process.env.JWT_ACCESS_SECRET;
const refreshSecret = () => process.env.REFRESH_TOKEN_SECRET || process.env.JWT_REFRESH_SECRET;
const accessExpires = () => process.env.ACCESS_TOKEN_EXPIRES || '15m';
const refreshExpires = () => process.env.REFRESH_TOKEN_EXPIRES || '7d';

function tokenCookieOptions() {
  const secure = process.env.NODE_ENV === 'production';
  const expiresIn = refreshExpires();
  const match = typeof expiresIn === 'string' && /^(\d+)(s|m|h|d)$/.exec(expiresIn);
  const milliseconds = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
  return {
    httpOnly: true,
    secure,
    sameSite: secure ? 'none' : 'lax',
    path: '/',
    maxAge: typeof expiresIn === 'number'
      ? expiresIn * 1000
      : match
        ? Number(match[1]) * milliseconds[match[2]]
        : 7 * 24 * 60 * 60 * 1000
  };
}

function createToken(user, secret, expiresIn) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    secret,
    { jwtid: randomUUID(), expiresIn }
  );
}

function publicUser(user) {
  const role = user.role === 1 || user.role === '1' ? 'admin' : (user.role || 'user');
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role,
    created_at: user.created_at || user.created
  };
}

function validateSecrets() {
  if (!accessSecret() || !refreshSecret()) {
    const error = new Error('Az access és refresh token titkos kulcs nincs beállítva.');
    error.statusCode = 500;
    throw error;
  }
}

const AuthController = {
  async register(req, res, next) {
    try {
      const { name, email, password } = req.body || {};
      if ((name !== undefined && typeof name !== 'string') ||
          typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
          typeof password !== 'string' || password.length < 8) {
        return res.status(400).json({
          message: 'Érvényes email cím és legalább 8 karakteres jelszó kötelező.'
        });
      }

      const normalizedEmail = email.trim().toLowerCase();
      const normalizedName = name?.trim() || normalizedEmail;
      if (normalizedEmail.length > 255 || normalizedName.length > 100) {
        return res.status(400).json({ message: 'A név vagy az email cím túl hosszú.' });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      await userModel.createAuthUser({
        name: normalizedName,
        email: normalizedEmail,
        password: passwordHash
      });

      return res.status(201).json({ message: 'Sikeres regisztráció.' });
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: 'Ez az email cím már regisztrálva van.' });
      }
      return next(error);
    }
  },

  async login(req, res, next) {
    try {
      validateSecrets();
      const { email, password } = req.body || {};
      if (typeof email !== 'string' || typeof password !== 'string' ||
          !email.trim() || !password) {
        return res.status(400).json({ message: 'Az email cím és a jelszó kötelező.' });
      }

      const user = await userModel.getByEmail(email.trim().toLowerCase());
      const hasBcryptPassword = user && /^\$2[aby]\$\d{2}\$/.test(user.password);
      const isMatch = hasBcryptPassword && await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Hibás email cím vagy jelszó.' });
      }

      const refreshToken = createToken(user, refreshSecret(), refreshExpires());
      await userModel.updateRefreshToken(user.id, refreshToken);
      res.cookie('refreshToken', refreshToken, tokenCookieOptions());

      return res.json({
        user: publicUser(user),
        accessToken: createToken(user, accessSecret(), accessExpires())
      });
    } catch (error) {
      return next(error);
    }
  },

  async refreshToken(req, res, next) {
    try {
      validateSecrets();
      const { refreshToken } = req.cookies;
      if (!refreshToken) {
        return res.status(401).json({ message: 'Hiányzó frissítő token.' });
      }

      let payload;
      try {
        payload = jwt.verify(refreshToken, refreshSecret());
      } catch {
        res.clearCookie('refreshToken', tokenCookieOptions());
        return res.status(401).json({ message: 'Érvénytelen vagy lejárt frissítő token.' });
      }

      const user = await userModel.getById(payload.id);
      if (!user || user.refresh_token !== refreshToken) {
        res.clearCookie('refreshToken', tokenCookieOptions());
        return res.status(401).json({ message: 'Érvénytelen vagy visszavont frissítő token.' });
      }

      const nextRefreshToken = createToken(user, refreshSecret(), refreshExpires());
      await userModel.updateRefreshToken(user.id, nextRefreshToken);
      res.cookie('refreshToken', nextRefreshToken, tokenCookieOptions());

      return res.json({
        user: publicUser(user),
        accessToken: createToken(user, accessSecret(), accessExpires())
      });
    } catch (error) {
      return next(error);
    }
  },

  async logout(req, res, next) {
    try {
      const { refreshToken } = req.cookies;
      if (refreshToken && refreshSecret()) {
        try {
          const payload = jwt.verify(refreshToken, refreshSecret());
          const user = await userModel.getById(payload.id);
          if (user?.refresh_token === refreshToken) {
            await userModel.updateRefreshToken(user.id, null);
          }
        } catch (error) {
          if (error.name !== 'JsonWebTokenError' && error.name !== 'TokenExpiredError') {
            return next(error);
          }
        }
      }

      res.clearCookie('refreshToken', tokenCookieOptions());
      return res.json({ message: 'Sikeres kijelentkezés.' });
    } catch (error) {
      return next(error);
    }
  }
};

export default AuthController;
