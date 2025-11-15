import type React from "react"
import { Navigate, useLocation } from "react-router-dom"
import { useAuthStore } from "../stores/authStore"

interface PublicRouteProps {
    children: React.ReactNode
}

/**
 * Public route component
 * Redirect to dashboard if user is already authenticated
 */
const PublicRoute: React.FC<PublicRouteProps> = ({ children }) => {
    const { isAuthenticated } = useAuthStore()
    const location = useLocation()

    if (isAuthenticated) {
        const from = location.state?.from?.pathname || "/dashboard"
        return <Navigate to={from} replace />
    }

    return <>{children}</>
}

export default PublicRoute
