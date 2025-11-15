import React from "react"
import { useRef } from "react"
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Container,
} from "@mui/material"
import { toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import { useAuthStore } from "../../../stores/authStore"

const LoginPage: React.FC = () => {
  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)
  const { login, isLoading, error, clearError } = useAuthStore()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    clearError()

    const email = emailRef.current?.value
    const password = passwordRef.current?.value

    if (!email || !password) {
      toast.error("Vui lòng nhập email và mật khẩu")
      return
    }

    try {
      await login(email, password)
      toast.success("Đăng nhập thành công!")
    } catch (err) {
      toast.error(error || "Đăng nhập thất bại. Vui lòng thử lại.")
    }
  }

  return (
    <Container maxWidth="sm">
      <Box display="flex" flexDirection="column" justifyContent="center" alignItems="center" minHeight="100vh">
        <Card sx={{ width: "100%", maxWidth: 400 }}>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom align="center">
              MediTrack UI
            </Typography>
            <Typography variant="h6" component="h2" gutterBottom align="center" color="text.secondary">
              Hệ thống Quản lý Phòng Thuốc Nam
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
              <TextField
                fullWidth
                label="Email"
                variant="outlined"
                type="email"
                inputRef={emailRef}
                margin="normal"
                disabled={isLoading}
                required
              />
              <TextField
                fullWidth
                label="Mật khẩu"
                type="password"
                variant="outlined"
                inputRef={passwordRef}
                margin="normal"
                disabled={isLoading}
                required
              />
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3, mb: 2 }}
                disabled={isLoading}
                startIcon={isLoading ? <CircularProgress size={20} /> : null}
              >
                {isLoading ? "Đang đăng nhập..." : "Đăng nhập"}
              </Button>
            </Box>

            <Box sx={{ mt: 2, p: 2, bgcolor: "grey.100", borderRadius: 1 }}>
              <Typography variant="body2" color="text.secondary">
                <strong>Tài khoản demo:</strong>
                <br />
                Admin: admin@meditrack.com / admin123
                <br />
                Nhân viên: staff@meditrack.com / staff123
                <br />
                <i>Hoặc sử dụng tài khoản test:</i>
                <br />
                admin / admin (Chế độ phát triển)
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Container>
  )
}

export default LoginPage