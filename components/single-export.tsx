"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "./ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Spinner } from "./ui/spinner";
import { useGetSheetMetaData } from "@/services/queries";
import { fetchData, downloadSingleInvoice } from "@/services/api";
import type { DairyStatementProps, DairyStatementRow } from "@/pdf/InvoicePDF";

interface SheetResponse {
  range: string;
  majorDimension: string;
  values: string[][];
}

interface InvoiceRow {
  Id: string;
  "S.No": string;
  CustomerId: string;
  CustomerName: string;
  "Cow(Gir)": string;
  Buffalo: string;
  Date: string;
  "Cow Rate": string;
  "Buffalo Rate": string;
  "Total Amount": string;
}

const BILLING_MONTH_PATTERN =
  /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)_\d{2}$/;

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function parseDate(dateStr: string): { day: number; month: number; year: number } | null {
  const parts = dateStr.split(" ")[0].split("/");
  if (parts.length !== 3) return null;
  const month = parseInt(parts[0], 10);
  const day = parseInt(parts[1], 10);
  const year = parseInt(parts[2], 10);
  if (month < 1 || month > 12) return null;
  return { day, month, year };
}

function formatDate(dateStr: string): string {
  const parsed = parseDate(dateStr);
  if (!parsed) return dateStr;
  return `${parsed.day}-${MONTH_NAMES[parsed.month - 1]}-${parsed.year.toString().slice(-2)}`;
}

function deriveMonth(rows: InvoiceRow[]): string {
  const parsed = parseDate(rows.find((r) => r.Date)?.Date ?? "");
  if (parsed) return `${MONTH_NAMES[parsed.month - 1]}-${parsed.year}`;
  return "";
}

function parseSheetData(data: SheetResponse): InvoiceRow[] {
  const [headers, ...rows] = data.values;
  return rows.map(
    (row) =>
      Object.fromEntries(
        headers.map((key, i) => [key, row[i] ?? ""]),
      ) as unknown as InvoiceRow,
  );
}

function groupByCustomer(rows: InvoiceRow[]): DairyStatementProps[] {
  const grouped = new Map<string, InvoiceRow[]>();
  for (const row of rows) {
    if (!grouped.has(row.CustomerId)) grouped.set(row.CustomerId, []);
    grouped.get(row.CustomerId)!.push(row);
  }

  const month = deriveMonth(rows);

  return Array.from(grouped.entries()).map(([customerId, customerRows]) => {
    const first = customerRows[0];
    let sNoCounter = 1;
    const statementRows: DairyStatementRow[] = [];

    for (const row of customerRows) {
      const cowQty = parseFloat(row["Cow(Gir)"]) || 0;
      const buffQty = parseFloat(row["Buffalo"]) || 0;
      const cowRate = parseFloat(row["Cow Rate"]) || 0;
      const buffRate = parseFloat(row["Buffalo Rate"]) || 0;
      const amount =
        parseFloat(row["Total Amount"]) || cowQty * cowRate + buffQty * buffRate;

      if (cowQty > 0 || buffQty > 0) {
        statementRows.push({
          sNo: sNoCounter++,
          cowQty,
          buffQty,
          date: formatDate(row.Date),
          cowRate,
          buffRate,
          amount,
        });
      }
    }

    const totalAmount = parseFloat(
      statementRows.reduce((sum, r) => sum + r.amount, 0).toFixed(2),
    );

    return {
      invoiceNo: customerId,
      customerName: first.CustomerName,
      month,
      rows: statementRows,
      totalAmount,
    };
  });
}

const SingleExport = () => {
  const [fetchMeta, setFetchMeta] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState<string>("");
  const [invoices, setInvoices] = useState<DairyStatementProps[] | null>(null);
  const [loadingMonth, setLoadingMonth] = useState(false);
  const [monthError, setMonthError] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const queryClient = useQueryClient();
  const metaQuery = useGetSheetMetaData(fetchMeta);

  const availableMonths: string[] =
    metaQuery.data?.sheets
      ?.map((s: { properties: { title: string } }) => s.properties.title)
      .filter((title: string) => BILLING_MONTH_PATTERN.test(title)) ?? [];

  const handleMonthChange = async (month: string) => {
    setSelectedMonth(month);
    setInvoices(null);
    setMonthError(false);
    setLoadingMonth(true);
    try {
      const data = await queryClient.fetchQuery({
        queryKey: ["Billing_Data", month],
        queryFn: () => fetchData(month),
      });
      setInvoices(groupByCustomer(parseSheetData(data)));
    } catch {
      setMonthError(true);
    } finally {
      setLoadingMonth(false);
    }
  };

  const handleDownload = async (invoice: DairyStatementProps) => {
    setDownloadingId(invoice.invoiceNo);
    try {
      const blob = await downloadSingleInvoice(invoice);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${invoice.customerName}_${invoice.invoiceNo}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {!fetchMeta ? (
        <div>
          <Button onClick={() => setFetchMeta(true)}>Load Available Months</Button>
        </div>
      ) : metaQuery.isPending ? (
        <Button disabled className="w-fit">
          <Spinner data-icon="inline-start" />
          Loading months...
        </Button>
      ) : metaQuery.isError ? (
        <div className="text-sm text-destructive">
          Failed to load months.{" "}
          <button className="underline" onClick={() => metaQuery.refetch()}>
            Retry
          </button>
        </div>
      ) : (
        <>
          <div className="max-w-xs">
            <Select value={selectedMonth} onValueChange={handleMonthChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select billing month" />
              </SelectTrigger>
              <SelectContent>
                {availableMonths.map((month) => (
                  <SelectItem key={month} value={month}>
                    {month}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {loadingMonth && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Spinner />
              Loading customers...
            </div>
          )}

          {monthError && (
            <p className="text-sm text-destructive">
              Failed to load data for {selectedMonth}. Please try again.
            </p>
          )}

          {invoices && invoices.length > 0 && (
            <div className="rounded-lg border border-border overflow-hidden shadow-sm">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/60 hover:bg-muted/60 border-b border-border">
                    <TableHead className="border-r border-border font-semibold text-foreground px-4 py-3">
                      #
                    </TableHead>
                    <TableHead className="border-r border-border font-semibold text-foreground px-4 py-3">
                      Customer Name
                    </TableHead>
                    <TableHead className="border-r border-border font-semibold text-foreground px-4 py-3">
                      Month
                    </TableHead>
                    <TableHead className="border-r border-border font-semibold text-foreground text-right px-4 py-3">
                      Amount (₹)
                    </TableHead>
                    <TableHead className="font-semibold text-foreground text-center px-4 py-3">
                      Action
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map((invoice, idx) => (
                    <TableRow
                      key={invoice.invoiceNo}
                      className="border-b border-border last:border-0 even:bg-muted/20"
                    >
                      <TableCell className="border-r border-border px-4 py-3 text-muted-foreground w-10">
                        {idx + 1}
                      </TableCell>
                      <TableCell className="border-r border-border px-4 py-3 font-medium">
                        {invoice.customerName}
                      </TableCell>
                      <TableCell className="border-r border-border px-4 py-3 text-muted-foreground">
                        {invoice.month}
                      </TableCell>
                      <TableCell className="border-r border-border px-4 py-3 text-right tabular-nums font-medium">
                        {invoice.totalAmount.toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                        })}
                      </TableCell>
                      <TableCell className="px-4 py-3 text-center">
                        <Button
                          size="sm"
                          className="min-w-28"
                          disabled={downloadingId === invoice.invoiceNo}
                          onClick={() => handleDownload(invoice)}
                        >
                          {downloadingId === invoice.invoiceNo ? (
                            <>
                              <Spinner data-icon="inline-start" />
                              Downloading...
                            </>
                          ) : (
                            "Download PDF"
                          )}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {invoices && invoices.length === 0 && !loadingMonth && (
            <p className="text-sm text-muted-foreground">
              No invoices found for {selectedMonth}.
            </p>
          )}
        </>
      )}
    </div>
  );
};

export default SingleExport;
