import { useLocation, NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Trophy, 
  Calendar, 
  Users,
  Settings,
  LogOut,
  Menu
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';

const navigationItems = [
  {
    title: 'Dashboard',
    url: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    title: 'Tournaments',
    url: '/tournaments',
    icon: Trophy,
  },
  {
    title: 'Matches',
    url: '/matches',
    icon: Calendar,
  },
  {
    title: 'Teams',
    url: '/teams',
    icon: Users,
  },
  {
    title: 'Settings',
    url: '/settings',
    icon: Settings,
  },
];

export function AdminSidebar() {
  const { state } = useSidebar();
  const location = useLocation();
  const { user, logout } = useAuth();
  
  const isActive = (path: string) => location.pathname === path;
  const collapsed = state === 'collapsed';

  return (
    <Sidebar className={`${collapsed ? "w-16" : "w-64"} bg-black border-r border-gray-800`} collapsible="icon" style={{backgroundColor: '#000000'}}>
      <SidebarHeader className="p-6 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img src="/Crickfo (2).png" alt="Crickfo" className="w-10 h-10 object-contain" />
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-green-400 to-blue-500 rounded-full animate-pulse"></div>
          </div>
          {!collapsed && (
            <div>
              <h2 className="font-bold text-white text-lg">Crickfo Admin</h2>
              <p className="text-xs text-gray-400 font-medium">Management Panel</p>
            </div>
          )}
        </div>
        <SidebarTrigger className="ml-auto text-gray-400 hover:text-white transition-colors" />
      </SidebarHeader>

      <SidebarContent className="px-4 py-6 bg-black">
        <SidebarGroup>
          <SidebarGroupLabel className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-4">Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-2">
              {navigationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      className={({ isActive }) =>
                        `group flex items-center gap-3 rounded-xl px-4 py-3 transition-all duration-200 ${
                          isActive
                            ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/25'
                            : 'text-gray-300 hover:bg-gray-800 hover:text-white hover:shadow-md'
                        }`
                      }
                    >
                      <item.icon className={`h-5 w-5 transition-transform group-hover:scale-110 ${
                        location.pathname === item.url ? 'text-white' : 'text-gray-400 group-hover:text-white'
                      }`} />
                      {!collapsed && (
                        <span className="font-medium">{item.title}</span>
                      )}
                      {location.pathname === item.url && !collapsed && (
                        <div className="ml-auto w-2 h-2 bg-white rounded-full animate-pulse"></div>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-6 border-t border-gray-800 bg-black">
        {!collapsed && user && (
          <div className="mb-4 p-4 bg-gradient-to-r from-gray-800 to-gray-900 rounded-xl border border-gray-700">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-bold">{user.name?.charAt(0) || 'U'}</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{user.name}</p>
                <p className="text-xs text-gray-400">{user.email}</p>
              </div>
            </div>
          </div>
        )}
        <Button
          variant="ghost"
          onClick={logout}
          className="w-full justify-start text-gray-300 hover:bg-red-600 hover:text-white transition-all duration-200 rounded-xl py-3"
        >
          <LogOut className="h-5 w-5" />
          {!collapsed && <span className="ml-3 font-medium">Logout</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}