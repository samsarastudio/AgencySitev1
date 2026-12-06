import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getPayload } from "payload";
import config from "@payload-config";
import AssistantView from "./AssistantView";
export default async function AssistantAdmin() {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });
  if (!user || user.collection !== "users")
    redirect("/admin/login?redirect=%2Fadmin%2Fassistant");
  return <AssistantView />;
}
