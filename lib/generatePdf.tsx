import { pdf } from "@react-pdf/renderer";
import { InvoicePDF, DairyStatementProps } from "@/pdf/InvoicePDF";
import QRCode from "qrcode";

const UPI_ID = "Q108912403@ybl";

export async function generatePdfBuffer(data: DairyStatementProps) {
  const upiUrl = `upi://pay?pa=${UPI_ID}&tn=blueice-${data.invoiceNo}&am=${data.totalAmount}&cu=INR`;
  const qrCodeDataUrl = await QRCode.toDataURL(upiUrl, { margin: 1, width: 150 });

  const blob = await pdf(
    <InvoicePDF {...data} qrCodeDataUrl={qrCodeDataUrl} />
  ).toBlob();

  const arrayBuffer = await blob.arrayBuffer();

  return Buffer.from(arrayBuffer);
}
