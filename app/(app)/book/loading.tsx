import PageSkeleton from "@/app/(app)/components/PageSkeleton";
import Loading from "./components/Loading";

export default function BookLoading() {
  return (
    <PageSkeleton>
      <Loading />
    </PageSkeleton>
  );
}
