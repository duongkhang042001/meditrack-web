import type React from "react"
import { Navigate, useLocation } from "react-router-dom"
import { useAuthStore } from "../stores/authStore"

interface PrivateRouteProps {
    children: React.ReactNode
    roles?: string[]
}

/**
 * Private route component
 * Redirect to login if user is not authenticated
 * Redirect to dashboard if user does not have required role
 */
const PrivateRoute: React.FC<PrivateRouteProps> = ({ children, roles = [] }) => {
    const { isAuthenticated, user } = useAuthStore()
    const location = useLocation()

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />
    }

    if (roles.length > 0 && !roles.includes(user?.role || "")) {
        return <Navigate to="/unauthorized" replace />
    }

    return <>{children}</>
}

export default PrivateRoute
