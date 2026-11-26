import { useCallback } from "react";
import { useLocalStorage } from "./useLocalStorage";
import type {
  ActivityLog,
  Application,
  ApplicationStatus,
  NewApplicationInput,
  StatusTransitionPayload,
} from "../types/application";
import {
  canTransition as canTransitionStatus,
  isDuplicateApplication,
} from "../utils/applicationState";
import {
  STATUS_LABELS,
} from "../utils/applicationHelpers";

export interface ActionResult {
  ok: boolean;
  error?: string;
}

export function useApplications() {
  const {
    value: applications,
    setValue: setApplications,
    error: storageError,
    isReady: applicationsReady,
  } = useLocalStorage<Application[]>("applications", []);

  // Dipakai oleh Form Manual (Jude) & Simpan ke Wishlist (Orang 1)
  const addApplication = useCallback(
    (input: NewApplicationInput): ActionResult => {
      const company = input.company.trim();
      const role = input.role.trim();

      if (!company || !role) {
        return { ok: false, error: "Perusahaan dan posisi wajib diisi." };
      }

      if (isDuplicateApplication(applications, company, role)) {
        return {
          ok: false,
          error: `Lamaran untuk ${role} di ${company} sudah terdaftar.`,
        };
      }

      if (input.status === "APPLIED") {
        if (!input.cvVersion?.trim() || !input.appliedDate?.trim()) {
          return {
            ok: false,
            error: "Versi CV dan tanggal melamar wajib diisi untuk status APPLIED.",
          };
        }
      }

      const nowIso = new Date().toISOString();
      const defaultLogMessage =
        input.initialLogMessage ??
        (input.status === "APPLIED"
          ? `Lamaran dikirim (CV: ${input.cvVersion?.trim()})`
          : "Disimpan ke Wishlist");

      const newApp: Application = {
        id: crypto.randomUUID(),
        company,
        role,
        workMode: input.workMode,
        status: input.status,
        requiredSkills: input.requiredSkills,
        cvVersion: input.status === "APPLIED" ? input.cvVersion?.trim() : undefined,
        appliedDate: input.status === "APPLIED" ? input.appliedDate : undefined,
        lastUpdatedAt: nowIso,
        checklist: [],
        activityLogs: [
          {
            id: crypto.randomUUID(),
            timestamp: nowIso,
            message: defaultLogMessage,
          },
        ],
      };

      setApplications((prev) => [newApp, ...prev]);
      return { ok: true };
    },
    [applications, setApplications]
  );

  // Transisi Status Ketat (State Machine) + Auto Activity Log
  const transitionStatus = useCallback(
    (
      appId: string,
      nextStatus: ApplicationStatus,
      payload?: StatusTransitionPayload
    ): ActionResult => {
      const target = applications.find((a) => a.id === appId);
      if (!target) {
        return { ok: false, error: "Lamaran tidak ditemukan." };
      }

      if (!canTransitionStatus(target.status, nextStatus)) {
        return {
          ok: false,
          error: `Transisi dari ${STATUS_LABELS[target.status]} ke ${STATUS_LABELS[nextStatus]} tidak diizinkan.`,
        };
      }

      if (nextStatus === "APPLIED") {
        if (!payload?.cvVersion?.trim() || !payload?.appliedDate?.trim()) {
          return {
            ok: false,
            error: "Versi CV dan tanggal melamar wajib diisi.",
          };
        }
      }

      if (nextStatus === "INTERVIEW") {
        if (!payload?.interviewDateTime?.trim()) {
          return {
            ok: false,
            error: "Jadwal interview wajib diisi.",
          };
        }
      }

      if (nextStatus === "OFFER") {
        if (!payload?.salaryOffer || payload.salaryOffer <= 0 || !payload.workMode) {
          return {
            ok: false,
            error: "Nominal uang saku (> 0) dan mode kerja wajib diisi.",
          };
        }
      }

      const nowIso = new Date().toISOString();
      let logMessage = `Status pindah ke ${STATUS_LABELS[nextStatus]}`;
      if (nextStatus === "APPLIED" && payload?.cvVersion) {
        logMessage = `Lamaran dikirim (CV: ${payload.cvVersion.trim()})`;
      } else if (nextStatus === "INTERVIEW" && payload?.interviewDateTime) {
        logMessage = `Pindah ke Interview (jadwal ${payload.interviewDateTime.replace("T", ", ")})`;
      } else if (nextStatus === "OFFER" && payload?.salaryOffer) {
        logMessage = `Menerima Offer (${payload.workMode}, Rp ${payload.salaryOffer.toLocaleString("id-ID")})`;
      }

      const newLog: ActivityLog = {
        id: crypto.randomUUID(),
        timestamp: nowIso,
        message: logMessage,
      };

      setApplications((prev) =>
        prev.map((app) => {
          if (app.id !== appId) return app;
          return {
            ...app,
            status: nextStatus,
            lastUpdatedAt: nowIso,
            cvVersion:
              nextStatus === "APPLIED"
                ? payload?.cvVersion?.trim()
                : app.cvVersion,
            appliedDate:
              nextStatus === "APPLIED" ? payload?.appliedDate : app.appliedDate,
            interviewDateTime:
              nextStatus === "INTERVIEW"
                ? payload?.interviewDateTime
                : app.interviewDateTime,
            salaryOffer:
              nextStatus === "OFFER" ? payload?.salaryOffer : app.salaryOffer,
            workMode:
              nextStatus === "OFFER" && payload?.workMode
                ? payload.workMode
                : app.workMode,
            activityLogs: [newLog, ...app.activityLogs],
          };
        })
      );

      return { ok: true };
    },
    [applications, setApplications]
  );

  // Nested Checklist (Immutable Updates)
  const addChecklistItem = useCallback(
    (appId: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      setApplications((prev) =>
        prev.map((app) =>
          app.id === appId
            ? {
                ...app,
                checklist: [
                  ...app.checklist,
                  { id: crypto.randomUUID(), text: trimmed, done: false },
                ],
              }
            : app
        )
      );
    },
    [setApplications]
  );

  const toggleChecklistItem = useCallback(
    (appId: string, itemId: string) => {
      setApplications((prev) =>
        prev.map((app) =>
          app.id === appId
            ? {
                ...app,
                checklist: app.checklist.map((item) =>
                  item.id === itemId ? { ...item, done: !item.done } : item
                ),
              }
            : app
        )
      );
    },
    [setApplications]
  );

  const deleteChecklistItem = useCallback(
    (appId: string, itemId: string) => {
      setApplications((prev) =>
        prev.map((app) =>
          app.id === appId
            ? {
                ...app,
                checklist: app.checklist.filter((item) => item.id !== itemId),
              }
            : app
        )
      );
    },
    [setApplications]
  );

  // Catatan Manual Activity Log
  const addManualActivityLog = useCallback(
    (appId: string, message: string) => {
      const trimmed = message.trim();
      if (!trimmed) return;

      const newLog: ActivityLog = {
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        message: trimmed,
      };

      setApplications((prev) =>
        prev.map((app) =>
          app.id === appId
            ? { ...app, activityLogs: [newLog, ...app.activityLogs] }
            : app
        )
      );
    },
    [setApplications]
  );

  // Callback untuk Boma (Fitur 3: Simulasi +15 Hari)
  const simulateGhostingDays = useCallback(
    (appId: string, days: number = 15) => {
      const msToSubtract = days * 24 * 60 * 60 * 1000;
      setApplications((prev) =>
        prev.map((app) => {
          if (app.id !== appId) return app;
          if (app.status !== "APPLIED" && app.status !== "SCREENING") return app;
          const shiftedIso = new Date(
            new Date(app.lastUpdatedAt).getTime() - msToSubtract
          ).toISOString();
          return {
            ...app,
            lastUpdatedAt: shiftedIso,
          };
        })
      );
    },
    [setApplications]
  );

  // Callback untuk Boma (Fitur 6: Hapus & Undo 5 Detik)
  const deleteApplication = useCallback(
    (appId: string): { deletedApp: Application; index: number } | null => {
      const index = applications.findIndex((a) => a.id === appId);
      if (index === -1) return null;
      const deletedApp = applications[index];
      setApplications((prev) => prev.filter((a) => a.id !== appId));
      return { deletedApp, index };
    },
    [applications, setApplications]
  );

  const restoreApplication = useCallback(
    (app: Application, index?: number) => {
      setApplications((prev) => {
        if (prev.some((item) => item.id === app.id)) return prev;
        if (index === undefined || index < 0 || index > prev.length) {
          return [app, ...prev];
        }
        const copy = [...prev];
        copy.splice(index, 0, app);
        return copy;
      });
    },
    [setApplications]
  );

  return {
    applications,
    storageError,
    applicationsReady,
    addApplication,
    transitionStatus,
    addChecklistItem,
    toggleChecklistItem,
    deleteChecklistItem,
    addManualActivityLog,
    simulateGhostingDays,
    deleteApplication,
    restoreApplication,
  };
}
