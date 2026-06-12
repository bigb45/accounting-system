import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";

const PAGE_SIZE = 20;

type PaginationProps = {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  basePath: string;
  preserveParams?: Record<string, string | undefined>;
};

function buildHref(
  basePath: string,
  page: number,
  preserveParams?: Record<string, string | undefined>,
) {
  const params = new URLSearchParams();

  Object.entries(preserveParams ?? {}).forEach(([key, value]) => {
    if (value) {
      params.set(key, value);
    }
  });

  if (page > 1) {
    params.set("page", String(page));
  } else {
    params.delete("page");
  }

  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}

export function Pagination({
  currentPage,
  totalPages,
  totalCount,
  basePath,
  preserveParams,
}: PaginationProps) {
  if (totalCount === 0) {
    return null;
  }

  const start = (currentPage - 1) * PAGE_SIZE + 1;
  const end = Math.min(currentPage * PAGE_SIZE, totalCount);

  return (
    <div className="flex flex-col gap-3 border-t border-gray-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-gray-500">
        {t("pagination.showing")} {start}-{end} {t("pagination.of")} {totalCount}
      </p>

      {totalPages > 1 && (
        <div className="flex items-center gap-2">
          {currentPage > 1 ? (
            <Link href={buildHref(basePath, currentPage - 1, preserveParams)}>
              <Button variant="outline" size="sm" data-testid="pagination-prev">
                {t("pagination.previous")}
              </Button>
            </Link>
          ) : (
            <Button variant="outline" size="sm" disabled>
              {t("pagination.previous")}
            </Button>
          )}

          <span className="px-2 text-sm text-gray-600">
            {t("pagination.page")} {currentPage} {t("pagination.of")} {totalPages}
          </span>

          {currentPage < totalPages ? (
            <Link href={buildHref(basePath, currentPage + 1, preserveParams)}>
              <Button variant="outline" size="sm" data-testid="pagination-next">
                {t("pagination.next")}
              </Button>
            </Link>
          ) : (
            <Button variant="outline" size="sm" disabled>
              {t("pagination.next")}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export { PAGE_SIZE };
