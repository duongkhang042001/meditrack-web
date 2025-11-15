import * as React from "react"
import { createBrowserRouter, Outlet } from "react-router-dom"
import MainLayout from "../components/layouts/MainLayout"
import PublicRoute from "./PublicRoute"
import PrivateRoute from "./PrivateRoute"
import LoginPage from "../modules/auth/pages/LoginPage"
import UserManagementPage from "../modules/users/pages/UserManagementPage"
import PatientManagementPage from "../modules/patients/pages/PatientManagementPage"
import MedicineManagementPage from "../modules/medicines/pages/MedicineManagementPage"
import ExaminationManagementPage from "../modules/examinations/pages/ExaminationManagementPage"
import NotFoundPage from "../components/NotFoundPage"
import UnauthorizedPage from "../components/UnauthorizedPage"
import RegistrationsManagementPage from "../modules/registrations/pages/RegistrationsManagementPage"
import ExaminationUpdatePage from "../modules/examinations/pages/ExaminationUpdatePage"
import { useAuthStore } from "../stores/authStore"
import { Box, Typography } from "@mui/material"
import ExaminationDetailPage from "../modules/examinations/pages/ExaminationDetailPage"

const DevelopmentPage = () => (
    <Box sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '50vh'
    }}>
        <Typography variant="h4" gutterBottom>
            Tính năng đang phát triển
        </Typography>
        <Typography variant="body1" color="text.secondary">
            Chức năng này đang trong quá trình phát triển và sẽ sớm được ra mắt.
        </Typography>
    </Box>
)

const RootLoader = () => {
    const { isAuthenticated, token, getCurrentUser } = useAuthStore();
    const [initChecked, setInitChecked] = React.useState(false);

    React.useEffect(() => {
        const initAuth = async () => {
            if (isAuthenticated && token && !initChecked) {
                try {
                    await getCurrentUser();
                } catch (error) {
                    console.error("Failed to get user data:", error);
                } finally {
                    setInitChecked(true);
                }
            } else {
                setInitChecked(true);
            }
        };

        initAuth();
    }, [isAuthenticated, token, getCurrentUser, initChecked]);

    return <Outlet />;
};

const router = createBrowserRouter([
    {
        path: "/",
        element: <RootLoader />,
        children: [
            {
                path: "login",
                element: (
                    <PublicRoute>
                        <LoginPage />
                    </PublicRoute>
                ),
            },
            {
                path: "",
                element: (
                    <PrivateRoute>
                        <MainLayout />
                    </PrivateRoute>
                ),
                children: [
                    {
                        index: true,
                        element: <DevelopmentPage />
                    },
                    {
                        path: "users",
                        element: (
                            <PrivateRoute roles={["ADMIN"]}>
                                <UserManagementPage />
                            </PrivateRoute>
                        ),
                    },
                    {
                        path: "patients",
                        element: (
                            <PrivateRoute roles={["ADMIN"]}>
                                <PatientManagementPage />
                            </PrivateRoute>
                        ),
                    },
                    {
                        path: "medicines",
                        element: (
                            <PrivateRoute roles={["ADMIN"]}>
                                <MedicineManagementPage />
                            </PrivateRoute>
                        ),
                    },
                    {
                        path: "registrations",
                        element: (
                            <PrivateRoute roles={["ADMIN", "DOCTOR"]}>
                                <RegistrationsManagementPage />
                            </PrivateRoute>
                        ),
                    },
                    {
                        path: "examinations",
                        element: (
                            <PrivateRoute roles={["ADMIN", "DOCTOR"]}>
                                <ExaminationManagementPage />
                            </PrivateRoute>
                        ),
                    },
                    {
                        path: "examinations/:id",
                        element: (
                            <PrivateRoute roles={["ADMIN", "DOCTOR"]}>
                                <ExaminationDetailPage />
                            </PrivateRoute>
                        ),
                    },
                    {
                        path: "examinations/:id/update",
                        element: (
                            <PrivateRoute roles={["ADMIN", "DOCTOR"]}>
                                <ExaminationUpdatePage />
                            </PrivateRoute>
                        ),

                    },
                    {
                        path: "dispenses",
                        element: (
                            <PrivateRoute roles={["ADMIN", "PHARMACIST"]}>
                                <DevelopmentPage />
                            </PrivateRoute>
                        ),
                    },
                ],
            },
            {
                path: "unauthorized",
                element: <UnauthorizedPage />,
            },
            {
                path: "*",
                element: <NotFoundPage />,
            },
        ],
    },
]);

export default router
