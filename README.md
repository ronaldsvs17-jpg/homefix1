# HomeFix

Plataforma de intermediación de servicios del hogar con tres roles:

- **Administrador**
- **Empleador (Contratista)**
- **Empleado (Trabajador)**

## Estructura del proyecto

```
HomeFix/
├── backend/          # FastAPI + SQLAlchemy + PostgreSQL
├── frontend/         # React + TypeScript + Vite
├── database/         # Esquema SQL (baseDB.sql)
├── render.yaml       # Blueprint para desplegar en Render
└── README.md
```

## Autenticación

El registro es directo: el usuario completa el formulario (con el rol que elija,
trabajador o empleador), el backend crea la cuenta y devuelve la sesión (JWT)
en `POST /api/v1/auth/register`, y el frontend lo lleva de una al dashboard.
No hay verificación por correo ni códigos.

## Desarrollo local

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env        # ajusta DATABASE_URL y JWT
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:8000/api/v1
npm run dev
```

### Base de datos

Ejecuta el script `database/baseDB.sql` en un PostgreSQL (local o en la nube).

## Despliegue en Render (virtualización)

1. Sube este repositorio a GitHub/GitLab.
2. En [Render](https://render.com) → **New** → **Blueprint** y selecciona el repo (usa `render.yaml`).
3. Render creará:
   - Servicio web **homefix-backend** (Docker)
   - Servicio web **homefix-frontend** (Docker)
   - Base de datos Postgres **homefix-db** (plan free)
4. Tras el primer deploy:
   - En el servicio de **backend** (Dashboard → Environment) revisa `JWT_SECRET_KEY` y `DATABASE_URL`.
   - Ajusta `BACKEND_CORS_ORIGINS` con la URL real del frontend (`https://homefix-frontend-xxxx.onrender.com`).
   - En el **frontend**, ajusta `VITE_API_URL` a `https://homefix-backend-xxxx.onrender.com/api/v1` y vuelve a desplegar.
5. **Importante – connection string de Postgres**:  
   Render suele entregar `postgres://...`. SQLAlchemy + psycopg necesita `postgresql+psycopg://...`.  
   Sustituye el esquema en la variable `DATABASE_URL` si hace falta, o usa un script de arranque que lo normalice.
6. Carga el esquema: conéctate a la base de Render y ejecuta `database/baseDB.sql`.

### Notas sobre el plan free de Render

- Los servicios free se “duermen” tras inactividad; el primer request puede tardar ~30–60 s.
- El disco es efímero; no guardes archivos importantes en el contenedor.
- Para producción real conviene un plan de pago.

## Roles y flujo principal

| Rol            | Puede |
|----------------|-------|
| Empleado       | Ver ofertas, postularse, gestionar hoja de vida |
| Contratista    | Publicar turnos/ofertas, ver postulados, gestionar empresa |
| Administrador  | Gestión global (según endpoints implementados) |

## API

Documentación interactiva (local):

- Swagger: http://localhost:8000/docs  
- OpenAPI: http://localhost:8000/api/v1/openapi.json  

Endpoints de auth relevantes:

- `POST /api/v1/auth/register` – crea usuario (cualquier rol) y devuelve la sesión (JWT)
- `POST /api/v1/auth/login`
- `GET  /api/v1/auth/me`
