"use client";

import { Search, X } from "lucide-react";
import { useEffect, useState } from "react";

interface EmployeeSearchProps {
  onSearch: (value: string) => void;
}

export default function EmployeeSearch({
  onSearch,
}: EmployeeSearchProps) {
  const [search, setSearch] = useState("");

  // Debounce Search
  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(search);
    }, 500);

    return () => clearTimeout(timer);
  }, [search, onSearch]);

  function clearSearch() {
    setSearch("");
    onSearch("");
  }

  return (
    <div className="relative w-full lg:w-96">
      <Search
        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
        size={20}
      />

      <input
        type="text"
        placeholder="Search employee..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="h-12 w-full rounded-xl border border-gray-300 bg-white pl-12 pr-12 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
      />

      {search && (
        <button
          onClick={clearSearch}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500"
        >
          <X size={18} />
        </button>
      )}
    </div>
  );
}