import { Suspense } from "react";
import { connection } from "next/server";
import { getPublicSiteData } from "@/lib/db";
import { LandingClient } from "@/components/LandingClient";

async function DynamicLanding() {
  await connection();
  const initialData = await getPublicSiteData();
  return <LandingClient initialData={initialData} />;
}

function LandingFallback() {
  return (
    <div className="min-h-screen bg-[#fdfbf7] flex flex-col items-center justify-center p-8 text-center">
      <img
        src="/logo.png"
        alt="Sahana Speaks"
        className="h-16 w-auto mb-6 animate-pulse"
      />
      <p className="font-serif text-lg text-[#084449]">
        Loading Sahana Speaks sessions...
      </p>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<LandingFallback />}>
      <DynamicLanding />
    </Suspense>
  );
}
