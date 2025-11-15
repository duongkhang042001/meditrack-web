import { useState } from "react"
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    type DragEndEvent,
} from "@dnd-kit/core"
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Typography,
    Box,
    Chip,
    IconButton,
    Alert,
    CircularProgress,
    Snackbar,
    Tabs,
    Tab,
    Button
} from "@mui/material"
import { DragIndicator, Delete as DeleteIcon } from "@mui/icons-material"
import { format } from "date-fns"
import { toast } from "react-toastify"
import { useRegistrationStore } from "../../../stores/registrationStore"
import { type Registration, RegistrationStatus } from "../../../types/registrations"
import { useNavigate } from "react-router-dom"

interface SortableRowProps {
    registration: Registration
    onDelete: (registrationId: number) => void
    onTreatment: (registration: Registration) => void
}

function SortableRow({ registration, onDelete, onTreatment }: SortableRowProps) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: registration.id.toString(),
        disabled: registration.isResolved // Disable drag for resolved registrations
    })

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    }

    return (
        <TableRow
            ref={setNodeRef}
            style={style}
            sx={{
                cursor: registration.isResolved ? "default" : (isDragging ? "grabbing" : "grab"),
                "&:hover": {
                    backgroundColor: "rgba(0, 0, 0, 0.04)",
                },
            }}
        >
            <TableCell>
                <Box
                    {...(!registration.isResolved ? { ...attributes, ...listeners } : {})}
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        cursor: registration.isResolved ? "default" : "grab",
                        "&:active": {
                            cursor: registration.isResolved ? "default" : "grabbing",
                        },
                    }}
                >
                    {!registration.isResolved && <DragIndicator sx={{ color: "text.secondary" }} />}
                </Box>
            </TableCell>
            <TableCell>
                <Typography variant="body2">{registration.queueNumber}</Typography>
            </TableCell>
            <TableCell>
                <Box sx={{ display: "flex", flexDirection: "column" }}>
                    <Typography variant="body2" fontWeight="medium">
                        {registration.patientName || 'N/A'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        Mã BN: {registration.patientCode || 'N/A'}
                    </Typography>
                </Box>
            </TableCell>
            <TableCell>
                <Typography variant="body2">
                    {format(new Date(registration.registrationDate), 'dd/MM/yyyy')}
                </Typography>
            </TableCell>

            <TableCell>
                <Chip
                    label={registration.isResolved ? "Đã xử lý" : "Chưa xử lý"}
                    color={registration.isResolved ? "success" : "default"}
                    variant="outlined"
                    size="small"
                />
            </TableCell>
            <TableCell>
                <Button
                    variant="contained"
                    color="primary"
                    size="small"
                    onClick={() => onTreatment(registration)}
                    disabled={registration.isResolved}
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
            <TableCell>
                <Box sx={{ display: 'flex', gap: 1 }}>
                    <IconButton disabled={registration.isResolved} size="small" onClick={() => onDelete(registration.id)} color="error">
                        <DeleteIcon />
                    </IconButton>
                </Box>
            </TableCell>
        </TableRow>
    )
}

interface RegistrationTableProps {
    dateFilter?: string;
}

export default function RegistrationTable({ dateFilter }: RegistrationTableProps) {
    const {
        registrations,
        fetchRegistrationsByDate,
        updatePriority,
        deleteRegistration,
        resolveQueue
    } = useRegistrationStore()

    const navigate = useNavigate()

    const [activeTab, setActiveTab] = useState<number>(0) // 0: Chưa xử lý, 1: Đã xử lý
    const [isUpdating, setIsUpdating] = useState(false)
    const [notification, setNotification] = useState<{
        open: boolean
        message: string
        severity: "success" | "error"
    }>({
        open: false,
        message: "",
        severity: "success",
    })

    const handleDeleteRegistration = async (id: number) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa đăng ký này?")) {
            try {
                await deleteRegistration(id)
                toast.success("Xóa đăng ký thành công")
            } catch (error) {
                toast.error("Xóa đăng ký thất bại")
            }
        }
    }

    async function updatePriorityOrder(newRegistrations: Registration[]) {
        try {
            setIsUpdating(true)

            // Update each registration's priority based on its new position
            // Only update unresolved registrations
            const unresolvedRegistrations = newRegistrations.filter(reg => !reg.isResolved)
            for (let i = 0; i < unresolvedRegistrations.length; i++) {
                const reg = unresolvedRegistrations[i]
                // Only update if priority has changed
                if (reg.priority !== i + 1) {
                    await updatePriority(reg.id, i + 1)
                }
            }

            setNotification({
                open: true,
                message: "Cập nhật thứ tự ưu tiên thành công!",
                severity: "success",
            })

            // Refetch the registrations to get the updated order
            try {
                if (dateFilter) {
                    await fetchRegistrationsByDate(dateFilter)
                }
            } catch (err) {
                console.error("Failed to refetch registrations:", err)
            }
        } catch (error) {
            console.error("Error updating order:", error)
            setNotification({
                open: true,
                message: "Có lỗi xảy ra khi cập nhật thứ tự!",
                severity: "error",
            })
        } finally {
            setIsUpdating(false)
        }
    }

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        }),
    )

    function handleDragEnd(event: DragEndEvent) {
        try {
            const { active, over } = event

            if (!over || active.id === over.id) {
                return
            }

            // Get the dragged registration
            const draggedReg = registrations.find(r => r.id.toString() === active.id)
            if (!draggedReg || draggedReg.isResolved) {
                return
            }

            const oldIndex = registrations.findIndex((item) => item.id.toString() === active.id)
            const newIndex = registrations.findIndex((item) => item.id.toString() === over.id)

            if (oldIndex === -1 || newIndex === -1) {
                console.error("Failed to find registration in the list")
                return
            }

            // Create new array with the updated order
            const reorderedList = arrayMove(registrations, oldIndex, newIndex)

            // Update priorities
            updatePriorityOrder(reorderedList)
        } catch (error) {
            console.error("Error in drag end handler:", error)
            setNotification({
                open: true,
                message: "Có lỗi xảy ra khi thay đổi thứ tự!",
                severity: "error",
            })
        }
    }

    // Lọc danh sách đăng ký theo trạng thái đã/chưa xử lý
    const filteredRegistrations = registrations.filter(registration => {
        // Tab 0: Chưa xử lý, Tab 1: Đã xử lý
        return activeTab === 0 ? !registration.isResolved : registration.isResolved;
    });

    const handleChangeTab = (_event: React.SyntheticEvent, newValue: number) => {
        setActiveTab(newValue);
    };

    const handleTreatment = async (registration: Registration) => {
        if (window.confirm(`Bạn có chắc chắn muốn bắt đầu khám bệnh cho bệnh nhân ${registration.patientName}?`)) {
            try {
                // Sử dụng API mới, chỉ cần truyền registrationId
                const data = await resolveQueue(registration.id);

                toast.success(`Bắt đầu khám bệnh cho bệnh nhân ${registration.patientName}`);

                // Cập nhật lại dữ liệu
                if (dateFilter) {
                    fetchRegistrationsByDate(dateFilter);
                }

                navigate(`/examinations/${data.id}/update`)
            } catch (error) {
                toast.error("Có lỗi xảy ra khi xử lý đăng ký");
                console.error("Error resolving registration:", error);
            }
        }
    };

    return (
        <Box sx={{ width: "100%" }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
                <Tabs
                    value={activeTab}
                    onChange={handleChangeTab}
                    aria-label="registration tabs"
                    indicatorColor="primary"
                    textColor="primary"
                >
                    <Tab
                        label={`Chưa xử lý (${registrations.filter(r => !r.isResolved).length})`}
                        id="unresolved-tab"
                        aria-controls="unresolved-tabpanel"
                    />
                    <Tab
                        label={`Đã xử lý (${registrations.filter(r => r.isResolved).length})`}
                        id="resolved-tab"
                        aria-controls="resolved-tabpanel"
                    />
                </Tabs>
            </Box>

            <TableContainer component={Paper} elevation={2}>
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                    <Table sx={{ minWidth: 650 }}>
                        <TableHead>
                            <TableRow sx={{ backgroundColor: "grey.50" }}>
                                <TableCell sx={{ width: 50 }}>
                                    <Typography variant="subtitle2" fontWeight="bold">
                                        #
                                    </Typography>
                                </TableCell>
                                <TableCell>
                                    <Typography variant="subtitle2" fontWeight="bold">
                                        STT
                                    </Typography>
                                </TableCell>
                                <TableCell>
                                    <Typography variant="subtitle2" fontWeight="bold">
                                        Tên bệnh nhân
                                    </Typography>
                                </TableCell>
                                <TableCell>
                                    <Typography variant="subtitle2" fontWeight="bold">
                                        Ngày đăng ký
                                    </Typography>
                                </TableCell>

                                <TableCell>
                                    <Typography variant="subtitle2" fontWeight="bold">
                                        Đã xử lý
                                    </Typography>
                                </TableCell>

                                <TableCell>
                                    <Typography
                                        variant="subtitle2"
                                        fontWeight="bold"
                                    >
                                        Khám bệnh
                                    </Typography>
                                </TableCell>
                                <TableCell>
                                    <Typography variant="subtitle2" fontWeight="bold">
                                        Thao tác
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredRegistrations.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center">
                                        <Typography variant="subtitle1" py={2}>
                                            {activeTab === 0
                                                ? "Không có đăng ký nào chưa xử lý"
                                                : "Không có đăng ký nào đã xử lý"}
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                <SortableContext
                                    items={filteredRegistrations.map((reg) => reg.id.toString())}
                                    strategy={verticalListSortingStrategy}
                                >
                                    {filteredRegistrations.map((registration) => (
                                        <SortableRow
                                            key={registration.id}
                                            registration={registration}
                                            onDelete={handleDeleteRegistration}
                                            onTreatment={handleTreatment}
                                        />
                                    ))}
                                </SortableContext>
                            )}
                        </TableBody>
                    </Table>
                </DndContext>
            </TableContainer>

            <Snackbar
                open={notification.open}
                autoHideDuration={5000}
                onClose={() => setNotification(prev => ({ ...prev, open: false }))}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert severity={notification.severity} variant="filled">
                    {notification.message}
                </Alert>
            </Snackbar>

            {
                isUpdating && (
                    <Box
                        sx={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            backgroundColor: 'rgba(255, 255, 255, 0.7)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            zIndex: 1000
                        }}
                    >
                        <CircularProgress />
                    </Box>
                )
            }
        </Box >
    )
}