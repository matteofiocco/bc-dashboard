import CustomersChart from "@/src/components/CustomersChart";

async function fetchCustomers() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL ?? ""}/api/bc/customers`, {
    cache: "no-store",
  });
  if (!res.ok) return [] as { id: string; displayName: string; balance?: number }[];
  const data = await res.json();
  return (data.customers ?? []) as { id: string; displayName: string; balance?: number }[];
}

export default async function Home() {
  const customers = await fetchCustomers();
  return (
    <div style={{ padding: 24 }}>
      <h1>Dashboard Business Central</h1>
      <p style={{ color: "#666", marginBottom: 16 }}>
        Esempio interattivo: saldi clienti (prime 10 righe)
      </p>
      <div style={{ maxWidth: 900 }}>
        <CustomersChart customers={customers} />
      </div>
    </div>
  );
}
