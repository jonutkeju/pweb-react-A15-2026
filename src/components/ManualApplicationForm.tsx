import React, { useRef, useState } from "react";
import type {
  Application,
  NewApplicationInput,
  WorkMode,
} from "../types/application";
import type { ActionResult } from "../hooks/useApplications";
import { isDuplicateApplication } from "../utils/applicationState";

interface ManualApplicationFormProps {
  applications: Application[];
  onSubmitApplication: (input: NewApplicationInput) => ActionResult;
  onClose?: () => void;
}

type FormFieldKey =
  | "company"
  | "role"
  | "requiredSkills"
  | "cvVersion"
  | "appliedDate";

export const ManualApplicationForm: React.FC<ManualApplicationFormProps> = ({
  applications,
  onSubmitApplication,
  onClose,
}) => {
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [workMode, setWorkMode] = useState<WorkMode>("Remote");
  const [status, setStatus] = useState<"WISHLIST" | "APPLIED">("WISHLIST");
  const [skillsText, setSkillsText] = useState("");
  const [cvVersion, setCvVersion] = useState("");
  const [appliedDate, setAppliedDate] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorField, setErrorField] = useState<FormFieldKey | null>(null);

  const companyRef = useRef<HTMLInputElement>(null);
  const roleRef = useRef<HTMLInputElement>(null);
  const skillsRef = useRef<HTMLInputElement>(null);
  const cvVersionRef = useRef<HTMLInputElement>(null);
  const appliedDateRef = useRef<HTMLInputElement>(null);

  const focusField = (field: FormFieldKey) => {
    setErrorField(field);
    switch (field) {
      case "company":
        companyRef.current?.focus();
        break;
      case "role":
        roleRef.current?.focus();
        break;
      case "requiredSkills":
        skillsRef.current?.focus();
        break;
      case "cvVersion":
        cvVersionRef.current?.focus();
        break;
      case "appliedDate":
        appliedDateRef.current?.focus();
        break;
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setErrorField(null);

    if (!company.trim()) {
      setErrorMessage("Nama perusahaan tidak boleh kosong.");
      focusField("company");
      return;
    }

    if (!role.trim()) {
      setErrorMessage("Posisi / role tidak boleh kosong.");
      focusField("role");
      return;
    }

    if (isDuplicateApplication(applications, company, role)) {
      setErrorMessage(
        `Duplikat terdeteksi: Lamaran "${role.trim()}" di "${company.trim()}" sudah ada.`
      );
      focusField("company");
      return;
    }

    const parsedSkills = Array.from(
      new Set(
        skillsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      )
    );

    if (parsedSkills.length === 0) {
      setErrorMessage("Masukkan minimal 1 required skill (pisahkan dengan koma).");
      focusField("requiredSkills");
      return;
    }

    if (status === "APPLIED") {
      if (!cvVersion.trim()) {
        setErrorMessage("Versi CV wajib diisi jika status awal APPLIED.");
        focusField("cvVersion");
        return;
      }
      if (!appliedDate.trim()) {
        setErrorMessage("Tanggal melamar wajib diisi jika status awal APPLIED.");
        focusField("appliedDate");
        return;
      }
    }

    const result = onSubmitApplication({
      company,
      role,
      workMode,
      status,
      requiredSkills: parsedSkills,
      cvVersion: status === "APPLIED" ? cvVersion : undefined,
      appliedDate: status === "APPLIED" ? appliedDate : undefined,
    });

    if (!result.ok) {
      setErrorMessage(result.error ?? "Gagal menyimpan lamaran.");
      focusField("company");
      return;
    }

    // Reset form setelah berhasil
    setCompany("");
    setRole("");
    setWorkMode("Remote");
    setStatus("WISHLIST");
    setSkillsText("");
    setCvVersion("");
    setAppliedDate("");
    onClose?.();
  };

  const inputBorderClass = (field: FormFieldKey) =>
    errorField === field
      ? "border-red-500 ring-2 ring-red-200"
      : "border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h2 className="text-lg font-bold text-slate-900">
          Catat Lamaran Manual
        </h2>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2.5 py-1 text-sm text-slate-500 hover:bg-slate-100"
          >
            Tutup
          </button>
        )}
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700"
        >
          {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Perusahaan <span className="text-red-500">*</span>
          </label>
          <input
            ref={companyRef}
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Contoh: Nusantara Cloud Tech"
            className={`w-full rounded-lg border px-3 py-2 text-sm outline-none transition ${inputBorderClass("company")}`}
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Posisi / Role <span className="text-red-500">*</span>
          </label>
          <input
            ref={roleRef}
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Contoh: Frontend Engineering Intern"
            className={`w-full rounded-lg border px-3 py-2 text-sm outline-none transition ${inputBorderClass("role")}`}
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Mode Kerja
          </label>
          <select
            value={workMode}
            onChange={(e) => setWorkMode(e.target.value as WorkMode)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          >
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="Onsite">Onsite</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Status Awal
          </label>
          <select
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as "WISHLIST" | "APPLIED")
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          >
            <option value="WISHLIST">WISHLIST</option>
            <option value="APPLIED">APPLIED</option>
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Required Skills (pisahkan dengan koma){" "}
          <span className="text-red-500">*</span>
        </label>
        <input
          ref={skillsRef}
          type="text"
          value={skillsText}
          onChange={(e) => setSkillsText(e.target.value)}
          placeholder="React, TypeScript, CSS, Git"
          className={`w-full rounded-lg border px-3 py-2 text-sm outline-none transition ${inputBorderClass("requiredSkills")}`}
        />
      </div>

      {status === "APPLIED" && (
        <div className="grid grid-cols-1 gap-4 rounded-lg border border-blue-100 bg-blue-50/50 p-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Versi CV <span className="text-red-500">*</span>
            </label>
            <input
              ref={cvVersionRef}
              type="text"
              value={cvVersion}
              onChange={(e) => setCvVersion(e.target.value)}
              placeholder="Contoh: Kapten-CV-v2.pdf"
              className={`w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none transition ${inputBorderClass("cvVersion")}`}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Tanggal Melamar <span className="text-red-500">*</span>
            </label>
            <input
              ref={appliedDateRef}
              type="date"
              value={appliedDate}
              onChange={(e) => setAppliedDate(e.target.value)}
              className={`w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none transition ${inputBorderClass("appliedDate")}`}
            />
          </div>
        </div>
      )}

      <div className="flex justify-end gap-2 pt-2">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Batal
          </button>
        )}
        <button
          type="submit"
          className="rounded-lg bg-blue-900 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800"
        >
          Simpan Lamaran
        </button>
      </div>
    </form>
  );
};
