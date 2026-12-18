import { ErrorScreen } from "@/components/layout/ErrorScreen";

export default function NotFound() {
  return (
    <ErrorScreen
      title="This page isn't on the wall."
      subtitle="The link may be old, or the page may have moved. The work and the experience are still on the main page."
    />
  );
}
