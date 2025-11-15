import type React from "react"
import { useState } from "react"
import { useNavigate, useLocation, NavLink, Outlet } from "react-router-dom"
import {
    Box,
    Drawer,
    AppBar,
    Toolbar,
    List,
    Typography,
    Divider,
    IconButton,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Button,
    useTheme,
    useMediaQuery,
} from "@mui/material"
import {
    Menu as MenuIcon,
    Dashboard as DashboardIcon,
    People as PeopleIcon,
    PersonAdd as PersonAddIcon,
    Medication as MedicationIcon,
    Assignment as AssignmentIcon,
    LocalHospital as LocalHospitalIcon,
    LocalPharmacy as LocalPharmacyIcon,
    Analytics as AnalyticsIcon,
    Logout as LogoutIcon,
} from "@mui/icons-material"
import { useAuthStore } from "../../stores/authStore"

const drawerWidth = 280

interface MenuItem {
    path: string
    label: string
    icon: React.ReactNode
    roles: string[]
}

const menuItems: MenuItem[] = [
    {
        path: "",
        label: "Trang chủ",
        icon: <DashboardIcon />,
        roles: ["ADMIN", "PHARMACIST", "DOCTOR"],
    },
    {
        path: "/users",
        label: "Quản lý người dùng",
        icon: <PeopleIcon />,
        roles: ["ADMIN"],
    },
    {
        path: "/patients",
        label: "Quản lý bệnh nhân",
        icon: <PersonAddIcon />,
        roles: ["ADMIN"],

    },
    {
        path: "/medicines",
        label: "Quản lý loại thuốc",
        icon: <MedicationIcon />,
        roles: ["ADMIN"],
    },
    {
        path: "/registrations",
        label: "Đăng ký khám",
        icon: <AssignmentIcon />,
        roles: ["ADMIN", "DOCTOR"],
    },
    {
        path: "/examinations",
        label: "Khám bệnh",
        icon: <LocalHospitalIcon />,
        roles: ["ADMIN", "DOCTOR"],
    },
    {
        path: "/dispenses",
        label: "Phát thuốc",
        icon: <LocalPharmacyIcon />,
        roles: ["ADMIN", "PHARMACIST"],
    },
]

const MainLayout: React.FC = () => {
    const { user, logout } = useAuthStore()
    const [mobileOpen, setMobileOpen] = useState(false)
    const [sidebarOpen, setSidebarOpen] = useState(true)
    const theme = useTheme()
    const isMobile = useMediaQuery(theme.breakpoints.down("md"))
    const navigate = useNavigate()
    const location = useLocation()

    const handleDrawerToggle = () => {
        if (isMobile) {
            setMobileOpen(!mobileOpen)
        } else {
            setSidebarOpen(!sidebarOpen)
        }
    }

    const filteredMenuItems = menuItems.filter((item) =>
        item.roles.includes(user?.role || "")
    )

    const currentMenuItem =
        filteredMenuItems.find(
            (item) =>
                location.pathname === item.path ||
                (location.pathname.startsWith(item.path) && item.path !== "")
        ) || filteredMenuItems[0]

    const handleLogout = () => {
        logout()
        navigate("/login")
    }

    const drawer = (
        <div>
            <Toolbar>
                <Typography variant="h6" noWrap component="div">
                    MediTrack
                </Typography>
            </Toolbar>
            <Divider />
            <List>
                {filteredMenuItems.map((item) => (
                    <ListItem key={item.path} disablePadding>
                        <ListItemButton
                            component={NavLink}
                            to={item.path}
                            selected={
                                location.pathname === item.path ||
                                (location.pathname.startsWith(item.path) &&
                                    item.path !== "")
                            }
                            onClick={() => {
                                if (isMobile) {
                                    setMobileOpen(false)
                                }
                            }}
                            sx={{
                                "&.active": {
                                    backgroundColor: "rgba(25, 118, 210, 0.08)",
                                },
                            }}
                        >
                            <ListItemIcon>{item.icon}</ListItemIcon>
                            <ListItemText primary={item.label} />
                        </ListItemButton>
                    </ListItem>
                ))}
            </List>
            <Divider />
            <List>
                <ListItem disablePadding>
                    <ListItemButton onClick={handleLogout}>
                        <ListItemIcon>
                            <LogoutIcon />
                        </ListItemIcon>
                        <ListItemText primary="Đăng xuất" />
                    </ListItemButton>
                </ListItem>
            </List>
        </div>
    )

    return (
        <Box sx={{ display: "flex" }}>
            <AppBar
                position="fixed"
                sx={{
                    width: { md: sidebarOpen ? `calc(100% - ${drawerWidth}px)` : "100%" },
                    ml: { md: sidebarOpen ? `${drawerWidth}px` : 0 },
                }}
            >
                <Toolbar>
                    <IconButton
                        color="inherit"
                        aria-label="open drawer"
                        edge="start"
                        onClick={handleDrawerToggle}
                        sx={{ mr: 2 }}
                    >
                        <MenuIcon />
                    </IconButton>
                    <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
                        {currentMenuItem?.label || "Dashboard"}
                    </Typography>
                    <Typography variant="body2" sx={{ mr: 2 }}>
                        Xin chào, {user?.fullName}
                    </Typography>
                    <Button color="inherit" onClick={handleLogout}>
                        Đăng xuất
                    </Button>
                </Toolbar>
            </AppBar>

            {/* Drawer for mobile */}
            <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
                <Drawer
                    variant="temporary"
                    open={mobileOpen}
                    onClose={handleDrawerToggle}
                    ModalProps={{ keepMounted: true }}
                    sx={{
                        display: { xs: "block", md: "none" },
                        "& .MuiDrawer-paper": {
                            boxSizing: "border-box",
                            width: drawerWidth,
                        },
                    }}
                >
                    {drawer}
                </Drawer>

                {/* Drawer for desktop */}
                <Drawer
                    variant="persistent"
                    open={sidebarOpen}
                    sx={{
                        display: { xs: "none", md: "block" },
                        "& .MuiDrawer-paper": {
                            boxSizing: "border-box",
                            width: drawerWidth,
                        },
                    }}
                >
                    {drawer}
                </Drawer>
            </Box>

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    p: 3,
                    width: {
                        md: sidebarOpen ? `calc(100% - ${drawerWidth}px)` : "100%",
                    },
                    mt: 8,
                }}
            >
                <Outlet />
            </Box>
        </Box>
    )
}

export default MainLayout
