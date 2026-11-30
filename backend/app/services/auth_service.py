"""
Servicio de autenticacion: registro (con inicio de sesion inmediato) y login.
"""
from __future__ import annotations

from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from fastapi import HTTPException, status

from app.models.usuario import RolUsuario
from app.repositories.usuario_repository import UsuarioRepository
from app.repositories.empresa_repository import EmpresaRepository
from app.repositories.hoja_vida_repository import HojaVidaRepository
from app.schemas.usuario import UsuarioCreate, UsuarioResponse
from app.schemas.empresa import EmpresaCreate
from app.schemas.hoja_vida import HojaVidaCreate
from app.schemas.auth import LoginRequest, TokenResponse, RegisterResponse
from app.core.security import verify_password, create_access_token


class AuthService:
    def __init__(self, db: Session):
        self.db = db
        self.usuario_repo = UsuarioRepository(db)

    def register(self, data: UsuarioCreate) -> RegisterResponse:
        if self.usuario_repo.get_by_email(data.email):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="El email ya esta registrado")
        if self.usuario_repo.get_by_documento(data.numero_documento):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="El documento ya esta registrado")

        try:
            # Todo el registro (usuario + empresa/hoja_vida) es una sola
            # transaccion: si algo falla despues de crear el usuario, se
            # revierte tambien el usuario (no queda un registro huerfano).
            usuario = self.usuario_repo.create(data)

            if data.rol_usuario == RolUsuario.CONTRATISTA:
                nit_provisional = f"PROV-{usuario.id_usuario:08d}"
                EmpresaRepository(self.db).create(
                    EmpresaCreate(
                        nombre_empresa=f"{data.nombre} {data.apellido}",
                        nit_empresa=nit_provisional,
                        telefono_empresa=data.telefono,
                        email_empresa=data.email,
                        ubicacion=data.ubicacion,
                    ),
                    id_usuario=usuario.id_usuario,
                )
            elif data.rol_usuario == RolUsuario.EMPLEADO:
                HojaVidaRepository(self.db).create(
                    HojaVidaCreate(url_foto_perfil="https://ejemplo.com/fotos/placeholder.jpg"),
                    id_usuario=usuario.id_usuario,
                )

            self.db.commit()
            self.db.refresh(usuario)

            token = create_access_token(subject=usuario.email, extra_claims={"rol": usuario.rol_usuario.value})
            return RegisterResponse(
                access_token=token,
                usuario=UsuarioResponse.model_validate(usuario),
            )
        except IntegrityError:
            self.db.rollback()
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No se pudo completar el registro: el teléfono u otro dato único ya está en uso.",
            )
        except HTTPException:
            self.db.rollback()
            raise
        except Exception as e:
            self.db.rollback()
            import traceback
            print("=== ERROR REAL EN REGISTRO (ver detalle abajo) ===")
            traceback.print_exc()
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"No se pudo completar el registro: {e}")

    def login(self, data: LoginRequest) -> TokenResponse:
        usuario = self.usuario_repo.get_by_email(data.email)
        if not usuario or not verify_password(data.password, usuario.password_hash):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Correo o contraseña incorrectos")

        token = create_access_token(subject=usuario.email, extra_claims={"rol": usuario.rol_usuario.value})
        return TokenResponse(access_token=token)
