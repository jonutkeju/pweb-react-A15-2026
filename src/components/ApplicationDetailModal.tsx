import React, { useState } from "react";
import type {
  Application,
  ApplicationStatus,
  StatusTransitionPayload,
  WorkMode,
} from "../types/application";
import type { ActionResult } from "../hooks/useApplications";
import { getAllowedTransitions } from "../utils/applicationState";
import {
  formatRupiah,
  formatTimestamp,
  STATUS_LABELS,
} from "../utils/applicationHelpers";

interface ApplicationDetailModalProps {
  application: Application;
  onClose: () => void;
  onTransitionStatus: (
    appId: string,
    nextStatus: ApplicationStatus,
    payload?: StatusTransitionPayload
  ) => ActionResult;
  onAddChecklist: (appId: string, text: string) => void;
  onToggleChecklist: (appId: string, itemId: string) => void;
  onDeleteChecklist: (appId: string, itemId: string) => void;
  onAddManualLog: (appId: string, message: string) => void;
  onSimulateGhosting?: (appId: string) => void;
  onDeleteApplication?: (appId: string) => void;
  interviewPrepSlot?: React.ReactNode; // Slot untuk komponen Fitur 5 milik Boma
}

const STEPPER_STAGES: ApplicationStatus[] = [
  "WISHLIST",
  "APPLIED",
  "SCREENING",
  "INTERVIEW",
  "OFFER",
];

export const ApplicationDetailModal: React.FC<ApplicationDetailModalProps> = ({
  application,
  onClose,
  onTransitionStatus,
  onAddChecklist,
  onToggleChecklist,
  onDeleteChecklist,
  onAddManualLog,
  onSimulateGhosting,
  onDeleteApplication,
  interviewPrepSlot,
}) => {
  const validTargets = getAllowedTransitions(application.status);
  const [selectedNextStatus, setSelectedNextStatus] =
    useState<ApplicationStatus | null>(validTargets[0] ?? null);

  // State input kondisional untuk transisi status
  const [cvVersion, setCvVersion] = useState(application.cvVersion ?? "");
  const [appliedDate, setAppliedDate] = useState(
    () => application.appliedDate ?? new Date().toISOString().slice(0, 10)
  );
  const [interviewDateTime, setInterviewDateTime] = useState(
    application.interviewDateTime ?? ""
  );
  const [salaryOffer, setSalaryOffer] = useState<string>(
    application.salaryOffer ? String(application.salaryOffer) : ""
  );
  const [offerWorkMode, setOfferWorkMode] = useState<WorkMode>(
    application.workMode
  );
  const [transitionError, setTransitionError] = useState<string | null>(null);

  // State input checklist & catatan log manual
  const [newTaskText, setNewTaskText] = useState("");
  const [manualNote, setManualNote] = useState("");

  // Sinkronkan opsi target status jika status lamaran berubah
  const activeTarget =
    selectedNextStatus && validTargets.includes(selectedNextStatus)
      ? selectedNextStatus
      : validTargets[0] ?? null;

  const handleConfirmTransition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTarget) return;
    setTransitionError(null);

    const payload: StatusTransitionPayload = {};
    if (activeTarget === "APPLIED") {
      payload.cvVersion = cvVersion;
      payload.appliedDate = appliedDate;
    } else if (activeTarget === "INTERVIEW") {
      payload.interviewDateTime = interviewDateTime;
    } else if (activeTarget === "OFFER") {
      payload.salaryOffer = Number(salaryOffer);
      payload.workMode = offerWorkMode;
    }

    const result = onTransitionStatus(application.id, activeTarget, payload);
    if (!result.ok) {
      setTransitionError(result.error ?? "Gagal memindahkan status.");
      return;
    }

    const nextAvailable = getAllowedTransitions(activeTarget);
    setSelectedNextStatus(nextAvailable[0] ?? null);
  };

  const handleChecklistSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    onAddChecklist(application.id, newTaskText);
    setNewTaskText("");
  };

  const handleManualLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualNote.trim()) return;
    onAddManualLog(application.id, manualNote);
    setManualNote("");
  };

  // Derived progress checklist
  const totalTasks = application.checklist.length;
  const completedTasks = application.checklist.filter((item) => item.done).length;
  const progressPercent =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  const currentStageIdx = STEPPER_STAGES.indexOf(application.status);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 shadow-xl">
        {/* Header Detail Lamaran */}
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-950 text-xs font-bold text-white">
                {application.company.slice(0, 2).toUpperCase()}
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {application.role} — {application.company}
                </h2>
                <p className="text-xs text-slate-500">
                  {application.workMode}
                  {application.cvVersion ? ` • CV: ${application.cvVersion}` : ""}
                  {application.interviewDateTime
                    ? ` • Jadwal Interview: ${application.interviewDateTime.replace("T", ", ")}`
                    : ""}
                  {application.salaryOffer
                    ? ` • Offer: ${formatRupiah(application.salaryOffer)}`
                    : ""}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
              {STATUS_LABELS[application.status]}
            </span>

            {onSimulateGhosting &&
              (application.status === "APPLIED" ||
                application.status === "SCREENING") && (
                <button
                  type="button"
                  onClick={() => onSimulateGhosting(application.id)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  Simulasi +15 Hari
                </button>
              )}

            {onDeleteApplication && (
              <button
                type="button"
                onClick={() => {
                  onDeleteApplication(application.id);
                  onClose();
                }}
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
              >
                Hapus
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Tutup
            </button>
          </div>
        </div>

        {/* Body 2 Kolom */}
        <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-12">
          {/* Kolom Kiri: Tahap Seleksi & Daftar Persiapan */}
          <div className="space-y-6 lg:col-span-7">
            {/* Tahap Seleksi & Transisi Status */}
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="mb-4 text-xs font-bold tracking-wider text-slate-500 uppercase">
                Tahap Seleksi
              </h3>

              {/* Stepper Visual */}
              <div className="mb-5 grid grid-cols-5 gap-2">
                {STEPPER_STAGES.map((stage, idx) => {
                  const isPassed =
                    currentStageIdx !== -1 && idx <= currentStageIdx;
                  return (
                    <div key={stage} className="space-y-1.5">
                      <div
                        className={`h-1.5 rounded-full ${
                          isPassed ? "bg-blue-700" : "bg-slate-200"
                        }`}
                      />
                      <p
                        className={`text-xs font-semibold ${
                          isPassed ? "text-blue-900" : "text-slate-400"
                        }`}
                      >
                        {idx + 1}. {STATUS_LABELS[stage]}
                      </p>
                    </div>
                  );
                })}
              </div>

              {validTargets.length === 0 ? (
                <div className="rounded-lg bg-slate-100 px-4 py-3 text-sm text-slate-600">
                  Status <strong>{STATUS_LABELS[application.status]}</strong>{" "}
                  bersifat final dan tidak dapat dipindahkan lagi.
                </div>
              ) : (
                <form
                  onSubmit={handleConfirmTransition}
                  className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium text-slate-700">
                      Pindahkan status ke:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {validTargets.map((target) => (
                        <button
                          key={target}
                          type="button"
                          onClick={() => {
                            setSelectedNextStatus(target);
                            setTransitionError(null);
                          }}
                          className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                            activeTarget === target
                              ? "bg-blue-950 text-white"
                              : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          {STATUS_LABELS[target]}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Input Kondisional Sesuai Target Status */}
                  {activeTarget === "APPLIED" && (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">
                          Versi CV *
                        </label>
                        <input
                          type="text"
                          value={cvVersion}
                          onChange={(e) => setCvVersion(e.target.value)}
                          placeholder="Kapten-CV-v2.pdf"
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">
                          Tanggal Melamar *
                        </label>
                        <input
                          type="date"
                          value={appliedDate}
                          onChange={(e) => setAppliedDate(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                  )}

                  {activeTarget === "INTERVIEW" && (
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">
                        Jadwal Interview (Tanggal & Jam) *
                      </label>
                      <input
                        type="datetime-local"
                        value={interviewDateTime}
                        onChange={(e) => setInterviewDateTime(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                  )}

                  {activeTarget === "OFFER" && (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">
                          Uang Saku / Gaji (Rp) *
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={salaryOffer}
                          onChange={(e) => setSalaryOffer(e.target.value)}
                          placeholder="5500000"
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">
                          Mode Kerja *
                        </label>
                        <select
                          value={offerWorkMode}
                          onChange={(e) =>
                            setOfferWorkMode(e.target.value as WorkMode)
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                        >
                          <option value="Remote">Remote</option>
                          <option value="Hybrid">Hybrid</option>
                          <option value="Onsite">Onsite</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {transitionError && (
                    <p className="text-xs font-medium text-red-600">
                      {transitionError}
                    </p>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="rounded-lg bg-blue-800 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      Konfirmasi
                    </button>
                  </div>
                </form>
              )}
            </section>

            {/* Daftar Persiapan (Nested Checklist Immutable) */}
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                  Daftar Persiapan
                </h3>
                <span className="text-xs font-semibold text-blue-800">
                  {completedTasks} / {totalTasks} selesai
                </span>
              </div>

              <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full bg-blue-700 transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <ul className="mb-4 space-y-2">
                {application.checklist.length === 0 ? (
                  <li className="rounded-lg border border-dashed border-slate-200 py-4 text-center text-xs text-slate-400">
                    Belum ada daftar tugas persiapan untuk lamaran ini.
                  </li>
                ) : (
                  application.checklist.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3.5 py-2.5"
                    >
                      <label className="flex flex-1 cursor-pointer items-center gap-2.5 text-sm">
                        <input
                          type="checkbox"
                          checked={item.done}
                          onChange={() =>
                            onToggleChecklist(application.id, item.id)
                          }
                          className="h-4 w-4 rounded border-slate-300 text-blue-700"
                        />
                        <span
                          className={
                            item.done
                              ? "text-slate-400 line-through"
                              : "text-slate-800"
                          }
                        >
                          {item.text}
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          onDeleteChecklist(application.id, item.id)
                        }
                        aria-label="Hapus item checklist"
                        className="text-xs text-slate-400 hover:text-red-600"
                      >
                        ✕
                      </button>
                    </li>
                  ))
                )}
              </ul>

              <form onSubmit={handleChecklistSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  placeholder="Tambah tugas persiapan baru..."
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-blue-950 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-900"
                >
                  Tambah
                </button>
              </form>
            </section>
          </div>

          {/* Kolom Kanan: Latihan Interview (Slot Boma) & Riwayat Aktivitas */}
          <div className="space-y-6 lg:col-span-5">
            {interviewPrepSlot}

            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="mb-3 text-xs font-bold tracking-wider text-slate-500 uppercase">
                Riwayat Aktivitas
              </h3>

              <form onSubmit={handleManualLogSubmit} className="mb-4 flex gap-2">
                <input
                  type="text"
                  value={manualNote}
                  onChange={(e) => setManualNote(e.target.value)}
                  placeholder="Tambah catatan manual..."
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs outline-none focus:border-blue-600"
                />
                <button
                  type="submit"
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Catat
                </button>
              </form>

              <ol className="relative ml-2 space-y-4 border-l border-slate-200 pl-4">
                {application.activityLogs.map((log) => (
                  <li key={log.id} className="relative">
                    <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-blue-700 ring-4 ring-white" />
                    <p className="text-[11px] font-medium text-slate-400">
                      {formatTimestamp(log.timestamp)}
                    </p>
                    <p className="text-sm text-slate-800">{log.message}</p>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
