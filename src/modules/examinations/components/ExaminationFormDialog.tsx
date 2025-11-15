import { useState, useEffect } from "react";
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField,
    MenuItem,
    Grid,
    CircularProgress,
    FormControl,
    InputLabel,
    Select,
} from "@mui/material";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider, DatePicker } from "@mui/x-date-pickers";
import { format } from "date-fns";
import { useExaminationStore } from "../../../stores/examinationStore";
import { usePatientStore } from "../../../stores/patientStore";
import { useAuthStore } from "../../../stores/authStore";
import { ExaminationStatus } from "../../../types/examinations";

interface ExaminationFormDialogProps {
    open: boolean;
    onClose: () => void;
    editingExamination: any | null;
}

const ExaminationFormDialog: React.FC<ExaminationFormDialogProps> = ({
    open,
    onClose,
    editingExamination,
}) => {
    const { addExamination, updateExamination } = useExaminationStore();
    const { patients, fetchPatients } = usePatientStore();
    const { currentUser } = useAuthStore();

    const [formData, setFormData] = useState({
        patientId: 0,
        examDate: new Date(),
        doctorId: currentUser?.id || 0,
        notes: "",
        status: ExaminationStatus.PENDING,
    });
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (open) {
            fetchPatients();
        }
    }, [open, fetchPatients]);

    useEffect(() => {
        if (editingExamination) {
            setFormData({
                patientId: editingExamination.patientId,
                examDate: new Date(editingExamination.examDate),
                doctorId: editingExamination.doctorId,
                notes: editingExamination.notes || "",
                status: editingExamination.status,
            });
        } else {
            // Reset to defaults for new examination
            setFormData({
                patientId: 0,
                examDate: new Date(),
                doctorId: currentUser?.id || 0,
                notes: "",
                status: ExaminationStatus.PENDING,
            });
        }
    }, [editingExamination, currentUser]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | { name?: string; value: unknown }>) => {
        const { name, value } = e.target;
        if (name) {
            setFormData({
                ...formData,
                [name]: value,
            });

            // Clear error for this field
            if (errors[name]) {
                setErrors(prev => ({ ...prev, [name]: "" }));
            }
        }
    };

    const handleDateChange = (date: Date | null) => {
        if (date) {
            setFormData({
                ...formData,
                examDate: date,
            });
        }
    };

    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!formData.patientId) {
            newErrors.patientId = "Vui lòng chọn bệnh nhân";
        }

        if (!formData.doctorId) {
            newErrors.doctorId = "Vui lòng chọn bác sĩ";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validateForm()) return;

        setLoading(true);
        try {
            const examinationData = {
                ...formData,
                examDate: format(formData.examDate, "yyyy-MM-dd'T'HH:mm:ss"),
            };

            if (editingExamination) {
                await updateExamination(editingExamination.id, examinationData);
            } else {
                await addExamination(examinationData);
            }

            onClose();
        } catch (error) {
            console.error("Failed to save examination:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>
                {editingExamination ? "Chỉnh sửa thông tin khám bệnh" : "Thêm thông tin khám bệnh mới"}
            </DialogTitle>
            <DialogContent>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                    <Grid item xs={12} md={6}>
                        <FormControl fullWidth error={!!errors.patientId}>
                            <InputLabel id="patient-select-label">Bệnh nhân</InputLabel>
                            <Select
                                labelId="patient-select-label"
                                id="patientId"
                                name="patientId"
                                value={formData.patientId}
                                label="Bệnh nhân"
                                onChange={handleInputChange}
                            >
                                <MenuItem value={0} disabled>
                                    <em>Chọn bệnh nhân</em>
                                </MenuItem>
                                {patients.map((patient) => (
                                    <MenuItem key={patient.id} value={patient.id}>
                                        {patient.fullName} ({patient.code})
                                    </MenuItem>
                                ))}
                            </Select>
                            {errors.patientId && (
                                <span style={{ color: "red", fontSize: "0.75rem" }}>{errors.patientId}</span>
                            )}
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <LocalizationProvider dateAdapter={AdapterDateFns}>
                            <DatePicker
                                label="Ngày khám"
                                value={formData.examDate}
                                onChange={handleDateChange}
                                format="dd/MM/yyyy"
                                slotProps={{
                                    textField: {
                                        fullWidth: true,
                                    },
                                }}
                            />
                        </LocalizationProvider>
                    </Grid>

                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            id="notes"
                            name="notes"
                            label="Ghi chú"
                            multiline
                            rows={3}
                            value={formData.notes}
                            onChange={handleInputChange}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <FormControl fullWidth error={!!errors.status}>
                            <InputLabel id="status-select-label">Trạng thái</InputLabel>
                            <Select
                                labelId="status-select-label"
                                id="status"
                                name="status"
                                value={formData.status}
                                label="Trạng thái"
                                onChange={handleInputChange}
                            >
                                <MenuItem value={ExaminationStatus.PENDING}>Chờ khám</MenuItem>
                                <MenuItem value={ExaminationStatus.IN_PROGRESS}>Đang khám</MenuItem>
                                <MenuItem value={ExaminationStatus.COMPLETED}>Hoàn thành</MenuItem>
                                <MenuItem value={ExaminationStatus.CANCELLED}>Đã hủy</MenuItem>
                            </Select>
                            {errors.status && (
                                <span style={{ color: "red", fontSize: "0.75rem" }}>{errors.status}</span>
                            )}
                        </FormControl>
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} variant="outlined" disabled={loading}>
                    Hủy
                </Button>
                <Button
                    onClick={handleSubmit}
                    variant="contained"
                    color="primary"
                    disabled={loading}
                    startIcon={loading && <CircularProgress size={20} />}
                >
                    Lưu
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default ExaminationFormDialog;
