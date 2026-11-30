import { useMemo, useState } from "react";
import Layout from "../components/Layout";
import { JobCard } from "../components/JobCard";
import { Badge, EmptyState, Notice, SkeletonList, type NoticeState } from "../components/ui";
import { useJobs } from "../context/JobsContext";
import { closingInfo, isAvailable } from "../utils/jobUi";

/** TRABAJADOR: ver ofertas disponibles; por oferta solo Postularme o Descartar. */
export default function WorkerOffers() {
  const { jobs, appliedJobIds, discardedJobIds, applyToJob, discardJob, loading } = useJobs();
  const [notice, setNotice] = useState<NoticeState>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [labor, setLabor] = useState("Todas");

  const available = useMemo(
    () =>
      jobs
        .filter(j => isAvailable(j, discardedJobIds))
        .sort((a, b) => a.fechaCierre.localeCompare(b.fechaCierre)),
    [jobs, discardedJobIds]
  );

  const labors = useMemo(() => {
    const counts = new Map<string, number>();
    available.forEach(j => counts.set(j.tipoLabor, (counts.get(j.tipoLabor) ?? 0) + 1));
    return [...counts.entries()];
  }, [available]);

  const q = query.trim().toLowerCase();
  const visible = available.filter(
    j =>
      (labor === "Todas" || j.tipoLabor === labor) &&
      (!q || `${j.tipoLabor} ${j.especificacionLabor}`.toLowerCase().includes(q))
  );

  const apply = async (id: string) => {
    setPendingId(id);
    try {
      const r = await applyToJob(id);
      setNotice({ tone: r.ok ? "success" : "error", text: r.message });
    } finally {
      setPendingId(null);
    }
  };

  const discard = (id: string, tipo: string) => {
    discardJob(id);
    setNotice({ tone: "info", text: `Descartaste la oferta de ${tipo.toLowerCase()}. No volverás a verla.` });
  };

  const clearFilters = () => {
    setQuery("");
    setLabor("Todas");
  };

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1>Ofertas disponibles</h1>
          <p className="section-sub">Postúlate a las que te interesen y descarta las que no.</p>
        </div>
        <Badge tone="ok" icon="ti-briefcase">{available.length} abiertas</Badge>
      </div>

      <Notice notice={notice} onClose={() => setNotice(null)} />

      {available.length > 0 && (
        <div className="toolbar">
          <label className="search">
            <i className="ti ti-search" />
            <input
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Busca por oficio o descripción"
              aria-label="Buscar ofertas"
            />
          </label>
          <div className="chips" role="group" aria-label="Filtrar por oficio">
            <button type="button" className={`chip ${labor === "Todas" ? "active" : ""}`} onClick={() => setLabor("Todas")}>
              Todas <small>{available.length}</small>
            </button>
            {labors.map(([name, count]) => (
              <button
                type="button"
                key={name}
                className={`chip ${labor === name ? "active" : ""}`}
                onClick={() => setLabor(name)}
              >
                {name} <small>{count}</small>
              </button>
            ))}
          </div>
        </div>
      )}

      {loading && available.length === 0 ? (
        <SkeletonList rows={3} />
      ) : available.length === 0 ? (
        <div className="content-card">
          <EmptyState
            icon="ti-search-off"
            title="No hay ofertas disponibles"
            text="Cuando un empleador publique una oferta nueva, aparecerá aquí."
          />
        </div>
      ) : visible.length === 0 ? (
        <div className="content-card">
          <EmptyState
            icon="ti-filter-off"
            title="Ninguna oferta coincide"
            text="Prueba con otra palabra o quita el filtro de oficio."
            action={<button className="btn btn-outline btn-sm" onClick={clearFilters}>Limpiar filtros</button>}
          />
        </div>
      ) : (
        <div className="job-grid">
          {visible.map(job => {
            const applied = appliedJobIds.has(job.id);
            const closing = closingInfo(job.fechaCierre);
            return (
              <JobCard
                key={job.id}
                job={job}
                subtitle={applied ? "Ya enviaste tu postulación" : "Esperando tu postulación"}
                badge={
                  applied ? (
                    <Badge tone="ok" icon="ti-check">Postulado</Badge>
                  ) : (
                    <Badge tone={closing.tone} icon="ti-hourglass">{closing.text}</Badge>
                  )
                }
                actions={
                  applied ? (
                    <span className="applied-note"><i className="ti ti-circle-check" /> Postulación enviada</span>
                  ) : (
                    <>
                      <button className="btn btn-ghost btn-sm" onClick={() => discard(job.id, job.tipoLabor)}>
                        <i className="ti ti-x" /> Descartar
                      </button>
                      <button className="btn btn-primary btn-sm" disabled={pendingId === job.id} onClick={() => apply(job.id)}>
                        <i className="ti ti-send" /> {pendingId === job.id ? "Enviando…" : "Postularme"}
                      </button>
                    </>
                  )
                }
              />
            );
          })}
        </div>
      )}
    </Layout>
  );
}
