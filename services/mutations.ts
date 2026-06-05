import { DairyStatementProps } from "@/pdf/InvoicePDF";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { downloadZip } from "./api";
type GenerateZipVariables = {
  invoices: DairyStatementProps[];
  sheetKey: string;
};
export function useGenerateInvoicesZip() {
  return useMutation({
    mutationFn: ({ invoices }: GenerateZipVariables) => downloadZip(invoices),
    onMutate: () => {
      console.log("Mutatted");
    },
    onSuccess: () => {
      console.log("Successfull");
    },
    onSettled: async (data, error, variables) => {
      if (error || !data) {
        console.log("Some Error ", error);
        return;
      }
      const url = URL.createObjectURL(data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${variables.sheetKey}_invoices.zip`;
      a.click();
      URL.revokeObjectURL(url);
    },
  });
}
