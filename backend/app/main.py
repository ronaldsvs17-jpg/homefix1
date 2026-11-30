"""
Punto de entrada de la API de HomeFix.

La base de datos (baseDB.sql) ya existe con su esquema completo, enums,
triggers y datos de prueba. Este backend se conecta al esquema existente.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.core.config import settings
from app.database.connection import engine

from app.routers import auth, usuarios, empresas, postulaciones

# Se importan todos los modelos para que SQLAlchemy pueda resolver los
# relationship() que se referencian por nombre de clase (ej. "Certificado").
from app.models import (  # noqa: F401
    usuario,
    ubicacion,
    certificado,
    empresa,
    hoja_vida,
    experiencia_laboral,
    estudios,
    postulacion_turno,
    postulados,
    contratacion,
    calificacion,
)

app = FastAPI(title="HomeFix API", version="1.0.0", openapi_url="/api/v1/openapi.json")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/", tags=["Sistema"])
def root():
    return {"message": "HomeFix API funcionando correctamente"}


@app.get("/health/db", tags=["Sistema"])
def database_health():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1")).fetchone()
        return {"status": "success", "database": "connected", "message": "Conexion a PostgreSQL exitosa"}
    except Exception as e:
        return {"status": "error", "database": "disconnected", "message": str(e)}


app.include_router(auth.router, prefix="/api/v1")
app.include_router(usuarios.router, prefix="/api/v1")
app.include_router(empresas.router, prefix="/api/v1")
app.include_router(postulaciones.router, prefix="/api/v1")
