import React from "react";
import type { Application } from "../types/application";
import { isGhostingRisk } from "../utils/applicationHelpers";

interface StatsDashboardProps {
  applications: Application[];
}

export const StatsDashboard: React.FC<StatsDashboardProps> = ({
  applications,
}) => {
  const totalLamaran = applications.length;

  const aktifPipeline = applications.filter((app) =>
    ["APPLIED", "SCREENING", "INTERVIEW"].includes(app.status)
  ).length;

  const diprosesCount = applications.filter((app) =>
    ["SCREENING", "INTERVIEW", "OFFER", "REJECTED"].includes(app.status)
  ).length;

  const responseRate =
    totalLamaran === 0 ? 0 : Math.round((diprosesCount / totalLamaran) * 100);

  const masukWawancaraCount = applications.filter((app) =>
    ["INTERVIEW", "OFFER"].includes(app.status)
  ).length;

  const interviewRate =
    totalLamaran === 0
      ? 0
      : Math.round((masukWawancaraCount / totalLamaran) * 100);

  const rawanGhostingCount = applications.filter((app) =>
    isGhostingRisk(app)
  ).length;

  const totalOffer = applications.filter(
    (app) => app.status === "OFFER"
  ).length;

  return (
    <section
      aria-label="Statistik Lamaran"
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5"
    >
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
          Total Lamaran
        </p>
        <p className="mt-1 text-2xl font-extrabold text-slate-900">
          {totalLamaran}
        </p>
        <p className="mt-0.5 text-xs text-slate-500">
          {aktifPipeline} aktif di pipeline
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
          Response Rate
        </p>
        <p className="mt-1 text-2xl font-extrabold text-slate-900">
          {responseRate}%
        </p>
        <p className="mt-0.5 text-xs text-slate-500">
          {diprosesCount} dari {totalLamaran} diproses
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
          Interview Rate
        </p>
        <p className="mt-1 text-2xl font-extrabold text-slate-900">
          {interviewRate}%
        </p>
        <p className="mt-0.5 text-xs text-slate-500">
          {masukWawancaraCount} masuk wawancara
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
          Rawan Ghosting
        </p>
        <p className="mt-1 text-2xl font-extrabold text-red-600">
          {rawanGhostingCount}
        </p>
        <p className="mt-0.5 text-xs text-slate-500">&gt;14 hari tanpa kabar</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
          Offer Diterima
        </p>
        <p className="mt-1 text-2xl font-extrabold text-emerald-600">
          {totalOffer}
        </p>
        <p className="mt-0.5 text-xs text-slate-500">
          {totalOffer >= 2 ? "Siap dibandingkan" : "Butuh minimal 2 offer"}
        </p>
      </div>
    </section>
  );
};
