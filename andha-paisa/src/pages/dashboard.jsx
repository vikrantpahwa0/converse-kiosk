import AppLayout from "../components/common/app-layout";

export default function Dashboard() {
  return (
    <AppLayout>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-800">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">
          Welcome to your dashboard
        </p>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 text-center">
        <p className="text-slate-500">Dashboard content goes here</p>
      </div>
    </AppLayout>
  );
}