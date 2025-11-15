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
  Avatar,
  CircularProgress,
  Alert,
  TablePagination,
  Tooltip,
} from "@mui/material"
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon
} from "@mui/icons-material"
import { toast } from "react-toastify"
import MedicineFormDialog from "../components/MedicineFormDialog"
import type { Medicine } from "../../../types/medicines"
import { MedicineCategory, MedicineCategoryLabels, Location, LocationLabels } from "../../../types/medicines"
import { useMedicineStore } from "../../../stores/medicineStore"

const MedicineManagementPage: React.FC = () => {
  const {
    medicines,
    isLoading,
    error,
    searchTerm,
    currentPage,
    pageSize,
    totalElements,
    fetchMedicines,
    deleteMedicine,
    setSearchTerm,
    setCurrentPage,
    setPageSize,
    clearError,
  } = useMedicineStore()

  const [openDialog, setOpenDialog] = useState(false)
  const [editingMedicine, setEditingMedicine] = useState<Medicine | null>(null)

  useEffect(() => {
    fetchMedicines()
  }, [fetchMedicines])

  const handleAddMedicine = () => {
    setEditingMedicine(null)
    setOpenDialog(true)
  }

  const handleEditMedicine = (medicine: Medicine) => {
    setEditingMedicine(medicine)
    setOpenDialog(true)
  }

  const handleDeleteMedicine = async (medicineId: number) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa thuốc này?")) {
      try {
        await deleteMedicine(medicineId)
        toast.success("Xóa thuốc thành công")
      } catch (error: any) {
        toast.error(error.message || "Xóa thuốc thất bại")
      }
    }
  }

  const handleRefresh = () => {
    fetchMedicines()
  }

  // Not needed as we use onChange directly in TextField

  const handleRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPageSize(parseInt(event.target.value, 10))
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
        <Typography variant="h4">Quản lý thuốc</Typography>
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
            onClick={handleAddMedicine}
          >
            Thêm thuốc
          </Button>
        </Box>
      </Box>

      <Box mb={3} display="flex" gap={2}>
        <TextField
          sx={{ flexGrow: 1 }}
          placeholder="Tìm kiếm theo tên, mã thuốc, loại thuốc..."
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
                  <TableCell>Hình ảnh</TableCell>
                  <TableCell>Mã thuốc</TableCell>
                  <TableCell>Tên thuốc</TableCell>
                  <TableCell>Loại thuốc</TableCell>
                  <TableCell>Vị trí</TableCell>
                  <TableCell>Mô tả</TableCell>
                  <TableCell align="center">Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {!medicines || medicines.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      Không có dữ liệu thuốc
                    </TableCell>
                  </TableRow>
                ) : (
                  medicines.map((medicine: Medicine) => (
                    <TableRow key={medicine.id}>
                      <TableCell>
                        <Avatar src={medicine.imageUrl || undefined} alt={medicine.name} sx={{ width: 40, height: 40 }} />
                      </TableCell>
                      <TableCell>{medicine.code}</TableCell>
                      <TableCell>{medicine.name}</TableCell>
                      <TableCell>
                        <Chip
                          label={MedicineCategoryLabels[medicine.category as MedicineCategory] || medicine.category}
                          color="primary"
                          size="small"
                        />
                      </TableCell>
                      <TableCell>{LocationLabels[medicine.location as Location] || medicine.location}</TableCell>
                      <TableCell>
                        <Tooltip title={medicine.description || "Không có mô tả"} arrow placement="top">
                          <Box sx={{
                            maxWidth: 150,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            cursor: 'pointer'
                          }}>
                            {medicine.description || "N/A"}
                          </Box>
                        </Tooltip>
                      </TableCell>
                      <TableCell align="center">
                        <IconButton size="small" onClick={() => handleEditMedicine(medicine)} color="primary">
                          <EditIcon />
                        </IconButton>
                        <IconButton size="small" onClick={() => handleDeleteMedicine(medicine.id)} color="error">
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
              onPageChange={(_, page) => setCurrentPage(page + 1)}
              rowsPerPage={pageSize}
              onRowsPerPageChange={handleRowsPerPageChange}
              labelRowsPerPage="Số dòng mỗi trang:"
              rowsPerPageOptions={[5, 10, 25, 50]}
            />
          </Box>
        </>
      )}

      <MedicineFormDialog open={openDialog} onClose={() => setOpenDialog(false)} medicine={editingMedicine} />
    </Box>
  )
}

export default MedicineManagementPage
