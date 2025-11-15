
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
  TextField,
  InputAdornment,
  CircularProgress,
  Alert,
  TablePagination,
  IconButton,
} from "@mui/material"
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
} from "@mui/icons-material"
import { usePatientStore } from "../../../stores/patientStore"
import { format } from "date-fns"
import { toast } from "react-toastify"
import type { Patient } from "../../../types/patients"
import PatientFormDialog from "../components/PatientFormDialog"

const PatientManagementPage: React.FC = () => {
  const {
    patients,
    isLoading,
    error,
    searchTerm,
    currentPage,
    pageSize,
    totalElements,
    fetchPatients,
    deletePatient,
    setSearchTerm,
    setCurrentPage,
    setPageSize,
    clearError
  } = usePatientStore()

  const [openDialog, setOpenDialog] = useState(false)
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null)

  useEffect(() => {
    fetchPatients()
  }, [fetchPatients])

  const handleAddPatient = () => {
    setEditingPatient(null)
    setOpenDialog(true)
  }

  const handleEditPatient = (patient: Patient) => {
    setEditingPatient(patient)
    setOpenDialog(true)
  }

  const handleDeletePatient = async (patientId: number) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa bệnh nhân này?")) {
      try {
        await deletePatient(patientId)
        toast.success("Xóa bệnh nhân thành công")
      } catch (error: any) {
        toast.error(error.message || "Xóa bệnh nhân thất bại")
      }
    }
  }

  const handleRefresh = () => {
    fetchPatients()
  }

  // Not needed as we use onChange directly in TextField

  const handleRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPageSize(parseInt(event.target.value, 10))
  }

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return "N/A"
    try {
      return format(new Date(dateString), "dd/MM/yyyy")
    } catch {
      return dateString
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
        <Typography variant="h4">Quản lý bệnh nhân</Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
            sx={{ mr: 1 }}
          >
            Làm mới
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAddPatient}
          >
            Thêm bệnh nhân
          </Button>
        </Box>
      </Box>

      <Box mb={3} display="flex" gap={2}>
        <TextField
          sx={{ flexGrow: 1 }}
          placeholder="Tìm kiếm theo tên, mã bệnh nhân, số điện thoại..."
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
                  <TableCell>Mã BN</TableCell>
                  <TableCell>Họ tên</TableCell>
                  <TableCell>Ngày sinh</TableCell>
                  <TableCell>Số điện thoại</TableCell>
                  <TableCell>Địa chỉ</TableCell>
                  <TableCell align="center">Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {!patients || patients.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      Không có dữ liệu bệnh nhân
                    </TableCell>
                  </TableRow>
                ) : (
                  patients.map((patient) => (
                    <TableRow key={patient.id}>
                      <TableCell>{patient.id}</TableCell>
                      <TableCell>{patient.code}</TableCell>
                      <TableCell>{patient.fullName}</TableCell>
                      <TableCell>{formatDate(patient.dob)}</TableCell>
                      <TableCell>{patient.phoneNumber || "N/A"}</TableCell>
                      <TableCell>{patient.address || "N/A"}</TableCell>
                      <TableCell align="center">
                        <IconButton size="small" onClick={() => handleEditPatient(patient)} color="primary">
                          <EditIcon />
                        </IconButton>
                        <IconButton size="small" onClick={() => handleDeletePatient(patient.id)} color="error">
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
              count={totalElements}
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

      <PatientFormDialog open={openDialog} onClose={() => setOpenDialog(false)} patient={editingPatient} />
    </Box>
  )
}

export default PatientManagementPage
