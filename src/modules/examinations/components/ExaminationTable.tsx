import React from "react";
import {
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TablePagination,
    IconButton,
    Chip,
    Stack,
    Tooltip,
    Button,
} from "@mui/material";
import {
    Edit as EditIcon,
    Delete as DeleteIcon,
    Visibility as ViewIcon,
    CheckCircle as CompleteIcon,
    Download as DownloadIcon,
    MedicalServices as ExamineIcon,
} from "@mui/icons-material";
import { format } from "date-fns";
import { type Examination, ExaminationStatus, ExaminationStatusLabels } from "../../../types/examinations";

interface ExaminationTableProps {
    examinations: Examination[];
    onDelete: (id: number) => void;
    onEdit?: (id: number) => void;
    onView?: (id: number) => void;
    onComplete?: (id: number) => void;
    onExportPrescription?: (id: number) => void;
    onExamine?: (id: number) => void; // ➕ Thêm prop này
    page: number;
    onPageChange: (event: unknown, newPage: number) => void;
    rowsPerPage: number;
    onRowsPerPageChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    totalElements: number;
}

const ExaminationTable: React.FC<ExaminationTableProps> = ({
    examinations,
    onDelete,
    onEdit,
    onView,
    onComplete,
    onExportPrescription,
    onExamine,
    page,
    onPageChange,
    rowsPerPage,
    onRowsPerPageChange,
    totalElements,
}) => {
    const formatDate = (dateString: string | undefined) => {
        if (!dateString) return "N/A";
        try {
            return format(new Date(dateString), "dd/MM/yyyy");
        } catch {
            return dateString;
        }
    };

    const getStatusChipColor = (status: string) => {
        switch (status) {
            case ExaminationStatus.PENDING:
                return "warning";
            case ExaminationStatus.IN_PROGRESS:
                return "info";
            case ExaminationStatus.COMPLETED:
                return "success";
            case ExaminationStatus.CANCELLED:
                return "error";
            default:
                return "default";
        }
    };

    return (
        <Paper sx={{ width: "100%", overflow: "hidden" }}>
            <TableContainer sx={{ maxHeight: 640 }}>
                <Table stickyHeader aria-label="sticky table">
                    <TableHead>
                        <TableRow>
                            <TableCell>Mã BN</TableCell>
                            <TableCell>Bệnh nhân</TableCell>
                            <TableCell>Bác sĩ</TableCell>
                            <TableCell>Ngày khám</TableCell>
                            <TableCell>Trạng thái</TableCell>
                            <TableCell>Khám bệnh</TableCell>
                            <TableCell align="center">Thao tác</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {examinations.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={8} align="center">
                                    Không có dữ liệu
                                </TableCell>
                            </TableRow>
                        ) : (
                            examinations.map((examination) => (
                                <TableRow key={examination.id}>
                                    <TableCell>{examination.patientCode}</TableCell>
                                    <TableCell>{examination.patientName}</TableCell>
                                    <TableCell>{examination.doctorName}</TableCell>
                                    <TableCell>{formatDate(examination.examDate)}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={ExaminationStatusLabels[examination.status as ExaminationStatus] || examination.status}
                                            color={getStatusChipColor(examination.status) as "warning" | "info" | "success" | "error" | "default"}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Button
                                            variant="contained"
                                            color="primary"
                                            size="small"
                                            onClick={() => onEdit?.(examination.id)}
                                            disabled={examination.hasPrescription}
                                            sx={{
                                                fontWeight: "bold",
                                                background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                                                boxShadow: '0 4px 8px rgba(33, 150, 243, 0.5)',
                                                padding: '6px 16px',
                                                letterSpacing: '0.5px',
                                                '&:hover': {
                                                    boxShadow: '0 6px 10px rgba(33, 150, 243, 0.7)',
                                                    transform: 'translateY(-1px)',
                                                },
                                                '&.Mui-disabled': {
                                                    color: 'white',
                                                    opacity: 0.7,
                                                    backgroundColor: 'rgba(0, 0, 0, 0.12)'
                                                }
                                            }}
                                        >
                                            Khám bệnh
                                        </Button>
                                    </TableCell>
                                    <TableCell align="right">
                                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                                            {onView && (
                                                <Tooltip title="Xem chi tiết">
                                                    <IconButton
                                                        size="small"
                                                        color="primary"
                                                        onClick={() => onView(examination.id)}
                                                    >
                                                        <ViewIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                            )}

                                            <Tooltip title="Chỉnh sửa">
                                                <span>
                                                    <IconButton
                                                        size="small"
                                                        color="primary"
                                                        disabled={
                                                            examination.status === ExaminationStatus.COMPLETED ||
                                                            examination.status === ExaminationStatus.CANCELLED
                                                        }
                                                        onClick={() => onEdit?.(examination.id)}
                                                    >
                                                        <EditIcon fontSize="small" />
                                                    </IconButton>
                                                </span>
                                            </Tooltip>

                                            <Tooltip title="Hoàn thành">
                                                <span>
                                                    <IconButton
                                                        size="small"
                                                        color="success"
                                                        onClick={() => onComplete?.(examination.id)}
                                                        disabled={examination.status !== ExaminationStatus.IN_PROGRESS}
                                                    >
                                                        <CompleteIcon fontSize="small" />
                                                    </IconButton>
                                                </span>
                                            </Tooltip>

                                            <Tooltip title="Xuất đơn thuốc">
                                                <span>
                                                    <IconButton
                                                        size="small"
                                                        color="info"
                                                        onClick={() => onExportPrescription?.(examination.id)}
                                                        disabled={!examination.hasPrescription}
                                                    >
                                                        <DownloadIcon fontSize="small" />
                                                    </IconButton>
                                                </span>
                                            </Tooltip>

                                            <Tooltip title="Xóa">
                                                <span>
                                                    <IconButton
                                                        size="small"
                                                        color="error"
                                                        onClick={() => onDelete(examination.id)}
                                                        disabled={examination.status !== ExaminationStatus.PENDING}
                                                    >
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                </span>
                                            </Tooltip>
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
            <TablePagination
                rowsPerPageOptions={[5, 10, 25, 50]}
                component="div"
                count={totalElements}
                rowsPerPage={rowsPerPage}
                page={page - 1}
                onPageChange={(event, newPage) => onPageChange(event, newPage + 1)}
                onRowsPerPageChange={onRowsPerPageChange}
                labelRowsPerPage="Số hàng mỗi trang:"
                labelDisplayedRows={({ from, to, count }) =>
                    `${from}-${to} trên ${count !== -1 ? count : `hơn ${to}`}`
                }
            />
        </Paper>
    );
};

export default ExaminationTable;
