export default function Home() {
  const invoices = [
    {
      invoiceNo: "INV-2026-001",
      date: "2026-06-03",
      customer: {
        name: "Rahul Sharma",
        email: "rahul@example.com",
        phone: "+91 9876543210",
        address: "123 Civil Lines, Nagpur, Maharashtra",
      },
      items: [
        {
          name: "Website Development",
          quantity: 1,
          unitPrice: 25000,
        },
        {
          name: "Domain Registration",
          quantity: 1,
          unitPrice: 1200,
        },
      ],
      subtotal: 26200,
      gstRate: 18,
      gstAmount: 4716,
      total: 30916,
    },

    {
      invoiceNo: "INV-2026-002",
      date: "2026-06-03",
      customer: {
        name: "Priya Verma",
        email: "priya@example.com",
        phone: "+91 9988776655",
        address: "45 MG Road, Pune, Maharashtra",
      },
      items: [
        {
          name: "UI/UX Design",
          quantity: 1,
          unitPrice: 15000,
        },
        {
          name: "Logo Design",
          quantity: 1,
          unitPrice: 5000,
        },
        {
          name: "Brand Guidelines",
          quantity: 1,
          unitPrice: 3000,
        },
      ],
      subtotal: 23000,
      gstRate: 18,
      gstAmount: 4140,
      total: 27140,
    },

    {
      invoiceNo: "INV-2026-003",
      date: "2026-06-03",
      customer: {
        name: "Amit Patel",
        email: "amit@example.com",
        phone: "+91 9123456780",
        address: "78 Ring Road, Ahmedabad, Gujarat",
      },
      items: [
        {
          name: "SEO Services",
          quantity: 3,
          unitPrice: 5000,
        },
      ],
      subtotal: 15000,
      gstRate: 18,
      gstAmount: 2700,
      total: 17700,
    },
  ];
  const downloadZip = async () => {
    const response = await fetch("/api/v1/generate-bills", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(invoices),
    });

    const blob = await response.blob();

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;
    a.download = "invoices.zip";

    a.click();

    URL.revokeObjectURL(url);
  };
  return (
    <div>
      <button onClick={downloadZip}>generate test</button>
    </div>
  );
}