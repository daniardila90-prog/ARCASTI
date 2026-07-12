import AdminNav from "@/components/admin/AdminNav";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-stone-50">
      <AdminNav />
      <div className="mx-auto max-w-6xl px-4 py-10">{children}</div>
    </div>
  );
}
