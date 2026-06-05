import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
  Link,
} from "@react-pdf/renderer";
import "dotenv/config"
const UPI_ID = process.env.UPI_ID;

const styles = StyleSheet.create({
  page: {
    padding: 10,
    fontSize: 10,
    fontFamily: "Helvetica",
  },
  header: {
    alignItems: "center",
    marginBottom: 6,
  },
  companyName: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    textAlign: "center",
  },
  headerSub: {
    fontSize: 10,
    textAlign: "center",
    marginTop: 2,
  },
  statementTitle: {
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    textAlign: "center",
    marginTop: 6,
    marginBottom: 8,
    textDecoration: "underline",
  },
  customerRow: {
    flexDirection: "row",
    marginBottom: 6,
  },
  customerLabel: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
  },
  customerValue: {
    fontSize: 10,
  },
  table: {
    borderWidth: 1,
    borderColor: "#000",
  },
  tableHeaderRow: {
    flexDirection: "row",
    backgroundColor: "#d0e8ff",
    borderBottomWidth: 1,
    borderColor: "#000",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "#ccc",
  },
  tableTotalRow: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderColor: "#000",
    backgroundColor: "#f0f0f0",
  },
  cell: {
    paddingVertical: 3,
    paddingHorizontal: 3,
    borderRightWidth: 1,
    borderColor: "#000",
    fontSize: 9,
    textAlign: "center",
  },
  cellLast: {
    paddingVertical: 3,
    paddingHorizontal: 3,
    fontSize: 9,
    textAlign: "center",
  },
  headerCell: {
    paddingVertical: 3,
    paddingHorizontal: 3,
    borderRightWidth: 1,
    borderColor: "#000",
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    textAlign: "center",
  },
  headerCellLast: {
    paddingVertical: 3,
    paddingHorizontal: 3,
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    textAlign: "center",
  },
  totalLabelCell: {
    paddingVertical: 3,
    paddingHorizontal: 3,
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    textAlign: "right",
    borderRightWidth: 1,
    borderColor: "#000",
  },
  totalValueCell: {
    paddingVertical: 3,
    paddingHorizontal: 3,
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    textAlign: "center",
  },
  colSNo: { width: 35 },
  colCowQty: { width: 55 },
  colBuffQty: { width: 55 },
  colDate: { width: 70 },
  colCowRate: { width: 60 },
  colBuffRate: { width: 60 },
  colAmount: { flex: 1 },
  qrSection: {
    marginTop: 20,
    flexDirection: "row",
    alignItems: "center",
  },
  qrTextBlock: {
    flex: 1,
    justifyContent: "center",
  },
  qrLabel: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    marginBottom: 4,
  },
  qrImage: {
    width: 100,
    height: 100,
  },
  qrNote: {
    fontSize: 8,
    marginTop: 4,
    color: "#444",
  },
  payNowLink: {
    fontSize: 9,
    marginTop: 4,
    color: "#0066cc",
    textDecoration: "underline",
  },
});

export interface DairyStatementRow {
  sNo: number;
  cowQty: number;
  buffQty: number;
  date: string;
  cowRate: number;
  buffRate: number;
  amount: number;
}

export interface DairyStatementProps {
  invoiceNo: string;
  customerName: string;
  month: string;
  rows: DairyStatementRow[];
  totalAmount: number;
  qrCodeDataUrl?: string;
}

const fmt = (n: number) =>
  n.toLocaleString("en-IN", { minimumFractionDigits: 2 });

export function InvoicePDF({
  invoiceNo,
  customerName,
  month,
  rows,
  totalAmount,
  qrCodeDataUrl,
}: DairyStatementProps) {
  const upiUrl = `upi://pay?pa=${UPI_ID}&tn=blueice-${invoiceNo}&am=${totalAmount}&cu=INR`;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.companyName}>Blue ICE Ice Cream &amp; Dairy</Text>
          <Text style={styles.headerSub}>Near Pola Ground Chhindwara M.P</Text>
          <Text style={styles.headerSub}>
            Contact No: 8085632260, 9399708103
          </Text>
          <Text style={styles.statementTitle}>
            Statement for the month of {month}
          </Text>
        </View>

        <View style={styles.customerRow}>
          <Text style={styles.customerLabel}>Customer Name: </Text>
          <Text style={styles.customerValue}>{customerName}</Text>
        </View>

        <View style={styles.table}>
          <View style={styles.tableHeaderRow}>
            <Text style={[styles.headerCell, styles.colSNo]}>S.No</Text>
            <Text style={[styles.headerCell, styles.colCowQty]}>Cow{"\n"}(Qty)</Text>
            <Text style={[styles.headerCell, styles.colBuffQty]}>Buff{"\n"}(Qty)</Text>
            <Text style={[styles.headerCell, styles.colDate]}>Date</Text>
            <Text style={[styles.headerCell, styles.colCowRate]}>Cow Rate</Text>
            <Text style={[styles.headerCell, styles.colBuffRate]}>Buff Rate</Text>
            <Text style={[styles.headerCellLast, styles.colAmount]}>Amount</Text>
          </View>

          {rows.map((row, i) => (
            <View style={styles.tableRow} key={i}>
              <Text style={[styles.cell, styles.colSNo]}>{row.sNo}</Text>
              <Text style={[styles.cell, styles.colCowQty]}>{row.cowQty}</Text>
              <Text style={[styles.cell, styles.colBuffQty]}>{row.buffQty}</Text>
              <Text style={[styles.cell, styles.colDate]}>{row.date}</Text>
              <Text style={[styles.cell, styles.colCowRate]}>
                {row.cowRate > 0 ? fmt(row.cowRate) : "-"}
              </Text>
              <Text style={[styles.cell, styles.colBuffRate]}>
                {row.buffRate > 0 ? fmt(row.buffRate) : "-"}
              </Text>
              <Text style={[styles.cellLast, styles.colAmount]}>
                {row.amount > 0 ? fmt(row.amount) : "-"}
              </Text>
            </View>
          ))}

          <View style={styles.tableTotalRow}>
            <Text
              style={[
                styles.totalLabelCell,
                {
                  flex: 1,
                  width:
                    35 + 55 + 55 + 70 + 60 + 60,
                },
              ]}
            >
              Total Amount
            </Text>
            <Text style={[styles.totalValueCell, styles.colAmount]}>
              {fmt(totalAmount)}
            </Text>
          </View>
        </View>

        {qrCodeDataUrl && (
          <View style={styles.qrSection}>
            <View style={styles.qrTextBlock}>
              <Text style={styles.qrLabel}>Scan to Pay via UPI</Text>
              <Text style={styles.qrNote}>UPI ID: {UPI_ID}</Text>
              <Link src={upiUrl} style={styles.payNowLink}>Pay Now</Link>
            </View>
            <Image style={styles.qrImage} src={qrCodeDataUrl}  />
          </View>
        )}
      </Page>
    </Document>
  );
}
