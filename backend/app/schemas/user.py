from pydantic import BaseModel, EmailStr, field_validator

from app.utils.security import BCRYPT_MAX_PASSWORD_BYTES

# UserCreate
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    first_name: str
    last_name: str

    @field_validator("password")
    @classmethod
    def password_fits_bcrypt(cls, value: str) -> str:
        if len(value.encode("utf-8")) > BCRYPT_MAX_PASSWORD_BYTES:
            raise ValueError("Password must be 72 UTF-8 bytes or fewer")
        return value
    
# UserUpdate
class UserUpdate(BaseModel):
    email: EmailStr
    first_name: str
    last_name: str

# UserLogin
class UserLogin(BaseModel):
    email: EmailStr
    password: str

# UserResponse
class UserResponse(BaseModel):
    id: int
    email: EmailStr
    first_name: str
    last_name: str

    class Config:
        from_attributes = True

class UserLoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
    class Config:
        from_attributes = True
