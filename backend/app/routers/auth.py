"""Endpoints de autenticacion: registro, login y usuario actual."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.schemas.usuario import UsuarioCreate, UsuarioResponse
from app.schemas.auth import LoginRequest, TokenResponse, RegisterResponse
from app.services.auth_service import AuthService
from app.core.dependencies import get_current_user

router = APIRouter(prefix="/auth", tags=["Autenticacion"])


@router.post("/register", response_model=RegisterResponse, status_code=201)
def register(data: UsuarioCreate, db: Session = Depends(get_db)):
    """Crea la cuenta (cualquier rol) e inicia sesion de una vez."""
    return AuthService(db).register(data)


@router.post("/login", response_model=TokenResponse)
def login(data: LoginRequest, db: Session = Depends(get_db)):
    return AuthService(db).login(data)


@router.get("/me", response_model=UsuarioResponse)
def me(usuario=Depends(get_current_user)):
    return usuario
