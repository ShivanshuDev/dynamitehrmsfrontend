"use client";

import React, { useState } from "react";
import { Employee, EmployeeDocument } from "@/types/employee";
import { FileText, Upload, Download, Eye, ShieldCheck, Plus } from "lucide-react";
import toast from "react-hot-toast";

export function EmployeeDocuments({ employee }: { employee: Employee }) {
  const [documents, setDocuments] = useState<EmployeeDocument[]>(
    employee.documents || [
      { id: "doc-1", title: "Employment Agreement.pdf", type: "contract", fileSize: "2.1 MB", uploadDate: "2021-04-01", fileUrl: "#" },
      { id: "doc-2", title: "Government Identity Verified.pdf", type: "id_proof", fileSize: "940 KB", uploadDate: "2021-04-02", fileUrl: "#" },
      { id: "doc-3", title: "Signed NDA Agreement.pdf", type: "contract", fileSize: "1.4 MB", uploadDate: "2021-04-02", fileUrl: "#" },
    ]
  );

  const handleSimulateUpload = () => {
    const newDoc: EmployeeDocument = {
      id: `doc-${Date.now()}`,
      title: "Performance_Assessment_2026.pdf",
      type: "certification",
      fileSize: "1.6 MB",
      uploadDate: new Date().toISOString().split("T")[0],
      fileUrl: "#",
    };
    setDocuments([newDoc, ...documents]);
    toast.success("Document uploaded and encrypted in vault!");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Employee Document Vault
          </h3>
          <p className="text-xs text-slate-400">
            Encrypted compliance files, contracts, and certifications
          </p>
        </div>

        <button
          type="button"
          onClick={handleSimulateUpload}
          className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 transition hover:bg-indigo-700 active:scale-95"
        >
          <Upload size={14} />
          <span>Upload Document</span>
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {documents.map((doc) => (
          <div
            key={doc.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                  <FileText size={20} />
                </div>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {doc.type.replace("_", " ")}
                </span>
              </div>

              <h4 className="mt-3 truncate text-xs font-bold text-slate-900 dark:text-white" title={doc.title}>
                {doc.title}
              </h4>
              <p className="mt-1 text-[11px] text-slate-400">
                {doc.fileSize} • Uploaded {doc.uploadDate}
              </p>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
              <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                <ShieldCheck size={12} />
                <span>Verified</span>
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => toast.success(`Opening preview for ${doc.title}`)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
                  title="View"
                >
                  <Eye size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => toast.success(`Downloading ${doc.title}`)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
                  title="Download"
                >
                  <Download size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
