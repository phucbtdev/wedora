"use client";

import { Mail, User, Users } from "lucide-react";
import { TabBar } from "@/components/tab-bar";
import { useAccount } from "./account-store";
import { guestsHref, totalNews } from "./weddings";

export function CoupleTabBar() {
  const account = useAccount();
  const signedIn = typeof account === "object" && account.state === "signed-in" ? account : null;
  return (
    <TabBar
      label="Khu quản lý"
      tabs={[
        { href: "/tao-thiep", label: "Thiệp", icon: Mail },
        { href: signedIn ? guestsHref(signedIn) : "/khach-moi", label: "Khách mời", icon: Users, news: signedIn ? totalNews(signedIn) : 0 },
        { href: "/dang-nhap", label: "Tài khoản", icon: User },
      ]}
    />
  );
}
