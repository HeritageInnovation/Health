import { RecentMemoryPreview } from "@/components/memory/recent-memory-preview";
import { NavigationWorkspace } from "@/components/navigation-workspace";
import { OfficialSourceLinks } from "@/components/official-source-links";
import { connection } from "next/server";

export default async function Home() {
  await connection();

  return (
    <>
      <NavigationWorkspace />
      <RecentMemoryPreview />
      <OfficialSourceLinks />
    </>
  );
}
