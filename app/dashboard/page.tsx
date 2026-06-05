"use client";
import { AppSidebar } from "@/components/app-sidebar";
import MainComponent from "@/components/main";
import SingleExport from "@/components/single-export";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { useMemo, useState } from "react";
export type NavId = "bulk" | "single";

const NAV_LABELS: Record<NavId, string> = {
  bulk: "Bulk Download Monthly Invoices",
  single: "Per Person Download",
};

export default function Page() {
  const [activeNavId, setActiveNavId] = useState<NavId>("bulk");

  const mainContent = useMemo(() => {
    switch (activeNavId) {
      case "bulk":
        return <MainComponent />;
      case "single":
        return <SingleExport />;
    }
  }, [activeNavId]);
  return (
    <SidebarProvider>
      <AppSidebar
        NavBar={{ activeId: activeNavId, onSelect: setActiveNavId }}
      />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-vertical:h-4 data-vertical:self-auto"
            />
            <span className="text-muted-foreground text-sm font-medium">
              {NAV_LABELS[activeNavId]}
            </span>
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">{mainContent}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
