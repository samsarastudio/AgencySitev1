import Link from "next/link";
export default function AssistantLink() {
  return (
    <Link
      href="/admin/assistant"
      style={{ display: "block", padding: "12px 0" }}
    >
      Chat &amp; callbacks
    </Link>
  );
}
