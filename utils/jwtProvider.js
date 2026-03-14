const fs = require('fs')
const path = require('path')
const jwt = require('jsonwebtoken')

function readKeyFromEnvOrFile(envKey, envPathKey, defaultRelPath) {
  if (process.env[envKey] && process.env[envKey].trim()) {
    return process.env[envKey]
  }

  let p = process.env[envPathKey]
  if (!p || !p.trim()) {
    // Default to repo-local keys/ for dev
    p = path.join(__dirname, '..', defaultRelPath)
  }

  try {
    return fs.readFileSync(p, 'utf8')
  } catch (e) {
    return null
  }
}

function getPrivateKey() {
  const key = readKeyFromEnvOrFile(
    'JWT_PRIVATE_KEY',
    'JWT_PRIVATE_KEY_PATH',
    path.join('keys', 'jwtRS256.private.pem')
  )
  if (!key) {
    throw new Error(
      'JWT private key not configured. Set JWT_PRIVATE_KEY or JWT_PRIVATE_KEY_PATH (or create keys/jwtRS256.private.pem).'
    )
  }
  return key
}

function getPublicKey() {
  const key = readKeyFromEnvOrFile(
    'JWT_PUBLIC_KEY',
    'JWT_PUBLIC_KEY_PATH',
    path.join('keys', 'jwtRS256.public.pem')
  )
  if (!key) {
    throw new Error(
      'JWT public key not configured. Set JWT_PUBLIC_KEY or JWT_PUBLIC_KEY_PATH (or create keys/jwtRS256.public.pem).'
    )
  }
  return key
}

module.exports = {
  signAuthToken: function (payload, opts) {
    return jwt.sign(payload, getPrivateKey(), {
      algorithm: 'RS256',
      ...(opts || {})
    })
  },
  verifyAuthToken: function (token, opts) {
    return jwt.verify(token, getPublicKey(), {
      algorithms: ['RS256'],
      ...(opts || {})
    })
  }
}

