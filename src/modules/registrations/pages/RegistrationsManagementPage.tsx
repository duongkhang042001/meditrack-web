import React, { useState, useEffect } from "react";
import {
    Box,
    Button,
    InputAdornment,
    TextField,
    Typography,
    CircularProgress,
} from "@mui/material";
import {
    Add as AddIcon,
    Search as SearchIcon,
    Refresh as RefreshIcon,
    CalendarMonth as CalendarIcon,
} from "@mui/icons-material";
import { format } from "date-fns";
import { toast } from "react-toastify";
import { useRegistrationStore } from "../../../stores/registrationStore";
import type { Registration } from "../../../types/registrations";
import RegistrationFormDialog from "../components/RegistrationFormDialog";
import RegistrationTable from "../components/RegistrationTable";
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';

const RegistrationsManagementPage: React.FC = () => {
    const [openDialog, setOpenDialog] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
    const [editingRegistration, setEditingRegistration] = useState<Registration | null>(null);

    const {
        isLoading,
        error,
        searchTerm,
        setSearchTerm,
        fetchRegistrations,
        fetchRegistrationsByDate,
        clearError
    } = useRegistrationStore();

    useEffect(() => {
        if (selectedDate) {
            fetchRegistrationsByDate(format(selectedDate, 'yyyy-MM-dd'));
        } else {
            fetchRegistrations();
        }
    }, [selectedDate, fetchRegistrationsByDate, fetchRegistrations]);

    // Add a separate effect to handle search term changes with debounce
    useEffect(() => {
        const handler = setTimeout(() => {
            if (selectedDate) {
                fetchRegistrationsByDate(format(selectedDate, 'yyyy-MM-dd'));
            } else {
                fetchRegistrations();
            }
        }, 500); // 500ms debounce

        return () => clearTimeout(handler);
    }, [searchTerm, fetchRegistrations, fetchRegistrationsByDate, selectedDate]);

    useEffect(() => {
        if (error) {
            toast.error(error);
            clearError();
        }
    }, [error, clearError]);

    const handleRefresh = () => {
        if (selectedDate) {
            fetchRegistrationsByDate(format(selectedDate, 'yyyy-MM-dd'));
        } else {
            fetchRegistrations();
        }
        toast.success("Đã làm mới danh sách đăng ký");
    };

    const handleAddRegistration = () => {
        setEditingRegistration(null);
        setOpenDialog(true);
    };

    const handleDateChange = (newDate: Date | null) => {
        // Just update the local state - the useEffect will handle the fetch
        setSelectedDate(newDate);
    };

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4">Đăng ký khám</Typography>
                <Box>
                    <Button
                        startIcon={<RefreshIcon />}
                        sx={{ mr: 1 }}
                        variant="outlined"
                        onClick={handleRefresh}
                        disabled={isLoading}
                    >
                        Làm mới
                    </Button>
                    <Button
                        startIcon={<AddIcon />}
                        onClick={handleAddRegistration}
                        variant="contained"
                        color="primary"
                        disabled={isLoading}
                    >
                        Thêm đăng ký
                    </Button>
                </Box>
            </Box>

            <Box mb={3} display="flex" gap={2} alignItems="center">
                <TextField
                    sx={{ flexGrow: 1 }}
                    placeholder="Tìm kiếm theo tên bệnh nhân, mã bệnh nhân..."
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        // We will use the useEffect with debounce to handle the actual search
                    }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon />
                            </InputAdornment>
                        ),
                    }}
                />

                <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                        label="Chọn ngày"
                        value={selectedDate}
                        onChange={handleDateChange}
                        slotProps={{
                            textField: {
                                variant: 'outlined',
                                InputProps: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <CalendarIcon />
                                        </InputAdornment>
                                    )
                                }
                            }
                        }}
                    />
                </LocalizationProvider>
            </Box>

            {isLoading ? (
                <Box display="flex" justifyContent="center" alignItems="center" minHeight={200}>
                    <CircularProgress />
                </Box>
            ) : (
                <Box position="relative">
                    <RegistrationTable
                        dateFilter={selectedDate ? format(selectedDate, 'yyyy-MM-dd') : undefined}
                    />
                </Box>
            )}

            <RegistrationFormDialog
                open={openDialog}
                onClose={() => setOpenDialog(false)}
                registration={editingRegistration}
            />
        </Box>
    );
};

export default RegistrationsManagementPage;