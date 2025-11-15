import type React from "react"
import { useState, useEffect } from "react"
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  FormHelperText,
  FormControlLabel,
  RadioGroup,
  Radio,
  InputAdornment,
  Alert,
  IconButton,
} from "@mui/material"
import { Visibility, VisibilityOff } from "@mui/icons-material"
import { useUserStore } from "../../../stores/userStore"
import { ROLE_LABELS } from "../../../constants"
import type { User, UserRoleEnum } from "../../../types/users"
import { UserGender } from "../../../types/users"
import { format } from "date-fns"

interface UserFormDialogProps {
  open: boolean
  onClose: () => void
  user: User | null
}

interface UserFormData {
  email: string
  fullName: string
  password: string
  confirmPassword: string
  dob: string
  phoneNumber: string
  address: string
  gender?: number
  role: UserRoleEnum
  avatarUrl?: string
}

const genderOptions = [
  { value: UserGender.MALE, label: "Nam" },
  { value: UserGender.FEMALE, label: "Nữ" },
  { value: UserGender.OTHER, label: "Khác" },
]

const UserFormDialog: React.FC<UserFormDialogProps> = ({ open, onClose, user }) => {
  const { addUser, updateUser } = useUserStore()
  const [formData, setFormData] = useState<UserFormData>({
    email: "",
    fullName: "",
    password: "",
    confirmPassword: "",
    dob: "",
    phoneNumber: "",
    address: "",
    gender: UserGender.OTHER,
    role: "USER",
    avatarUrl: "",
  })

  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [apiError, setApiError] = useState<string | null>(null)

  const formatDateString = (dateStr: string | null | undefined): string => {
    if (!dateStr) return ""
    try {
      const date = new Date(dateStr)
      return format(date, "yyyy-MM-dd")
    } catch (error) {
      return ""
    }
  }

  useEffect(() => {
    if (user) {
      setFormData({
        email: user.email || "",
        fullName: user.fullName || "",
        password: "",
        confirmPassword: "",
        dob: formatDateString(user.dob),
        phoneNumber: user.phoneNumber || "",
        address: user.address || "",
        gender: user.gender !== null ? Number(user.gender) : Number(UserGender.OTHER),
        role: (user.role as UserRoleEnum) || "USER",
        avatarUrl: user.avatarUrl || "",
      })
    } else {
      setFormData({
        email: "",
        fullName: "",
        password: "",
        confirmPassword: "",
        dob: "",
        phoneNumber: "",
        address: "",
        gender: UserGender.OTHER,
        role: "USER",
        avatarUrl: "",
      })
    }
    setErrors({})
    setApiError(null)
  }, [user, open])

  const handleChange = (field: keyof UserFormData) => (event: React.ChangeEvent<HTMLInputElement>) => {
    let value = event.target.value

    // Special handling for date fields
    if (field === 'dob' && value) {
      try {
        // If this is an ISO date string with time component, format it
        if (value.includes('T')) {
          const date = new Date(value)
          if (!isNaN(date.getTime())) {
            value = date.toISOString().split('T')[0]
          }
        }
      } catch (error) {
        // Keep original value if parsing fails
      }
    }

    setFormData({
      ...formData,
      [field]: value,
    })
    if (errors[field]) {
      setErrors({ ...errors, [field]: "" })
    }
  }

  const handleSelectChange = (field: keyof UserFormData) => (event: any) => {
    setFormData({
      ...formData,
      [field]: event.target.value,
    })
    if (errors[field]) {
      setErrors({ ...errors, [field]: "" })
    }
  }

  const toggleShowPassword = () => {
    setShowPassword(!showPassword)
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.email) {
      newErrors.email = "Email không được để trống"
    } else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(formData.email)) {
      newErrors.email = "Email không hợp lệ"
    }

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Họ tên không được để trống"
    }

    if (!user) {
      if (!formData.password) {
        newErrors.password = "Mật khẩu không được để trống"
      } else if (formData.password.length < 6) {
        newErrors.password = "Mật khẩu phải có ít nhất 6 ký tự"
      }

      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = "Mật khẩu xác nhận không khớp"
      }
    }

    if (formData.phoneNumber && !/^[0-9]{10,11}$/i.test(formData.phoneNumber)) {
      newErrors.phoneNumber = "Số điện thoại không hợp lệ"
    }

    // Validate date format if provided
    if (formData.dob) {
      try {
        const dobDate = new Date(formData.dob)
        if (isNaN(dobDate.getTime())) {
          newErrors.dob = "Ngày sinh không hợp lệ"
        }
      } catch (error) {
        newErrors.dob = "Ngày sinh không hợp lệ"
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setApiError(null)

    if (!validateForm()) {
      return
    }

    try {
      const userData: Partial<User> = {
        email: formData.email,
        fullName: formData.fullName,
        dob: formData.dob ? formData.dob : null,
        phoneNumber: formData.phoneNumber || null,
        address: formData.address || null,
        gender: formData.gender,
        role: formData.role,
        avatarUrl: formData.avatarUrl || null,
      }

      const requestData: any = { ...userData }
      if (!user && formData.password) {
        requestData.password = formData.password
      }

      if (user) {
        await updateUser(user.id, userData)
      } else {
        await addUser(requestData)
      }
      onClose()
    } catch (error: any) {
      setApiError(error.message || "Đã xảy ra lỗi khi lưu người dùng")
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{user ? "Chỉnh sửa người dùng" : "Thêm người dùng mới"}</DialogTitle>
      <Box component="form" onSubmit={handleSubmit}>
        <DialogContent>
          {apiError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {apiError}
            </Alert>
          )}

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
            <TextField
              fullWidth
              label="Email *"
              value={formData.email}
              onChange={handleChange("email")}
              margin="normal"
              error={!!errors.email}
              helperText={errors.email}
              disabled={!!user}
            />

            <TextField
              fullWidth
              label="Họ tên *"
              value={formData.fullName}
              onChange={handleChange("fullName")}
              margin="normal"
              error={!!errors.fullName}
              helperText={errors.fullName}
            />

            {/* Chỉ hiển thị trường mật khẩu khi thêm mới người dùng */}
            {!user && (
              <>
                <TextField
                  fullWidth
                  label="Mật khẩu *"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange("password")}
                  margin="normal"
                  error={!!errors.password}
                  helperText={errors.password}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={toggleShowPassword} edge="end">
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                <TextField
                  fullWidth
                  label="Xác nhận mật khẩu *"
                  type={showPassword ? "text" : "password"}
                  value={formData.confirmPassword}
                  onChange={handleChange("confirmPassword")}
                  margin="normal"
                  error={!!errors.confirmPassword}
                  helperText={errors.confirmPassword}
                />
              </>
            )}

            <TextField
              fullWidth
              label="Ngày sinh"
              type="date"
              value={formData.dob}
              onChange={handleChange("dob")}
              margin="normal"
              error={!!errors.dob}
              helperText={errors.dob}
              InputLabelProps={{
                shrink: true,
              }}
            />

            <TextField
              fullWidth
              label="Số điện thoại"
              value={formData.phoneNumber}
              onChange={handleChange("phoneNumber")}
              margin="normal"
              error={!!errors.phoneNumber}
              helperText={errors.phoneNumber}
            />

            <Box sx={{ gridColumn: { xs: '1', md: '1 / span 2' } }}>
              <TextField
                fullWidth
                label="Địa chỉ"
                value={formData.address}
                onChange={handleChange("address")}
                margin="normal"
                multiline
                rows={2}
              />
            </Box>

            <FormControl component="fieldset" margin="normal">
              <FormHelperText sx={{ mx: 0 }}>Giới tính</FormHelperText>
              <RadioGroup
                row
                name="gender"
                value={formData.gender}
                onChange={handleChange("gender")}
              >
                {genderOptions.map((option) => (
                  <FormControlLabel
                    key={option.value}
                    value={option.value}
                    control={<Radio />}
                    label={option.label}
                  />
                ))}
              </RadioGroup>
            </FormControl>

            <FormControl fullWidth margin="normal" error={!!errors.role}>
              <InputLabel id="role-select-label">Vai trò *</InputLabel>
              <Select
                labelId="role-select-label"
                value={formData.role}
                onChange={handleSelectChange("role")}
                label="Vai trò *"
              >
                {Object.entries(ROLE_LABELS).map(([value, label]) => (
                  <MenuItem key={value} value={value}>
                    {label}
                  </MenuItem>
                ))}
              </Select>
              {errors.role && <FormHelperText>{errors.role}</FormHelperText>}
            </FormControl>

            <Box sx={{ gridColumn: { xs: '1', md: '1 / span 2' } }}>
              <TextField
                fullWidth
                label="URL ảnh đại diện"
                value={formData.avatarUrl}
                onChange={handleChange("avatarUrl")}
                margin="normal"
                helperText="Nhập URL ảnh đại diện (không bắt buộc)"
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Hủy</Button>
          <Button type="submit" variant="contained">
            {user ? "Cập nhật" : "Thêm mới"}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}

export default UserFormDialog
