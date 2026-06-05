"use client";

import axios from "axios";
import { Button } from "./ui/button";
import type { DairyStatementProps, DairyStatementRow } from "@/pdf/InvoicePDF";
import "dotenv/config";
import { useGetData } from "@/services/queries";
import { useGenerateInvoicesZip } from "@/services/mutations";
import { Spinner } from "./ui/spinner";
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

// const { NEXT_PUBLIC_SHEET_ID } = process.env;
// const { NEXT_PUBLIC_GCP_API_KEY } = process.env;

const MainComponent = () => {
  const downloadInvoicesMutations = useGenerateInvoicesZip();
  const sheetKey = "Apr_26";
  const getDataQuery = useGetData(sheetKey);

  if (getDataQuery.isPending) {
    return <div>Loading......</div>;
  }
  if (getDataQuery.isError) {
    return <span>Some Error</span>;
  }
  const invoices = groupByCustomer(parseSheetData(getDataQuery.data));

  // useEffect(() => {
  //   axios
  //     .get<SheetResponse>(
  //       `https://sheets.googleapis.com/v4/spreadsheets/${NEXT_PUBLIC_SHEET_ID}/values/May_26?key=${NEXT_PUBLIC_GCP_API_KEY}`,
  //     )
  //     .then((res) => {
  //       const rows = parseSheetData(res.data);
  //       setInvoices(groupByCustomer(rows));
  //     })
  //     .finally(() => setLoading(false));
  // }, []);

  // const downloadZip = async () => {
  //   const response = await fetch("/api/v1/generate-bills", {
  //     method: "POST",
  //     headers: { "Content-Type": "application/json" },
  //     body: JSON.stringify(invoices),
  //   });

  //   const blob = await response.blob();
  //   const url = URL.createObjectURL(blob);
  //   const a = document.createElement("a");
  //   a.href = url;
  //   a.download = `${sheetKey}_invoices.zip`;
  //   a.click();
  //   URL.revokeObjectURL(url);
  // };

  return (
    <div>
      {downloadInvoicesMutations.isPending ? (
        <Button disabled>
          <Spinner data-icon="inline-start" />
          Please wait
        </Button>
      ) : (
        <Button
          onClick={() => {
            downloadInvoicesMutations.mutate({
              invoices: invoices,
              sheetKey: sheetKey,
            });
          }}
        >
          Generate Bulk Invoices
        </Button>
      )}
    </div>
  );
};

export default MainComponent;
