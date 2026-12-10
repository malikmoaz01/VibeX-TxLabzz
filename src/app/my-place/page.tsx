import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { MyPlaceView } from "@/components/MyPlaceView";
import type { PortalUser } from "@/types/portal";

async function MyPlaceLoader() {
  const user = await getCurrentUser();
  const initialUser: PortalUser | null = user
    ? {
        ...user,
        preferredStartDate: user.preferredStartDate?.toISOString() ?? null,
        preferredEndDate: user.preferredEndDate?.toISOString() ?? null,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString(),
      }
    : null;

  return <MyPlaceView initialUser={initialUser} />;
}

export default function MyPlacePage() {
  return (
    <Suspense fallback={<MyPlaceView initialUser={null} />}>
      <MyPlaceLoader />
    </Suspense>
  );
}
