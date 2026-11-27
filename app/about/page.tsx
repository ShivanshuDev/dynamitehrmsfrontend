import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
      <h1 className="text-3xl font-bold">About Dynamite HRMS</h1>
      <p className="mt-2 text-slate-500">Enterprise Workforce Management Platform</p>
      <Link href="/dashboard" className="mt-4 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white">
        Go to Dashboard
      </Link>
    </div>
  );
}
