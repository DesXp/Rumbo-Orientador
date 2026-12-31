import type { Metadata } from "next";
import { loadDemoProfiles } from "@/lib/data-loader";
import { DemoProfilesView } from "@/features/demo/DemoProfilesView";

export const metadata: Metadata = {
  title: "Casos de ejemplo para evaluación | Rumbo Perú",
  alternates: {
    canonical: "/demo",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function DemoPage() {
  const demoProfiles = loadDemoProfiles();
  return <DemoProfilesView demoProfiles={demoProfiles} />;
}
