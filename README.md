## Setup

### JWT RS256 keys
Project da chuyen sang JWT RS256 (ky bang private key, verify bang public key).

Tao keypair (dev) trong thu muc `keys/`:

```bash
mkdir -p keys
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out keys/jwtRS256.private.pem
openssl rsa -in keys/jwtRS256.private.pem -pubout -out keys/jwtRS256.public.pem
```

Hoac set env:

- `JWT_PRIVATE_KEY` (noi dung PEM) hoac `JWT_PRIVATE_KEY_PATH`
- `JWT_PUBLIC_KEY` (noi dung PEM) hoac `JWT_PUBLIC_KEY_PATH`
