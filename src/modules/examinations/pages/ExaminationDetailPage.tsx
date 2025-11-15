import {
    Box,
    Button,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Divider,
    Chip,
    Stack,
    CircularProgress,
    Paper,
    Alert,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { useExaminationStore } from "../../../stores/examinationStore";
import { ExaminationStatusLabels } from "../../../types/examinations";
import type { Examination } from "../../../types/examinations";

const statusMap: Record<string, { color: "default" | "success" | "warning" | "error" }> = {
    PENDING: { color: "warning" },
    IN_PROGRESS: { color: "warning" },
    COMPLETED: { color: "success" },
    CANCELLED: { color: "error" },
};

const ExaminationDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { fetchExaminationById, isLoading, error } = useExaminationStore();

    const [data, setData] = useState<Examination | null>(null);
    const [isError, setIsError] = useState<string | null>(null);

    useEffect(() => {
        const loadExamination = async () => {
            if (!id) return;

            try {
                const examinationData = await fetchExaminationById(Number(id));
                setData(examinationData);
                setIsError(null);
            } catch (err) {
                console.error("Lỗi khi tải dữ liệu khám bệnh:", err);
                setIsError(err instanceof Error ? err.message : "Không thể tải thông tin phiếu khám");
            }
        };

        loadExamination();
    }, [id, fetchExaminationById]);

    if (isLoading) return (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
            <CircularProgress />
        </Box>
    );

    if (isError || error) return (
        <Alert severity="error" sx={{ mt: 2 }}>
            {isError || error}
        </Alert>
    );

    if (!data) return (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
            <Typography>Không tìm thấy phiếu khám</Typography>
        </Box>
    );

    const status = statusMap[data.status] || { color: "default" };

    const handlePrint = () => {
        window.print(); // Hoặc dùng thư viện html2pdf, jsPDF nếu cần PDF
    };

    const handleEdit = () => {
        navigate(`/examinations/${data.id}/edit`);
    };

    const handleBack = () => {
        navigate(-1); // hoặc navigate('/examinations')
    };

    const handleExportPrescription = async () => {
        if (!data || !data.id) return;

        try {
            const blob = await useExaminationStore.getState().exportPrescription(data.id);

            // Create a blob URL and trigger a download
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            a.download = `prescription_${data.id}.pdf`;
            document.body.appendChild(a);
            a.click();

            // Clean up
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (err) {
            console.error("Lỗi khi xuất đơn thuốc:", err);
        }
    };

    return (
        <Box p={3}>
            <Box display="flex" justifyContent="space-between" alignItems="center">
                <Typography variant="h4">Chi tiết phiếu khám #{data.id}</Typography>

                <Stack direction="row" spacing={1}>
                    <Button variant="outlined" onClick={handleBack}>Quay lại</Button>
                    <Button variant="outlined" onClick={handleEdit}>Chỉnh sửa</Button>
                    <Button variant="contained" color="primary" onClick={handlePrint}>In phiếu</Button>
                    {data.hasPrescription && (
                        <Button variant="contained" color="secondary" onClick={handleExportPrescription}>
                            Xuất đơn thuốc
                        </Button>
                    )}
                </Stack>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
                <Typography variant="h6" gutterBottom>Thông tin chung</Typography>
                <Box display="grid" gridTemplateColumns="repeat(2, 1fr)" gap={2}>
                    <Typography><strong>Mã bệnh nhân:</strong> {data.patientCode}</Typography>
                    <Typography><strong>Họ tên:</strong> {data.patientName}</Typography>
                    <Typography><strong>Bác sĩ phụ trách:</strong> {data.doctorName}</Typography>
                    <Typography><strong>Ngày khám:</strong> {new Date(data.examDate).toLocaleString("vi-VN")}</Typography>
                    <Typography><strong>Ngày tạo:</strong> {data.createdAt && new Date(data.createdAt).toLocaleString("vi-VN")}</Typography>
                    <Typography><strong>Người tạo:</strong> {data.createdBy || "N/A"}</Typography>
                    <Box>
                        <strong>Trạng thái: </strong>
                        <Chip
                            label={ExaminationStatusLabels[data.status as keyof typeof ExaminationStatusLabels] || data.status}
                            color={status.color}
                            size="small"
                        />
                    </Box>
                    {data.reExamDate && (
                        <Typography><strong>Ngày tái khám:</strong> {new Date(data.reExamDate).toLocaleString("vi-VN")}</Typography>
                    )}
                </Box>
            </Paper>

            <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
                <Typography variant="h6" gutterBottom>Thông tin khám bệnh</Typography>
                <Box mt={1}>
                    <Typography variant="subtitle1" fontWeight="bold">Chẩn đoán</Typography>
                    <Typography sx={{ mt: 1, whiteSpace: "pre-wrap", mb: 2 }}>
                        {data.diagnosis || "Chưa có chẩn đoán."}
                    </Typography>

                    <Typography variant="subtitle1" fontWeight="bold">Ghi chú</Typography>
                    <Typography sx={{ mt: 1, whiteSpace: "pre-wrap" }}>
                        {data.notes || "Không có ghi chú."}
                    </Typography>

                    {data.prescriptionCount && (
                        <Typography sx={{ mt: 2 }}><strong>Số lượng thuốc kê đơn:</strong> {data.prescriptionCount}</Typography>
                    )}
                </Box>
            </Paper>

            <Paper elevation={1} sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>Đơn thuốc</Typography>
                {!data.hasPrescription || !data.prescription?.items || data.prescription.items.length === 0 ? (
                    <Typography sx={{ mt: 1 }}>Chưa kê thuốc hoặc dịch vụ.</Typography>
                ) : (
                    <Table size="small" sx={{ mt: 1 }}>
                        <TableHead>
                            <TableRow>
                                <TableCell>Tên thuốc</TableCell>
                                <TableCell align="right">Khối lượng</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {data.prescription.items.map((item, idx) => (
                                <TableRow key={item.id || idx}>
                                    <TableCell>{item.medicineName}</TableCell>
                                    <TableCell align="right">{item.dosage} gam</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}

                {data.prescription && (
                    <Box mt={2}>
                        {data.prescription.dispensedBy && (
                            <>
                                <Typography><strong>Người cấp phát:</strong> {data.prescription.dispenserName}</Typography>
                                <Typography><strong>Ngày cấp phát:</strong> {data.prescription.dispenseDate &&
                                    new Date(data.prescription.dispenseDate).toLocaleString("vi-VN")}</Typography>
                            </>
                        )}
                    </Box>
                )}
            </Paper>
        </Box>
    );
};

export default ExaminationDetailPage;
