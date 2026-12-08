/*
 HTTP Header példa a tokennel:
 Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiYWRtaW4iOnRydWV9.TJVA95OrM7E2cBab30RMHrHDcEfxjoYZgeFONFh7HgQ
*/
import jwt from 'jsonwebtoken';

export function authenticateToken(req, res, next) {
    const authorization = req.headers.authorization;
    const bearerToken = authorization?.startsWith('Bearer ')
        ? authorization.slice(7)
        : null;
    const token = bearerToken || req.cookies.accessToken;

    if (!token) {
        return res.status(401).json({ message: 'Nincs hozzáférési token.' });
    }

    const secret = process.env.ACCESS_TOKEN_SECRET || process.env.JWT_ACCESS_SECRET;
    if (!secret) {
        return res.status(500).json({ message: 'Az access token titkos kulcs nincs beállítva.' });
    }

    jwt.verify(token, secret, (err, user) => {
        if (err) {
            return res.status(401).json({ message: 'Érvénytelen vagy lejárt hozzáférési token.' });
        }
        req.user = user;
        next();
    });
}


