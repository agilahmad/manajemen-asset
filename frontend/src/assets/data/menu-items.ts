import { MenuItemType } from "@/types/menu";

export const MENU_ITEMS: MenuItemType[] = [
  {
    key: "navigation",
    label: "Navigation",
    isTitle: true,
  },
  {
    key: "dashboard",
    label: "Dashboard",
    icon: "tabler:dashboard",
    // badge: {
    //   text: "5",
    //   variant: "success",
    // },
    url: "/dashboard",
  },

  {
    key: "assets",
    label: "Assets",
    icon: "tabler:folder",
    url: "/assets",
  },
  {
    key: "maintenance",
    label: "Maintenance",
    icon: "tabler:inbox",
    url: "/maintenance",
  },
  // {
  //   key: 'invoice',
  //   label: 'Invoice',
  //   icon: 'tabler:file-invoice',
  //   children: [
  //     {
  //       key: 'invoices',
  //       label: 'Invoices',
  //       url: '/invoices',
  //       parentKey: 'invoice',
  //     },
  //     {
  //       key: 'view-invoices',
  //       label: 'View Invoices',
  //       url: '/invoices/view-invoice',
  //       parentKey: 'invoice',
  //     },
  //     {
  //       key: 'create-invoices',
  //       label: 'Create Invoices',
  //       url: '/invoices/create-invoices',
  //       parentKey: 'invoice',
  //     },
  //   ]
  // },
  {
    key: "Lokasi",
    label: "Lokasi & Penempatan",
    icon: "tabler:map-pin",
    url: "/locations",
  },
  {
    key: "responsible",
    label: "Penanggung Jawab",
    icon: "tabler:users",
    url: "/responsible",
  },
  {
    key: "mutations",
    label: "Mutasi Asset",
    icon: "tabler:arrows-left-right",
    url: "/mutations",
  },
  {
    key: "lifecycle",
    label: "Siklus Asset",
    icon: "tabler:refresh",
    url: "/lifecycle",
  },
  {
    key: "master-data",
    label: "Master Data",
    icon: "tabler:database",
    url: "/master-data",
  },
  {
    key: "reports",
    label: "Laporan",
    icon: "tabler:report-analytics",
    url: "/reports",
  },

  {
    key: "more",
    label: "More",
    isTitle: true,
  },
  {
    key: "users-management",
    label: "Users Management",
    icon: "tabler:server-2",
    url: "/users-management",
  },
];
