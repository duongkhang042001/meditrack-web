import type React from "react"
import { useEffect, useState } from "react"
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  TextField,
  InputAdornment,
  Chip,
  CircularProgress,
  Alert,
  TablePagination,
  Avatar,
} from "@mui/material"
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
} from "@mui/icons-material"
import { useUserStore } from "../../../stores/userStore"
import { ROLE_LABELS } from "../../../constants"
import UserFormDialog from "../components/UserFormDialog"
import type { User } from "../../../types/users"
import { toast } from "react-toastify"
import { format } from "date-fns"

const roleColors: Record<string, "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning"> = {
  ADMIN: "error",
  STAFF: "primary",
  DOCTOR: "success",
  PHARMACIST: "warning",
  USER: "default",
}

const UserManagementPage: React.FC = () => {
  const {
    users,
    isLoading,
    error,
    searchTerm,
    currentPage,
    pageSize,
    totalPages,
    fetchUsers,
    deleteUser,
    setSearchTerm,
    setCurrentPage,
    setPageSize,
    clearError
  } = useUserStore()

  const [openDialog, setOpenDialog] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [filterRole, setFilterRole] = useState<string>("")

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers, filterRole])

  const handleAddUser = () => {
    setEditingUser(null)
    setOpenDialog(true)
  }

  const handleEditUser = (user: User) => {
    setEditingUser(user)
    setOpenDialog(true)
  }

  const handleDeleteUser = async (userId: number) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa người dùng này?")) {
      try {
        await deleteUser(userId)
        toast.success("Xóa người dùng thành công")
      } catch (error: any) {
        toast.error(error.message || "Xóa người dùng thất bại")
      }
    }
  }

  const handleRefresh = () => {
    fetchUsers()
  }

  // Not needed as we use onPageChange directly in TablePagination

  const handleRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPageSize(parseInt(event.target.value, 10))
  }

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return "N/A"
    try {
      return format(new Date(dateString), "dd/MM/yyyy")
    } catch (error) {
      return "Invalid date"
    }
  }

  if (error) {
    return (
      <Box>
        <Alert severity="error" onClose={clearError}>
          {error}
        </Alert>
      </Box>
    )
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Quản lý người dùng</Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
            sx={{ mr: 1 }}
          >
            Làm mới
          </Button>
          <Button variant="contained" startIcon={<AddIcon />} onClick={handleAddUser}>
            Thêm người dùng
          </Button>
        </Box>
      </Box>

      <Box mb={3} display="flex" gap={2}>
        <TextField
          sx={{ flexGrow: 1 }}
          placeholder="Tìm kiếm theo tên, email, số điện thoại..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      {isLoading ? (
        <Box display="flex" justifyContent="center" p={4}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>Ảnh</TableCell>
                  <TableCell>Họ tên</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Ngày sinh</TableCell>
                  <TableCell>Số điện thoại</TableCell>
                  <TableCell>Vai trò</TableCell>
                  <TableCell align="center">Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {!users || users.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      Không có dữ liệu người dùng
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>{user.id}</TableCell>
                      <TableCell>
                        <Avatar src={user.avatarUrl || undefined} alt={user.fullName}>
                          {user.fullName?.charAt(0) || "U"}
                        </Avatar>
                      </TableCell>
                      <TableCell>{user.fullName}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{formatDate(user.dob)}</TableCell>
                      <TableCell>{user.phoneNumber || "N/A"}</TableCell>
                      <TableCell>
                        <Chip
                          label={ROLE_LABELS[user.role as keyof typeof ROLE_LABELS]}
                          color={roleColors[user.role]}
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="center">
                        <IconButton size="small" onClick={() => handleEditUser(user)} color="primary">
                          <EditIcon />
                        </IconButton>
                        <IconButton size="small" onClick={() => handleDeleteUser(user.id)} color="error">
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <Box display="flex" justifyContent="flex-end" mt={2}>
            <TablePagination
              component="div"
              count={totalPages}
              page={currentPage - 1}
              onPageChange={(e, page) => setCurrentPage(page + 1)}
              rowsPerPage={pageSize}
              onRowsPerPageChange={handleRowsPerPageChange}
              labelRowsPerPage="Số dòng mỗi trang:"
              rowsPerPageOptions={[5, 10, 25, 50]}
            />
          </Box>
        </>
      )}

      <UserFormDialog open={openDialog} onClose={() => setOpenDialog(false)} user={editingUser} />
    </Box>
  )
}

export default UserManagementPage
