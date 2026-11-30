/** Llamadas al backend para autenticacion y edicion del propio perfil. */
import { api } from "./api";
import type { UsuarioCreatePayload, UsuarioResponsePayload } from "./mappers";

export interface TokenResponsePayload {
  access_token: string;
  token_type: string;
}

export interface RegisterResponsePayload extends TokenResponsePayload {
  usuario: UsuarioResponsePayload;
}

export const authService = {
  /** Crea la cuenta (cualquier rol) y devuelve la sesión iniciada. */
  async register(payload: UsuarioCreatePayload): Promise<RegisterResponsePayload> {
    const { data } = await api.post<RegisterResponsePayload>("/auth/register", payload);
    return data;
  },

  async login(email: string, password: string): Promise<TokenResponsePayload> {
    const { data } = await api.post<TokenResponsePayload>("/auth/login", { email, password });
    return data;
  },

  async me(): Promise<UsuarioResponsePayload> {
    const { data } = await api.get<UsuarioResponsePayload>("/auth/me");
    return data;
  },

  async updateUsuario(
    idUsuario: string,
    patch: { nombre?: string; apellido?: string; telefono?: string }
  ): Promise<UsuarioResponsePayload> {
    const { data } = await api.patch<UsuarioResponsePayload>(`/usuarios/${idUsuario}`, patch);
    return data;
  },
};
