/**
 * AuthContext conectado al backend real (FastAPI + PostgreSQL).
 *
 * Registro: register() envía los datos a /auth/register; el backend crea la
 * cuenta y devuelve la sesión (JWT) para entrar directo al dashboard, sin
 * pasos de verificación y sea cual sea el rol elegido.
 */
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "../types/User";
import { authService } from "../services/authService";
import { toUsuarioCreatePayload, userFromBackend } from "../services/mappers";
import { apiErrorMessage } from "../services/api";
import { loadProfileExtras, saveProfileExtras, type ProfileExtras } from "../services/profileExtras";

interface RegisterResult {
  ok: boolean;
  message: string;
}

interface AuthContextType {
  user: User | null;
  register: (data: Omit<User, "id">) => Promise<RegisterResult>;
  login: (correo: string, password: string) => Promise<{ ok: boolean; message: string }>;
  logout: () => void;
  updateUser: (data: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const CURRENT_KEY = "homefix_current_user";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try {
      return JSON.parse(localStorage.getItem(CURRENT_KEY) || "null");
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) localStorage.setItem(CURRENT_KEY, JSON.stringify(user));
    else localStorage.removeItem(CURRENT_KEY);
  }, [user]);

  // Si ya hay un token guardado de una sesion anterior, se refresca el
  // usuario contra el backend al montar la app.
  useEffect(() => {
    const token = localStorage.getItem("homefix_token");
    if (!token) return;
    authService
      .me()
      .then((backendUser) => {
        const extras = loadProfileExtras(String(backendUser.id_usuario));
        setUser(userFromBackend(backendUser, extras));
      })
      .catch(() => {
        localStorage.removeItem("homefix_token");
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Crea la cuenta en el backend e inicia sesión de una vez. Los campos de
   * perfil que el backend no modela se guardan en la cache local de perfil.
   */
  const register = async (data: Omit<User, "id">): Promise<RegisterResult> => {
    try {
      const result = await authService.register(toUsuarioCreatePayload(data));

      localStorage.setItem("homefix_token", result.access_token);

      const extras: ProfileExtras = {
        ciudad: data.ciudad,
        localidad: data.localidad,
        barrio: data.barrio,
        direccion: data.direccion,
        especialidad: data.especialidad,
        experiencia: data.experiencia,
        servicio: data.servicio,
        descripcion: data.descripcion,
        skills: data.skills,
        hojaVida: data.hojaVida,
        estudios: data.estudios,
        empresa: data.empresa,
      };
      saveProfileExtras(String(result.usuario.id_usuario), extras);

      setUser(userFromBackend(result.usuario, extras));

      return { ok: true, message: "Cuenta creada correctamente." };
    } catch (error) {
      localStorage.removeItem("homefix_token");
      return {
        ok: false,
        message: apiErrorMessage(error, "No se pudo crear la cuenta. Intenta de nuevo."),
      };
    }
  };

  const login = async (correo: string, password: string) => {
    try {
      const { access_token } = await authService.login(correo, password);
      localStorage.setItem("homefix_token", access_token);

      const backendUser = await authService.me();
      const extras = loadProfileExtras(String(backendUser.id_usuario));
      setUser(userFromBackend(backendUser, extras));

      return { ok: true, message: "Inicio de sesión correcto." };
    } catch (error) {
      localStorage.removeItem("homefix_token");
      return { ok: false, message: apiErrorMessage(error, "Correo o contraseña incorrectos.") };
    }
  };

  const logout = () => {
    localStorage.removeItem("homefix_token");
    setUser(null);
  };

  /**
   * Los campos que el backend conoce (nombre, apellido, telefono) se
   * actualizan de verdad con PATCH /usuarios/{id}. El resto se guarda
   * en la cache local de perfil.
   */
  const updateUser = async (data: Partial<User>) => {
    if (!user) return;
    const safeData = { ...data, documento: user.documento };

    try {
      const backendUser = await authService.updateUsuario(user.id, {
        nombre: safeData.nombre,
        apellido: safeData.apellido,
        telefono: safeData.telefono,
      });
      const extras: ProfileExtras = {
        ciudad: safeData.ciudad,
        localidad: safeData.localidad,
        barrio: safeData.barrio,
        direccion: safeData.direccion,
        especialidad: safeData.especialidad,
        experiencia: safeData.experiencia,
        servicio: safeData.servicio,
        descripcion: safeData.descripcion,
        skills: safeData.skills,
        hojaVida: safeData.hojaVida,
        estudios: safeData.estudios,
        empresa: safeData.empresa,
      };
      saveProfileExtras(user.id, extras);
      setUser(userFromBackend(backendUser, { ...loadProfileExtras(user.id), ...extras }));
    } catch {
      const extras: ProfileExtras = {
        ciudad: safeData.ciudad,
        localidad: safeData.localidad,
        barrio: safeData.barrio,
        direccion: safeData.direccion,
        especialidad: safeData.especialidad,
        experiencia: safeData.experiencia,
        servicio: safeData.servicio,
        descripcion: safeData.descripcion,
        skills: safeData.skills,
        hojaVida: safeData.hojaVida,
        estudios: safeData.estudios,
        empresa: safeData.empresa,
      };
      saveProfileExtras(user.id, extras);
      setUser({ ...user, ...safeData } as User);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, register, login, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
};
