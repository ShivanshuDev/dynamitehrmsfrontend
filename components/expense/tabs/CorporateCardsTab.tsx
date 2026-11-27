"use client";

import React, { useState } from "react";
import {
  CreditCard,
  Search,
  CheckCircle2,
  AlertCircle,
  Link2,
  IndianRupee,
  ShieldCheck,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { CorporateCardTransaction, ExpenseClaim } from "@/types/expense";
import { formatCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

interface CorporateCardsTabProps {
  transactions: CorporateCardTransaction[];
  claims: ExpenseClaim[];
  onMatchTransaction: (txId: string, claimId: string) => void;
  canReview?: boolean;
}

export function CorporateCardsTab({
  transactions,
  claims,
  onMatchTransaction,
  canReview = true,
}: CorporateCardsTabProps) {
  const [search, setSearch] = useState("");
  const [matchingTxId, setMatchingTxId] = useState<string | null>(null);

  const totalCardSpend = transactions.reduce((acc, t) => acc + (t.amount || 0), 0);
  const matchedCount = transactions.filter((t) => t.matchStatus === "matched").length;
  const unmatchedCount = transactions.filter((t) => t.matchStatus === "unmatched").length;
  const matchRate = transactions.length > 0 ? Math.round((matchedCount / transactions.length) * 100) : 0;

  const filtered = transactions.filter((t) => {
    const matchesSearch =
      search.trim() === "" ||
      t.cardholderName.toLowerCase().includes(search.toLowerCase()) ||
      t.merchant.toLowerCase().includes(search.toLowerCase()) ||
      t.cardLast4.includes(search) ||
      t.category.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  const handleAutoMatch = (tx: CorporateCardTransaction) => {
    // Look for a claim with similar amount and merchant
    const candidate = claims.find(
      (c) => Math.abs(c.amount - tx.amount) < 1 || c.merchantName.toLowerCase().includes(tx.merchant.toLowerCase())
    );

    if (candidate) {
      onMatchTransaction(tx.id, candidate.id);
      toast.success(`Transaction auto-matched to claim ${candidate.id}!`);
    } else {
      setMatchingTxId(tx.id);
    }
  };

  return (
    <div className="space-y-5">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Card Feed</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
              <CreditCard size={16} />
            </div>
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-black font-mono text-slate-900 dark:text-white truncate">
            {formatCurrency(totalCardSpend)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">{transactions.length} synced charges</p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Reconciliation Rate</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400">
              <ShieldCheck size={16} />
            </div>
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-black font-mono text-emerald-600 dark:text-emerald-400">
            {matchRate}%
          </p>
          <p className="mt-1 text-[11px] text-slate-400">{matchedCount} transactions matched</p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Missing Receipts</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400">
              <AlertCircle size={16} />
            </div>
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-black font-mono text-amber-600 dark:text-amber-400">
            {unmatchedCount}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Awaiting employee upload</p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Connected Feeds</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400">
              <RefreshCw size={16} />
            </div>
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-black font-mono text-indigo-600 dark:text-indigo-400">
            3 Banks
          </p>
          <p className="mt-1 text-[11px] text-slate-400">HDFC, AMEX & Mastercard</p>
        </div>
      </div>

      {/* Transaction Feed Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 p-3 dark:border-slate-800">
          <div className="relative flex-1 max-w-sm">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search cardholder, merchant, card digits..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-800 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Matched ({matchedCount})
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-amber-500" /> Unmatched ({unmatchedCount})
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-200">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Card & Cardholder</th>
                <th className="px-4 py-3">Merchant / Network</th>
                <th className="px-4 py-3">Transaction Date</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Reconciliation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((tx) => (
                <tr
                  key={tx.id}
                  className="group transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 font-mono text-[10px] font-bold">
                        {tx.cardNetwork === "VISA" ? "VI" : tx.cardNetwork === "AMEX" ? "AX" : "MC"}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">{tx.cardholderName}</p>
                        <span className="font-mono text-[10px] text-slate-400">•••• {tx.cardLast4}</span>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-800 dark:text-slate-200">{tx.merchant}</p>
                    <span className="text-[10px] text-slate-400">{tx.cardNetwork} Direct Feed</span>
                  </td>

                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {tx.transactionDate}
                  </td>

                  <td className="px-4 py-3">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {tx.category}
                    </span>
                  </td>

                  <td className="px-4 py-3 text-right">
                    <span className="font-mono font-extrabold text-slate-900 dark:text-white">
                      {formatCurrency(tx.amount)}
                    </span>
                  </td>

                  <td className="px-4 py-3 text-center">
                    {tx.matchStatus === "matched" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                        <CheckCircle2 size={11} />
                        Matched
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-700 dark:bg-amber-950/60 dark:text-amber-400">
                        <AlertCircle size={11} />
                        Unmatched
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-3 text-right">
                    {tx.matchStatus === "matched" ? (
                      <span className="font-mono text-[10.5px] text-slate-400">
                        Claim {tx.matchedClaimId || "Linked"}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleAutoMatch(tx)}
                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300 transition"
                      >
                        <Sparkles size={12} />
                        <span>Auto Match</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Match Selector Modal if no auto-candidate */}
      {matchingTxId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
            onClick={() => setMatchingTxId(null)}
          />
          <div className="relative w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Link Card Charge to Existing Receipt Claim
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Select an employee claim voucher to reconcile this card debit:
            </p>

            <div className="mt-3 max-h-60 overflow-y-auto space-y-2">
              {claims.map((c) => (
                <div
                  key={c.id}
                  onClick={() => {
                    onMatchTransaction(matchingTxId, c.id);
                    setMatchingTxId(null);
                    toast.success(`Matched to claim ${c.id}!`);
                  }}
                  className="flex items-center justify-between rounded-xl border border-slate-200 p-2.5 hover:border-indigo-500 cursor-pointer transition dark:border-slate-800 dark:hover:border-indigo-500"
                >
                  <div>
                    <span className="font-mono font-bold text-xs text-slate-900 dark:text-white">
                      {c.claimNumber || c.id} &bull; {c.merchantName}
                    </span>
                    <p className="text-[10px] text-slate-400">{c.employeeName} • {c.invoiceDate}</p>
                  </div>
                  <span className="font-mono font-bold text-xs text-indigo-600 dark:text-indigo-400">
                    {formatCurrency(c.amount)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setMatchingTxId(null)}
                className="rounded-xl border border-slate-200 px-4 py-1.5 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
