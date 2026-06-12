import Link from "next/link";
import { cn } from "@/lib/utils";

type FilterPill = {
  value: string;
  label: string;
};

type FilterPillsProps = {
  options: FilterPill[];
  active?: string;
  basePath: string;
  paramName?: string;
  preserveParams?: Record<string, string | undefined>;
};

function buildHref({
  basePath,
  paramName,
  value,
  preserveParams,
}: {
  basePath: string;
  paramName: string;
  value: string;
  preserveParams?: Record<string, string | undefined>;
}) {
  const params = new URLSearchParams();

  Object.entries(preserveParams ?? {}).forEach(([key, paramValue]) => {
    if (paramValue) {
      params.set(key, paramValue);
    }
  });

  if (value) {
    params.set(paramName, value);
  } else {
    params.delete(paramName);
  }

  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}

export function FilterPills({
  options,
  active,
  basePath,
  paramName = "filter",
  preserveParams,
}: FilterPillsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {options.map((option) => {
        const isActive = (active ?? "") === option.value;

        return (
          <Link
            key={option.value || "all"}
            href={buildHref({
              basePath,
              paramName,
              value: option.value,
              preserveParams,
            })}
            className={cn(
              "inline-flex h-8 items-center justify-center rounded-md px-3 text-xs font-medium transition-colors",
              isActive
                ? "bg-primary text-white hover:bg-primary/90"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200",
            )}
          >
            {option.label}
          </Link>
        );
      })}
    </div>
  );
}
