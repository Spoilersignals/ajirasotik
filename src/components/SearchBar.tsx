"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { WARDS, JOB_TYPES, EDUCATION_LEVELS } from "@/lib/utils";

interface SearchBarProps {
  onSearch?: (filters: SearchFilters) => void;
}

interface SearchFilters {
  query: string;
  ward: string;
  jobType: string;
  educationLevel: string;
}

export default function SearchBar({ onSearch }: SearchBarProps) {
  const [filters, setFilters] = useState<SearchFilters>({
    query: "",
    ward: "",
    jobType: "",
    educationLevel: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch?.(filters);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl bg-white p-4 shadow-lg sm:p-6"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {/* Search Input */}
        <div className="relative sm:col-span-2 lg:col-span-2">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search jobs, training, skills..."
            value={filters.query}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, query: e.target.value }))
            }
            className="input-field pl-10"
          />
        </div>

        {/* Ward Filter */}
        <select
          value={filters.ward}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, ward: e.target.value }))
          }
          className="input-field"
        >
          <option value="">All Wards</option>
          {WARDS.map((ward) => (
            <option key={ward} value={ward}>
              {ward}
            </option>
          ))}
        </select>

        {/* Job Type Filter */}
        <select
          value={filters.jobType}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, jobType: e.target.value }))
          }
          className="input-field"
        >
          <option value="">All Job Types</option>
          {JOB_TYPES.map((type) => (
            <option key={type} value={type}>
              {type.replace("_", " ")}
            </option>
          ))}
        </select>

        {/* Education Level Filter */}
        <select
          value={filters.educationLevel}
          onChange={(e) =>
            setFilters((prev) => ({
              ...prev,
              educationLevel: e.target.value,
            }))
          }
          className="input-field hidden lg:block"
        >
          <option value="">All Education Levels</option>
          {EDUCATION_LEVELS.map((level) => (
            <option key={level} value={level}>
              {level}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-3 flex items-center justify-between lg:mt-4">
        {/* Mobile Education Filter */}
        <select
          value={filters.educationLevel}
          onChange={(e) =>
            setFilters((prev) => ({
              ...prev,
              educationLevel: e.target.value,
            }))
          }
          className="input-field w-auto lg:hidden"
        >
          <option value="">All Education Levels</option>
          {EDUCATION_LEVELS.map((level) => (
            <option key={level} value={level}>
              {level}
            </option>
          ))}
        </select>

        <button type="submit" className="btn-primary ml-auto flex items-center gap-2">
          <Search className="h-4 w-4" />
          Search
        </button>
      </div>
    </form>
  );
}
