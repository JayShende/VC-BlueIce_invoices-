"use client";

import { Button } from "./ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import type { DairyStatementProps, DairyStatementRow } from "@/pdf/InvoicePDF";
import "dotenv/config";
import { useGetSheetMetaData } from "@/services/queries";
import { fetchData } from "@/services/api";
import { useGenerateInvoicesZip } from "@/services/mutations";
import { Spinner } from "./ui/spinner";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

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

function parseSheetData(data: SheetResponse): InvoiceRow[] {
  const [headers, ...rows] = data.values;
  return rows.map(
    (row) =>
      Object.fromEntries(
        headers.map((key, i) => [key, row[i] ?? ""]),
      ) as unknown as InvoiceRow,
  );
}

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const BILLING_MONTH_PATTERN =
  /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)_\d{2}$/;

function parseDate(
  dateStr: string,
): { day: number; month: number; year: number } | null {
  const datePart = dateStr.split(" ")[0];
  const parts = datePart.split("/");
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
  const shortYear = parsed.year.toString().slice(-2);
  return `${parsed.day}-${MONTH_NAMES[parsed.month - 1]}-${shortYear}`;
}

function deriveMonth(rows: InvoiceRow[]): string {
  const dateStr = rows.find((r) => r.Date)?.Date ?? "";
  const parsed = parseDate(dateStr);
  if (parsed) return `${MONTH_NAMES[parsed.month - 1]}-${parsed.year}`;
  return "May-2026";
}

function groupByCustomer(rows: InvoiceRow[]): DairyStatementProps[] {
  const grouped = new Map<string, InvoiceRow[]>();

  for (const row of rows) {
    const key = row.CustomerId;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(row);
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
        parseFloat(row["Total Amount"]) ||
        cowQty * cowRate + buffQty * buffRate;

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

const MainComponent = () => {
  const [fetchMeta, setFetchMeta] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);

  const queryClient = useQueryClient();
  const metaQuery = useGetSheetMetaData(fetchMeta);
  const downloadMutation = useGenerateInvoicesZip();

  const availableMonths: string[] =
    metaQuery.data?.sheets
      ?.map((s: { properties: { title: string } }) => s.properties.title)
      .filter((title: string) => BILLING_MONTH_PATTERN.test(title)) ?? [];

  const handleGenerate = async () => {
    if (!selectedMonth) return;
    setIsGenerating(true);
    try {
      const data = await queryClient.fetchQuery({
        queryKey: ["Billing_Data", selectedMonth],
        queryFn: () => fetchData(selectedMonth),
      });
      const invoices = groupByCustomer(parseSheetData(data));
      await downloadMutation.mutateAsync({ invoices, sheetKey: selectedMonth });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 max-w-sm">
      {!fetchMeta ? (
        <Button onClick={() => setFetchMeta(true)}>
          Load Available Months
        </Button>
      ) : metaQuery.isPending ? (
        <Button disabled>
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
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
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

          {isGenerating ? (
            <Button disabled>
              <Spinner data-icon="inline-start" />
              Please wait...
            </Button>
          ) : (
            <Button disabled={!selectedMonth} onClick={handleGenerate}>
              Generate Bulk Invoices
            </Button>
          )}
        </>
      )}
    </div>
  );
};

export default MainComponent;
