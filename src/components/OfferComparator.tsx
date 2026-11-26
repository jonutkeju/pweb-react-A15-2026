import React, { useState } from "react";
import type { Application } from "../types/application";
import {
  calculateOfferScore,
  formatRupiah,
} from "../utils/applicationHelpers";

interface OfferComparatorProps {
  applications: Application[];
  kaptenSkills: string[];
}

export const OfferComparator: React.FC<OfferComparatorProps> = ({
  applications,
  kaptenSkills,
}) => {
  const offers = applications.filter((app) => app.status === "OFFER");

  const [selectedAId, setSelectedAId] = useState<string>("");
  const [selectedBId, setSelectedBId] = useState<string>("");

  if (offers.length < 2) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <h2 className="text-lg font-bold text-slate-900">
          Bandingkan Offer Magang
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
          Kamu saat ini memiliki <strong>{offers.length}</strong> lamaran
          berstatus <strong>OFFER</strong>. Dibutuhkan minimal{" "}
          <strong>2 offer</strong> untuk menggunakan fitur Offer Comparator.
        </p>
      </div>
    );
  }

  const offerA =
    offers.find((o) => o.id === selectedAId) ?? offers[0];
  const offerB =
    offers.find((o) => o.id === selectedBId && o.id !== offerA.id) ??
    offers.find((o) => o.id !== offerA.id) ??
    offers[1];

  const maxSalary = Math.max(
    offerA.salaryOffer ?? 0,
    offerB.salaryOffer ?? 0
  );

  const scoreA = calculateOfferScore(offerA, maxSalary, kaptenSkills);
  const scoreB = calculateOfferScore(offerB, maxSalary, kaptenSkills);

  const isAWinner = scoreA.totalScore > scoreB.totalScore;
  const isBWinner = scoreB.totalScore > scoreA.totalScore;
  const isTie = Math.abs(scoreA.totalScore - scoreB.totalScore) < 0.05;

  const renderOfferCard = (
    offer: Application,
    breakdown: ReturnType<typeof calculateOfferScore>,
    isRecommended: boolean
  ) => (
    <div
      className={`rounded-xl border bg-white p-6 transition ${
        isRecommended
          ? "border-t-4 border-slate-200 border-t-blue-700 shadow-sm"
          : "border-slate-200"
      }`}
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">{offer.company}</h3>
          <p className="text-sm text-slate-500">{offer.role}</p>
        </div>
        {isRecommended && (
          <span className="rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800">
            {isTie ? "Skor Seimbang" : "Rekomendasi Terbaik"}
          </span>
        )}
      </div>

      <div className="divide-y divide-slate-100 text-sm">
        <div className="flex items-center justify-between py-3">
          <span className="text-slate-500">Uang Saku / Bulan</span>
          <span className="font-semibold text-slate-900">
            {formatRupiah(offer.salaryOffer ?? 0)}
          </span>
          <span className="font-mono text-xs font-semibold text-slate-600">
            {breakdown.salaryWeighted.toFixed(1)} / 50
          </span>
        </div>

        <div className="flex items-center justify-between py-3">
          <span className="text-slate-500">Mode Kerja</span>
          <span className="font-semibold text-slate-900">
            {offer.workMode} ({breakdown.workModeBase})
          </span>
          <span className="font-mono text-xs font-semibold text-slate-600">
            {breakdown.workModeWeighted.toFixed(1)} / 25
          </span>
        </div>

        <div className="flex items-center justify-between py-3">
          <span className="text-slate-500">Kecocokan Skill</span>
          <span className="font-semibold text-slate-900">
            {breakdown.skillMatchPercent}% ({breakdown.matchedCount} dari{" "}
            {breakdown.totalRequired} skill)
          </span>
          <span className="font-mono text-xs font-semibold text-slate-600">
            {breakdown.skillWeighted.toFixed(1)} / 25
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
        <span className="text-xs font-bold tracking-wider text-slate-600 uppercase">
          Total Skor Berbobot
        </span>
        <span
          className={`text-2xl font-extrabold ${
            isRecommended ? "text-blue-900" : "text-slate-800"
          }`}
        >
          {breakdown.totalScore.toFixed(1)}
        </span>
      </div>
    </div>
  );

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Bandingkan Offer Magang
          </h2>
          <p className="text-xs text-slate-500">
            Bobot penilaian: Uang Saku 50% • Mode Kerja 25% • Kecocokan Skill 25%
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Pilih Offer A"
            value={offerA.id}
            onChange={(e) => setSelectedAId(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800"
          >
            {offers.map((o) => (
              <option key={o.id} value={o.id} disabled={o.id === offerB.id}>
                Offer A: {o.company} ({o.role})
              </option>
            ))}
          </select>

          <span className="text-xs font-semibold text-slate-400">vs</span>

          <select
            aria-label="Pilih Offer B"
            value={offerB.id}
            onChange={(e) => setSelectedBId(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800"
          >
            {offers.map((o) => (
              <option key={o.id} value={o.id} disabled={o.id === offerA.id}>
                Offer B: {o.company} ({o.role})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {renderOfferCard(offerA, scoreA, isAWinner || isTie)}
        {renderOfferCard(offerB, scoreB, isBWinner || isTie)}
      </div>
    </section>
  );
};
