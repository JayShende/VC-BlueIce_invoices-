import JSZip from "jszip";
import { NextResponse } from "next/server";
import { generatePdfBuffer } from "@/lib/generatePdf";

export async function POST(req: Request) {
  const invoices = await req.json();

  const zip = new JSZip();

  for (const invoice of invoices) {
    const pdfBuffer = await generatePdfBuffer(invoice);
    zip.file(`${invoice.customerName}_${invoice.invoiceNo}.pdf`, pdfBuffer);
  }

  const zipBuffer = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE", compressionOptions: { level: 9 } });

  return new NextResponse(new Uint8Array(zipBuffer), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": 'attachment; filename="invoices.zip"',
    },
  });
}
