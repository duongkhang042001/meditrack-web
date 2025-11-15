import React, { useState, useEffect } from "react";
import {
    Box,
    Typography,
    Button,
    TextField,
    InputAdornment,
    CircularProgress,
    MenuItem,
} from "@mui/material";
import {
    Add as AddIcon,
    Search as SearchIcon,
    Refresh as RefreshIcon,
    CalendarMonth as CalendarIcon,
} from "@mui/icons-material";
import { toast } from "react-toastify";
import { format } from "date-fns";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider, DatePicker } from "@mui/x-date-pickers";
import { useNavigate } from "react-router-dom"; // ✅ Import hook điều hướng

import { useExaminationStore } from "../../../stores/examinationStore";
import { type Examination, ExaminationStatus } from "../../../types/examinations";
import ExaminationTable from "../../examinations/components/ExaminationTable";

const ExaminationManagementPage: React.FC = () => {
    const navigate = useNavigate(); // ✅ Hook điều hướng

    const {
        examinations,
        isLoading,
        error,
        searchTerm,
        currentPage,
        pageSize,
        totalElements,
        fetchExaminations,
        deleteExamination,
        completeExamination,
        exportPrescription,
        setSearchTerm,
        setCurrentPage,
        setPageSize,
        setFilter,
        clearFilters,
        clearError,
    } = useExaminationStore();

    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);
    const [statusFilter, setStatusFilter] = useState("");

    useEffect(() => {
        fetchExaminations();
    }, [currentPage, pageSize]);

    useEffect(() => {
        const handler = setTimeout(() => {
            fetchExaminations();
        }, 500);
        return () => clearTimeout(handler);
    }, [searchTerm, startDate, endDate, statusFilter]);

    useEffect(() => {
        if (error) {
            toast.error(error);
            clearError();
        }
    }, [error, clearError]);

    const handleDeleteExamination = async (examinationId: number) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa thông tin khám bệnh này?")) {
            try {
                await deleteExamination(examinationId);
                toast.success("Xóa thông tin khám bệnh thành công");
            } catch (error: any) {
                toast.error(error.message || "Xóa thông tin khám bệnh thất bại");
            }
        }
    };

    const handleCompleteExamination = async (examinationId: number) => {
        if (window.confirm("Bạn có chắc chắn muốn hoàn thành khám bệnh này?")) {
            try {
                await completeExamination(examinationId);
                toast.success("Hoàn thành khám bệnh thành công");
            } catch (error: any) {
                toast.error(error.message || "Hoàn thành khám bệnh thất bại");
            }
        }
    };

    const handleExportPrescription = async (examinationId: number) => {
        try {
            const blob = await exportPrescription(examinationId);
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `prescription_${examinationId}_${format(new Date(), "yyyyMMdd")}.docx`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error: any) {
            toast.error(error.message || "Xuất đơn thuốc thất bại");
        }
    };

    const handleRefresh = () => {
        clearFilters();
        setStartDate(null);
        setEndDate(null);
        setStatusFilter("");
        setSearchTerm("");
        fetchExaminations();
        toast.success("Đã làm mới danh sách khám bệnh");
    };

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(e.target.value);
    };

    const handleStatusFilterChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const status = event.target.value;
        setStatusFilter(status);
        setFilter("status", status || undefined);
    };

    const handleStartDateChange = (date: Date | null) => {
        setStartDate(date);
        setFilter("startDate", date ? format(date, "yyyy-MM-dd") : undefined);
    };

    const handleEndDateChange = (date: Date | null) => {
        setEndDate(date);
        setFilter("endDate", date ? format(date, "yyyy-MM-dd") : undefined);
    };

    const handlePageChange = (_: unknown, newPage: number) => {
        setCurrentPage(newPage);
    };

    const handleRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setPageSize(parseInt(event.target.value, 10));
    };

    const handleViewExamination = (examinationId: number) => {
        navigate(`/examinations/${examinationId}`);
    };

    const handleEditExamination = (examinationId: number) => {
        navigate(`/examinations/${examinationId}/update`);
    };

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4">Quản lý khám bệnh</Typography>
                <Box>
                    <Button
                        variant="outlined"
                        startIcon={<RefreshIcon />}
                        onClick={handleRefresh}
                        sx={{ mr: 1 }}
                        disabled={isLoading}
                    >
                        Làm mới
                    </Button>
                    <Button
                        variant="contained"
                        color="primary"
                        startIcon={<AddIcon />}
                        disabled={isLoading}
                    >
                        Thêm mới
                    </Button>
                </Box>
            </Box>

            <Box mb={3} display="flex" gap={2} alignItems="center">
                <TextField
                    sx={{ flexGrow: 1 }}
                    placeholder="Tìm kiếm theo tên bệnh nhân, mã bệnh nhân..."
                    value={searchTerm}
                    onChange={handleSearchChange}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon />
                            </InputAdornment>
                        ),
                    }}
                />

                <TextField
                    select
                    label="Trạng thái"
                    value={statusFilter}
                    onChange={handleStatusFilterChange}
                    sx={{ minWidth: 150 }}
                >
                    <MenuItem value="">Tất cả</MenuItem>
                    <MenuItem value={ExaminationStatus.PENDING}>Chờ khám</MenuItem>
                    <MenuItem value={ExaminationStatus.COMPLETED}>Đã khám</MenuItem>
                </TextField>

                <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                        label="Từ ngày"
                        value={startDate}
                        onChange={handleStartDateChange}
                        slotProps={{
                            textField: {
                                variant: "outlined",
                                InputProps: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <CalendarIcon />
                                        </InputAdornment>
                                    ),
                                },
                            },
                        }}
                    />
                    <DatePicker
                        label="Đến ngày"
                        value={endDate}
                        onChange={handleEndDateChange}
                        slotProps={{
                            textField: {
                                variant: "outlined",
                                InputProps: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <CalendarIcon />
                                        </InputAdornment>
                                    ),
                                },
                            },
                        }}
                    />
                </LocalizationProvider>
            </Box>

            {isLoading ? (
                <Box display="flex" justifyContent="center" my={4}>
                    <CircularProgress />
                </Box>
            ) : (
                <ExaminationTable
                    examinations={examinations}
                    onEdit={handleEditExamination}
                    onDelete={handleDeleteExamination}
                    onComplete={handleCompleteExamination}
                    onExportPrescription={handleExportPrescription}
                    onView={handleViewExamination}
                    page={currentPage}
                    onPageChange={handlePageChange}
                    rowsPerPage={pageSize}
                    onRowsPerPageChange={handleRowsPerPageChange}
                    totalElements={totalElements}
                />
            )}
        </Box>
    );
};

export default ExaminationManagementPage;
