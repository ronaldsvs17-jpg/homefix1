import { useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";
import type { User } from "../types/User";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState<User | null>(user);
  if (!user || !form) return null;

  const set = (key: keyof User, value: string) => setForm(current => current ? { ...current, [key]: value } : current);
  const save = async () => {
    if (form.nombre.trim().length < 2 || form.apellido.trim().length < 2) {
      alert("Escribe un nombre y apellido válidos."); return;
    }
    if (!form.ciudad.trim()) { alert("Selecciona tu ciudad."); return; }
    if (user.rol === "trabajador" && !form.especialidad?.trim()) {
      alert("Agrega tu oficio o especialidad."); return;
    }
    await updateUser(form);
    setEdit(false);
  };
  const initials = `${user.nombre[0] || ""}${user.apellido[0] || ""}`.toUpperCase();

  return (
    <Layout>
      <div className="page-header profile-page-header">
        <div><div className="breadcrumb"><Link to="/inicio">Inicio</Link><i className="ti ti-chevron-right" /><span>Perfil</span></div><h1>Mi perfil público</h1><p className="section-sub">Esta es la información básica que otras personas pueden conocer de ti.</p></div>
        <div className="page-actions">
          {edit && <button className="btn btn-outline" onClick={() => { setForm(user); setEdit(false); }}>Cancelar</button>}
          <button className="btn btn-primary" onClick={() => edit ? save() : setEdit(true)}><i className={`ti ${edit ? "ti-check" : "ti-pencil"}`} /> {edit ? "Guardar cambios" : "Editar perfil"}</button>
        </div>
      </div>

      <section className="public-profile-card">
        <div className="public-profile-banner"><span className="public-profile-mark"><i className="ti ti-home-heart" /></span></div>
        <div className="public-profile-main">
          <div className="public-avatar">{initials}</div>
          <div className="public-identity"><h2>{user.nombre} {user.apellido}</h2><span className={`public-role ${user.rol}`}><i className={`ti ${user.rol === "trabajador" ? "ti-tool" : "ti-building-store"}`} /> {user.rol === "trabajador" ? "Trabajador" : "Empleador"}</span></div>
          <div className="public-location"><i className="ti ti-map-pin" /> {form.ciudad || "Ciudad sin registrar"}{form.barrio ? ` · ${form.barrio}` : ""}</div>
        </div>
        <div className="public-profile-content">
          <div className="public-section-title"><div><h3>Sobre mí</h3><p>Información visible en HomeFix</p></div><i className="ti ti-shield-check" /></div>
          {edit ? (
            <div className="public-edit-grid">
              <div className="field"><label>Nombre</label><input value={form.nombre} onChange={e => set("nombre", e.target.value)} required /></div>
              <div className="field"><label>Apellido</label><input value={form.apellido} onChange={e => set("apellido", e.target.value)} required /></div>
              <div className="field"><label>Ciudad</label><input value={form.ciudad} onChange={e => set("ciudad", e.target.value)} required /></div>
              <div className="field"><label>Barrio</label><input value={form.barrio} onChange={e => set("barrio", e.target.value)} /></div>
              {user.rol === "trabajador" ? <div className="field public-edit-wide"><label>Oficio o especialidad</label><input value={form.especialidad || ""} onChange={e => set("especialidad", e.target.value)} placeholder="Ej. Plomería, electricidad, limpieza" /></div> : <>
                <div className="field"><label>Nombre del negocio (opcional)</label><input value={form.empresa?.nombre || ""} onChange={e => setForm(f => f ? ({ ...f, empresa: { nombre: e.target.value, nit: f.empresa?.nit || "", telefono: f.empresa?.telefono || "", correo: f.empresa?.correo || "", descripcion: f.empresa?.descripcion || "", sector: f.empresa?.sector || "" } }) : f)} /></div>
                <div className="field"><label>Actividad o sector</label><input value={form.empresa?.sector || ""} onChange={e => setForm(f => f ? ({ ...f, empresa: { nombre: f.empresa?.nombre || "", nit: f.empresa?.nit || "", telefono: f.empresa?.telefono || "", correo: f.empresa?.correo || "", descripcion: f.empresa?.descripcion || "", sector: e.target.value } }) : f)} /></div>
              </>}
              <div className="field public-edit-wide"><label>Descripción breve</label><textarea value={form.descripcion || ""} onChange={e => set("descripcion", e.target.value)} maxLength={400} placeholder="Cuéntales un poco sobre tu experiencia o el tipo de trabajo que buscas/ofreces." /></div>
            </div>
          ) : (
            <div className="public-details-grid">
              {user.rol === "trabajador" ? <div className="public-detail"><span>Oficio o especialidad</span><strong>{form.especialidad || "Aún no especificado"}</strong></div> : <><div className="public-detail"><span>Negocio</span><strong>{form.empresa?.nombre || "Particular"}</strong></div><div className="public-detail"><span>Actividad</span><strong>{form.empresa?.sector || "Sin especificar"}</strong></div></>}
              <div className="public-detail public-description"><span>Descripción</span><p>{form.descripcion || (user.rol === "trabajador" ? "Este trabajador todavía no ha agregado una descripción." : "Este empleador todavía no ha agregado una descripción.")}</p></div>
            </div>
          )}
        </div>
        <div className="public-privacy-note"><i className="ti ti-lock" /><span>Tu documento, fecha de nacimiento, teléfono, correo y dirección exacta son datos privados y no se muestran en este perfil.</span></div>
      </section>
    </Layout>
  );
}
