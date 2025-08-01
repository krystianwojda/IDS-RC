// src/utils/auth.js
require('dotenv').config({ path: './.env' });

const API_USERNAME = process.env.API_USERNAME;
const API_PASSWORD = process.env.API_PASSWORD;

function basicAuth(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        res.setHeader('WWW-Authenticate', 'Basic realm="Secure Area"');
        return res.status(401).send('Brak autoryzacji.');
    }

    const [authType, credentials] = authHeader.split(' ');

    if (authType !== 'Basic') {
        return res.status(401).send('Nieprawidłowy typ autoryzacji.');
    }

    const decodedCredentials = Buffer.from(credentials, 'base64').toString('utf8');
    const [username, password] = decodedCredentials.split(':');

    if (username === API_USERNAME && password === API_PASSWORD) {
        next();
    } else {
        res.setHeader('WWW-Authenticate', 'Basic realm="Secure Area"');
        res.status(401).send('Nieprawidłowe dane uwierzytelniające.');
    }
}

module.exports = {
    basicAuth,
};