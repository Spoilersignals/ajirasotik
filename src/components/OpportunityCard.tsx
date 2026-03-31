import Link from "next/link";
import { MapPin, Clock } from "lucide-react";
import { cn, truncate, formatDate } from "@/lib/utils";

interface OpportunityCardProps {
  id: string;
  title: string;
  description: string;
  type: "job" | "training" | "scholarship";
  location: string;
  ward: string;
  deadline?: string | Date;
  salary?: string;
  tags?: string[];
}

const typeBadgeStyles: Record<OpportunityCardProps["type"], string> = {
  job: "bg-primary-100 text-primary-700",
  training: "bg-secondary-100 text-secondary-700",
  scholarship: "bg-accent-100 text-accent-700",
};

const typeLabels: Record<OpportunityCardProps["type"], string> = {
  job: "Job",
  training: "Training",
  scholarship: "Scholarship",
};

export default function OpportunityCard({
  id,
  title,
  description,
  type,
  location,
  ward,
  deadline,
  salary,
  tags = [],
}: OpportunityCardProps) {
  return (
    <div className="card flex flex-col">
      {/* Header */}
      <div className="mb-3 flex items-start justify-between gap-2">
        <span
          className={cn(
            "rounded-full px-3 py-1 text-xs font-semibold",
            typeBadgeStyles[type]
          )}
        >
          {typeLabels[type]}
        </span>
        {salary && (
          <span className="text-sm font-semibold text-gray-700">{salary}</span>
        )}
      </div>

      {/* Title & Description */}
      <h3 className="mb-2 text-lg font-semibold text-gray-900">{title}</h3>
      <p className="mb-4 text-sm leading-relaxed text-gray-600">
        {truncate(description, 120)}
      </p>

      {/* Meta */}
      <div className="mb-4 flex flex-wrap gap-3 text-sm text-gray-500">
        <span className="flex items-center gap-1">
          <MapPin className="h-4 w-4" />
          {location}, {ward}
        </span>
        {deadline && (
          <span className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {formatDate(deadline)}
          </span>
        )}
      </div>

      {/* Tags */}
      {tags.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-gray-100 px-2 py-0.5 text-xs text-gray-600"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="mt-auto flex gap-2 pt-2">
        <Link
          href={`/${type}s/${id}`}
          className="btn-outline flex-1 text-center text-sm"
        >
          View Details
        </Link>
        <Link
          href={`/${type}s/${id}`}
          className="btn-primary flex-1 text-center text-sm"
        >
          Apply Now
        </Link>
      </div>
    </div>
  );
}
