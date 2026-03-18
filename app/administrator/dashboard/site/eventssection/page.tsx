import { redirect } from "next/navigation";

export default function EventsSectionRedirect() {
    redirect("/administrator/dashboard/site/eventssection/edit");
}
