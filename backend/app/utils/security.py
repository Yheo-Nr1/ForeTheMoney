import bcrypt
import jwt

BCRYPT_MAX_PASSWORD_BYTES = 72


def hash_password(password: str) -> str:
    password_bytes = password.encode('utf-8')
    if len(password_bytes) > BCRYPT_MAX_PASSWORD_BYTES:
        raise ValueError('Password must be 72 UTF-8 bytes or fewer')
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password_bytes, salt)
    return hashed.decode('utf-8')

def verify_password(plaintext: str, hashed: str) -> bool:
    password_bytes = plaintext.encode('utf-8')
    if len(password_bytes) > BCRYPT_MAX_PASSWORD_BYTES:
        return False
    return bcrypt.checkpw(password_bytes, hashed.encode('utf-8'))

def create_jwt_token(data: dict, key: str, algorithm: str = "HS256") -> str:
    encoded_jwt = jwt.encode(data, key, algorithm=algorithm)
    return encoded_jwt

def decode_jwt_token(token: str, key: str, algorithms: list[str] = ["HS256"]) -> dict:
    decoded_jwt = jwt.decode(token, key, algorithms=algorithms)
    return decoded_jwt
