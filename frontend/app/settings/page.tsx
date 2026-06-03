export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>
      <div className="rounded-lg border bg-white p-4 text-sm divide-y">
        <Row label="Base Currency" value={process.env.NEXT_PUBLIC_BASE_CURRENCY ?? "USD"} />
        <Row label="Backend API" value={process.env.NEXT_PUBLIC_API_URL ?? "(not set)"} />
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center py-3 first:pt-0 last:pb-0">
      <span className="text-gray-500">{label}</span>
      <span className="font-mono">{value}</span>
    </div>
  );
}
