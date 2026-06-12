import prisma from "@/lib/prisma";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { FilterPills } from "@/components/ui/FilterPills";
import { Input } from "@/components/ui/Input";
import { Pagination, PAGE_SIZE } from "@/components/ui/Pagination";
import { PlusCircle, Search, User } from "lucide-react";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import {
  buildCustomerOutstandingFilter,
  isCustomerFilter,
} from "@/lib/filters";
import { t } from "@/lib/i18n";
import type { Prisma } from "@prisma/client";

function buildCustomerSearchFilter(query: string): Prisma.CustomerWhereInput {
  return {
    OR: [
      { firstName: { contains: query, mode: "insensitive" } },
      { lastName: { contains: query, mode: "insensitive" } },
      { phoneNumber: { contains: query } },
    ],
  };
}

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; filter?: string; page?: string }>;
}) {
  const { q, filter, page: pageParam } = await searchParams;
  const activeFilter = isCustomerFilter(filter) ? filter : undefined;
  const requestedPage = Math.max(1, Number(pageParam) || 1);
  const filters = [
    q ? buildCustomerSearchFilter(q) : undefined,
    buildCustomerOutstandingFilter(activeFilter),
  ].filter(Boolean) as Prisma.CustomerWhereInput[];
  const where = filters.length > 0 ? { AND: filters } : undefined;

  const totalCount = await prisma.customer.count({ where });
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const currentPage = Math.min(requestedPage, totalPages);

  const customers = await prisma.customer.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: (currentPage - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    include: {
      _count: {
        select: { invoices: true, subscriptions: true }
      }
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">{t("customers.title")}</h2>
          <p className="text-gray-500 text-sm">{t("customers.subtitle")}</p>
        </div>
        <Link href="/customers/new">
          <Button className="flex items-center gap-2">
            <PlusCircle size={18} />
            {t("customers.newCustomer")}
          </Button>
        </Link>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex max-w-sm items-center gap-2">
          <form className="relative flex-1" action="/customers" method="GET">
            {activeFilter && <input type="hidden" name="filter" value={activeFilter} />}
            <Search className="absolute inset-s-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <Input
              name="q"
              placeholder={t("customers.searchPlaceholder")}
              defaultValue={q}
              className="ps-10"
              data-testid="customer-search"
            />
          </form>
        </div>
        <FilterPills
          basePath="/customers"
          active={activeFilter}
          options={[
            { value: "", label: t("filters.all") },
            { value: "outstanding", label: t("filters.outstanding") },
          ]}
          preserveParams={{ q }}
        />
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("common.name")}</TableHead>
              <TableHead>{t("common.phone")}</TableHead>
              <TableHead>{t("customers.joined")}</TableHead>
              <TableHead>{t("common.invoices")}</TableHead>
              <TableHead className="text-end">{t("common.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.map((customer) => (
              <TableRow key={customer.id}>
                <TableCell className="font-medium flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                    <User size={16} />
                  </div>
                  {customer.firstName} {customer.lastName}
                </TableCell>
                <TableCell>{customer.phoneNumber}</TableCell>
                <TableCell>{formatDate(customer.createdAt)}</TableCell>
                <TableCell>{customer._count.invoices}</TableCell>
                <TableCell className="text-end">
                  <div className="flex justify-end gap-2">
                    <Link href={`/customers/${customer.id}`}>
                      <Button variant="outline" size="sm">{t("common.view")}</Button>
                    </Link>
                    <Link href={`/customers/${customer.id}/edit`}>
                      <Button variant="ghost" size="sm">{t("common.edit")}</Button>
                    </Link>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {customers.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                  {q || activeFilter ? t("customers.noMatches") : t("customers.empty")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalCount={totalCount}
          basePath="/customers"
          preserveParams={{ q, filter: activeFilter }}
        />
      </div>
    </div>
  );
}
