import axios from "axios";

export async function isEmailAllowed(email: string): Promise<boolean> {
  const response = await axios({
    method: "GET",
    url: `/api/v1/getData?sheetKey=auth_email`,
  });
  console.log(response);
  const data = response.data;

  const rows: string[][] = data?.values ?? [];
  // First row is the header ("allowed_gmail"), skip it
  const allowedEmails = rows.slice(1).map((row) => row[0]);
  console.log(allowedEmails);
  return allowedEmails.includes(email);
}
