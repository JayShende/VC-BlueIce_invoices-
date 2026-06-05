import { NextResponse } from "next/server";
import { generatePdfBuffer } from "@/lib/generatePdf";

export async function POST(req: Request) {
  const invoice = await req.json();
  const pdfBuffer = await generatePdfBuffer(invoice);

  return new NextResponse(new Uint8Array(pdfBuffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${invoice.customerName}_${invoice.invoiceNo}.pdf"`,
    },
  });
}
