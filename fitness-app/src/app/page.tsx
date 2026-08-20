import { redirect } from "next/navigation";
import { getCurrentUserWithProfile } from "@/lib/dal";

export default async function RootPage() {
  const data = await getCurrentUserWithProfile();

  if (!data) redirect("/login");
  redirect(data.profile ? "/dashboard" : "/onboarding");
}
