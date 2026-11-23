import { MemberGate } from "@/components/MemberGate";

// Every page in this folder is for members. Visitors get a card asking them to
// log in. The folder name is in brackets, so it does not appear in the address.
export const instant = false;

export default function MembersLayout({ children }: { children: React.ReactNode }) {
  return <MemberGate>{children}</MemberGate>;
}
