import { useQuery } from "@tanstack/react-query";
import { fetchData,  } from "./api";

// export function useGetSheetMetaData() {
//   return useQuery({
//     queryKey: ["sheetMetaData"],
//     queryFn: getSheetMetaData,
//   });
// }

export function useGetData(sheetKey: string) {
  return useQuery({
    queryKey: ["Billing_Data"],
    queryFn: () => fetchData(sheetKey),
  });
}
