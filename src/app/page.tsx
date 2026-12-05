import { FirstRun } from "@/components/screens/FirstRun";

// The home screen is built in the next step; the first-run guard (welcome → location notice → visitor question) is live.
export default function Home() {
  return (
    <main style={{ padding: "var(--gut)" }}>
      <h1>الرئيسية</h1>
      <FirstRun />
    </main>
  );
}
