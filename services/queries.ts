import { useQuery } from "@tanstack/react-query";
import { fetchData, fetchSheetMetaData } from "./api";

// export function useGetSheetMetaData() {
//   return useQuery({
//     queryKey: ["sheetMetaData"],
//     queryFn: getSheetMetaData,
//   });
// }

export function useGetData(sheetKey: string, enabled: boolean) {
  return useQuery({
    queryKey: ["Billing_Data", sheetKey],
    queryFn: () => fetchData(sheetKey),
    enabled,
  });
}

export function useGetSheetMetaData(enabled: boolean) {
  return useQuery({
    queryKey: ["SheetMetaData"],
    queryFn: fetchSheetMetaData,
    enabled,
  });
}
