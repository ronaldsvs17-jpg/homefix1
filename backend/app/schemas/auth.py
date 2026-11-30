"""Schemas Pydantic para autenticacion."""
from pydantic import BaseModel, EmailStr

from app.schemas.usuario import UsuarioResponse


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class RegisterResponse(TokenResponse):
    """Respuesta del registro: sesion iniciada + datos del usuario creado."""
    usuario: UsuarioResponse
