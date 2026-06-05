import { DairyStatementProps } from "@/pdf/InvoicePDF";
import axios from "axios";
import "dotenv/config";

// export const getSheetMetaData = async () => {
//   const response = await axios({
//     method: "GET",
//     url: `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}?key=${GCP_API_KEY}`,
//   });

//   return response.data;
// };

export const fetchSheetMetaData = async () => {
  const response = await axios({
    method: "GET",
    url: "/api/v1/getSheetMetaData",
  });
  return response.data;
};

export const fetchData = async (sheetKey: string) => {
  const response = await axios({
    method: "GET",
    url: `/api/v1/getData?sheetKey=${sheetKey}`,
  });

  return response.data;
};

export const downloadSingleInvoice = async (invoice: DairyStatementProps) => {
  const response = await axios({
    method: "POST",
    url: "/api/v1/generate-single-bill",
    data: JSON.stringify(invoice),
    responseType: "blob",
  });
  return response.data as Blob;
};

export const downloadZip = async (invoices: DairyStatementProps[]) => {
  const response = await axios({
    method: "POST",
    url: "/api/v1/generate-bills",
    data: JSON.stringify(invoices),
    responseType: "blob",
  });
  return response.data as Blob;
};
