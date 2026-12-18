import { ErrorScreen } from "@/components/layout/ErrorScreen";

export default function Forbidden() {
  return (
    <ErrorScreen
      title="This one is off limits."
      subtitle="You don't have access to this page. If a link brought you here, it probably wasn't meant to be shared."
    />
  );
}
