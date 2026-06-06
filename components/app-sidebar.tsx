"use client";

import * as React from "react";

import { NavMain } from "@/components/nav-main";

import { NavUser } from "@/components/nav-user";
import { TeamSwitcher } from "@/components/team-switcher";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import {
  GalleryVerticalEndIcon,
  AudioLinesIcon,
  TerminalIcon,
  TerminalSquareIcon,
  Download,
  User,
  FrameIcon,
  PieChartIcon,
  MapIcon,
} from "lucide-react";
import { NavId } from "@/app/dashboard/page";

// This is sample data.
const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  teams: [
    {
      name: "Acme Inc",
      logo: <GalleryVerticalEndIcon />,
      plan: "Enterprise",
    },
    {
      name: "Acme Corp.",
      logo: <AudioLinesIcon />,
      plan: "Startup",
    },
    {
      name: "Evil Corp.",
      logo: <TerminalIcon />,
      plan: "Free",
    },
  ],
  navMain: [
    {
      title: "Bulk Download",
      url: "#",
      icon: <Download />,
      isActive: true,
      id: "bulk",
    },
    {
      title: "Individual Download",
      url: "#",
      icon: <User />,
      isActive: true,
      id: "single",
    },
  ],
  projects: [
    {
      name: "Design Engineering",
      url: "#",
      icon: <FrameIcon />,
    },
    {
      name: "Sales & Marketing",
      url: "#",
      icon: <PieChartIcon />,
    },
    {
      name: "Travel",
      url: "#",
      icon: <MapIcon />,
    },
  ],
  enterpriseDetails: {
    name: "BlueIce Dairy",
    logo: <GalleryVerticalEndIcon />,
  },
};

type AppSidebarProps = React.ComponentProps<typeof Sidebar> & {
  NavBar?: {
    activeId: NavId;
    onSelect: (id: NavId) => void;
  };
};

export function AppSidebar({ NavBar, ...props }: AppSidebarProps) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher
          name={data.enterpriseDetails.name}
          logo={data.enterpriseDetails.logo}
        />
      </SidebarHeader>
      <SidebarContent>
        <NavMain
          items={data.navMain}
          activeId={NavBar?.activeId}
          onItemSelect={
            NavBar ? (id) => NavBar.onSelect(id as NavId) : undefined
          }
        />
        {/* <NavProjects projects={data.projects} /> */}
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
