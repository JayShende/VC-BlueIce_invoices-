import { useQuery } from "@tanstack/react-query";
import { fetchData, fetchSheetMetaData } from "./api";

// export function useGetSheetMetaData() {
//   return useQuery({
//     queryKey: ["sheetMetaData"],
//     queryFn: getSheetMetaData,
//   });
// }

export function useGetData(sheetKey: string) {
  return useQuery({
    queryKey: ["Billing_Data", sheetKey],
    queryFn: () => fetchData(sheetKey),
  });
}

export function useGetSheetMetaData() {
  return useQuery({
    queryKey: ["SheetMetaData"],
    queryFn: fetchSheetMetaData,
  });
}
