import { redirect } from "next/navigation";

/** The spec's shorthand URL lands on the real confirmation portal. */
export default function ExecQueueShortcut() {
  redirect("/exec/queue");
}
