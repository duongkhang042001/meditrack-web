import {
    Box,
    Button,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    TextField,
    Typography,
    Alert,
    Snackbar,
    Autocomplete,
} from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useExaminationStore } from "../../../stores/examinationStore";
import { useMedicineStore } from "../../../stores/medicineStore";
import { ExaminationStatusLabels } from "../../../types/examinations";
import { v4 as uuidv4 } from "uuid";

interface PrescriptionItem {
    localId: string;
    id?: number;
    medicineId: number;
    name: string;
    quantity: number;
    note: string;
    medicineCode?: string;
}

const ExaminationUpdatePage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { fetchExaminationById, prescribeExamination, isLoading } = useExaminationStore();
    const { medicines, fetchMedicines, setSearchTerm, isLoading: medicinesLoading } = useMedicineStore();

    const [data, setData] = useState<any>(null);
    const [note, setNote] = useState("");
    const [diagnosis, setDiagnosis] = useState("");
    const [prescriptionCount, setPrescriptionCount] = useState<number | null>(null);
    const [reExamDate, setReExamDate] = useState<string | null>(null);
    const [prescriptions, setPrescriptions] = useState<PrescriptionItem[]>([]);
    const [showAlert, setShowAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [alertType, setAlertType] = useState<"success" | "error">("success");
    const [submitAttempted, setSubmitAttempted] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);

    useEffect(() => {
        fetchMedicines();
    }, [fetchMedicines]);

    useEffect(() => {
        if (searchTimeout) {
            clearTimeout(searchTimeout);
        }

        const timeout = setTimeout(() => {
            if (searchQuery) {
                setSearchTerm(searchQuery);
            } else {
                fetchMedicines();
            }
        }, 300);

        setSearchTimeout(timeout);

        return () => {
            if (searchTimeout) clearTimeout(searchTimeout);
        };
    }, [searchQuery, setSearchTerm, fetchMedicines]);

    useEffect(() => {
        const loadExamination = async () => {
            if (!id) return;

            try {
                const examinationData = await fetchExaminationById(Number(id));

                setData(examinationData);
                setNote(examinationData.notes || "");
                setDiagnosis(examinationData.diagnosis || "");
                setPrescriptionCount(examinationData.prescriptionCount || null);
                setReExamDate(examinationData.reExamDate || null);

                if (examinationData.hasPrescription && examinationData.prescription && examinationData.prescription.items) {
                    // Get prescription items from prescription.items
                    const items = examinationData.prescription.items || [];
                    console.log("Prescription items from API:", JSON.stringify(items));
                    const validPrescriptions: PrescriptionItem[] = items.map((item: any) => ({
                        localId: uuidv4(),
                        id: item.id,
                        medicineId: Number(item.medicineId) || 0, // Ensure we have a valid number
                        name: item.medicineName || "",
                        quantity: typeof item.dosage === "number" ? item.dosage : parseInt(item.dosage) || 1,
                        note: item.instructions || "",
                        medicineCode: item.medicineCode || "",
                    }));
                    setPrescriptions(validPrescriptions);
                } else {
                    // Initialize with an empty prescription item
                    setPrescriptions([{ localId: uuidv4(), medicineId: 0, name: "", quantity: 1, note: "" }]);
                }
            } catch (err) {
                console.error("Lỗi khi tải dữ liệu khám bệnh:", err);
                setAlertType("error");
                setAlertMessage("Không thể tải thông tin phiếu khám");
                setShowAlert(true);
            }
        };

        loadExamination();
    }, [id, fetchExaminationById]);

    const handleAddPrescription = () => {
        setPrescriptions((prev) => [
            ...prev,
            { localId: uuidv4(), medicineId: 0, name: "", quantity: 1, note: "" },
        ]);
    };

    const handlePrescriptionChange = (
        index: number,
        key: keyof PrescriptionItem,
        value: string | number
    ) => {
        const updated = [...prescriptions];
        updated[index] = { ...updated[index], [key]: value };

        // If changing the medicineId, also update related fields
        if (key === "medicineId" && typeof value === "number" && value > 0) {
            const selectedMedicine = medicines.find(med => med.id === value);
            if (selectedMedicine) {
                updated[index].name = selectedMedicine.name;
                updated[index].medicineCode = selectedMedicine.code || "";
                console.log(`Updated prescription item ${index} with medicine ID=${value}, name="${selectedMedicine.name}"`);
            }
        }

        // If changing the name, try to find a matching medicine and update the medicineId
        if (key === "name" && typeof value === "string" && value.trim() !== "") {
            const selectedMedicine = medicines.find(med => med.name === value);
            if (selectedMedicine) {
                updated[index].medicineId = Number(selectedMedicine.id);
                updated[index].medicineCode = selectedMedicine.code || "";
                console.log(`Found medicine for name "${value}": ID=${selectedMedicine.id}`);
            }
        }

        setPrescriptions(updated);
    };

    const handleRemovePrescription = (index: number) => {
        setPrescriptions(prev => prev.filter((_, idx) => idx !== index));
    };

    const handleSubmit = async () => {
        setSubmitAttempted(true);

        if (!data) return;

        if (!diagnosis.trim()) {
            setAlertType("error");
            setAlertMessage("Vui lòng nhập chẩn đoán");
            setShowAlert(true);
            return;
        }

        setSubmitting(true);

        console.log("All prescriptions before filtering:", prescriptions);

        // First, try to resolve any prescription items that have names but no medicineId
        const updatedPrescriptions = [...prescriptions];
        let hasChanges = false;

        updatedPrescriptions.forEach((item, index) => {
            if (item.name.trim() !== "" && (!item.medicineId || item.medicineId === 0)) {
                // Look for a medicine with matching name
                const foundMedicine = medicines.find(med => med.name === item.name);
                if (foundMedicine) {
                    console.log(`Found medicine match for "${item.name}": ID=${foundMedicine.id}`);
                    updatedPrescriptions[index] = {
                        ...updatedPrescriptions[index],
                        medicineId: Number(foundMedicine.id)
                    };
                    hasChanges = true;
                }
            }
        });

        // Update prescriptions if we made any changes
        if (hasChanges) {
            setPrescriptions(updatedPrescriptions);
        }

        // Make sure medicineId is a number and greater than 0
        const validPrescriptions = updatedPrescriptions.filter(item => {
            const medicineId = Number(item.medicineId);
            return item.name.trim() !== "" && !isNaN(medicineId) && medicineId > 0;
        });

        console.log("Valid prescriptions after filtering:", validPrescriptions);

        try {
            // Use the new prescribeExamination endpoint
            const prescriptionPayload = {
                examinationId: Number(id),
                reExamDate: reExamDate || undefined, // Convert null to undefined for API
                diagnosis,
                notes: note,
                prescriptionCount: prescriptionCount || 0, // Use 0 if null
                prescriptionItems: validPrescriptions.length > 0
                    ? validPrescriptions.map(item => ({
                        medicineId: Number(item.medicineId),
                        dosage: Number(item.quantity)
                    }))
                    : [] // Ensure we send an empty array when no valid prescriptions
            };

            console.log("Sending prescription payload:", JSON.stringify(prescriptionPayload));
            await prescribeExamination(prescriptionPayload);

            setAlertType("success");
            setAlertMessage("Cập nhật phiếu khám và đơn thuốc thành công!");
            setShowAlert(true);

            // Redirect to detail page after 1 second
            setTimeout(() => {
                navigate(`/examinations/${id}`);
            }, 1000);

            const updatedData = await fetchExaminationById(Number(id));
            setData(updatedData);
            setNote(updatedData.notes || "");
            setDiagnosis(updatedData.diagnosis || "");

            if (updatedData.hasPrescription && updatedData.prescription && updatedData.prescription.items) {
                // Get prescription items from prescription.items
                const items = updatedData.prescription.items || [];
                console.log("Updated prescription items from API:", JSON.stringify(items));
                const validPrescriptions: PrescriptionItem[] = items.map((item: any) => ({
                    localId: uuidv4(),
                    id: item.id,
                    medicineId: Number(item.medicineId) || 0, // Ensure we have a valid number
                    name: item.medicineName || "",
                    quantity: typeof item.dosage === "number" ? item.dosage : parseInt(item.dosage) || 1,
                    note: item.instructions || "",
                    medicineCode: item.medicineCode || "",
                }));
                setPrescriptions(validPrescriptions);
            } else {
                setPrescriptions([{ localId: uuidv4(), medicineId: 0, name: "", quantity: 1, note: "" }]);
            }
        } catch (err) {
            console.error("Lỗi khi cập nhật phiếu khám:", err);
            setAlertType("error");
            setAlertMessage(err instanceof Error ? `Lỗi: ${err.message}` : "Không thể cập nhật phiếu khám và đơn thuốc");
            setShowAlert(true);
        } finally {
            setSubmitting(false);
        }
    };

    const getStatusLabel = (status: string) => {
        return ExaminationStatusLabels[status as keyof typeof ExaminationStatusLabels] || status;
    };

    if (!data) return <Typography>Đang tải...</Typography>;

    return (
        <Box p={3}>
            <Typography variant="h4" gutterBottom>
                Cập nhật phiếu khám bệnh
            </Typography>

            <Box display="flex" gap={3} alignItems="flex-start" mt={2}>
                <Box flex={1} display="flex" flexDirection="column" gap={3}>
                    <Box p={2} border="1px solid #ccc" borderRadius={2}>
                        <Typography variant="h6">Thông tin bệnh nhân</Typography>
                        <Box display="grid" gridTemplateColumns="repeat(2, 1fr)" gap={2} mt={1}>
                            <TextField label="Mã BN" value={data.patientCode} InputProps={{ readOnly: true }} />
                            <TextField label="Họ tên" value={data.patientName} InputProps={{ readOnly: true }} />
                            <TextField label="Bác sĩ phụ trách" value={data.doctorName} InputProps={{ readOnly: true }} />
                            <TextField label="Ngày khám" value={new Date(data.examDate).toLocaleDateString("vi-VN")} InputProps={{ readOnly: true }} />
                            <TextField label="Trạng thái" value={getStatusLabel(data.status)} InputProps={{ readOnly: true }} />
                        </Box>
                    </Box>

                    <Box p={2} border="1px solid #ccc" borderRadius={2}>
                        <Typography variant="h6">Thông tin khám bệnh</Typography>
                        <Box display="flex" flexDirection="column" gap={2} mt={1}>
                            <TextField
                                label="Chẩn đoán"
                                required
                                multiline
                                minRows={3}
                                value={diagnosis}
                                onChange={(e) => setDiagnosis(e.target.value)}
                                error={submitAttempted && !diagnosis.trim()}
                                helperText={submitAttempted && !diagnosis.trim() ? "Vui lòng nhập chẩn đoán" : ""}
                            />
                            <TextField
                                label="Ghi chú"
                                multiline
                                minRows={3}
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                            />
                            <TextField
                                label="Số lượng thuốc kê đơn (Số thang thuốc)"
                                type="number"
                                value={prescriptionCount || ""}
                                onChange={(e) => {
                                    const value = e.target.value === "" ? null : +e.target.value;
                                    setPrescriptionCount(value);
                                }}
                                placeholder="Nhập số lượng thuốc"
                            />
                            <TextField
                                label="Ngày hẹn tái khám"
                                type="datetime-local"
                                value={reExamDate ? new Date(reExamDate).toISOString().slice(0, 16) : ""}
                                onChange={(e) => {
                                    const value = e.target.value === "" ? null : new Date(e.target.value).toISOString();
                                    setReExamDate(value);
                                }}
                                InputLabelProps={{ shrink: true }}
                                placeholder="Chọn ngày tái khám"
                            />
                        </Box>
                    </Box>
                </Box>

                <Box flex={1} p={2} border="1px solid #ccc" borderRadius={2}>
                    <Typography variant="h6" gutterBottom>
                        Kê thuốc
                    </Typography>

                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>Tên thuốc</TableCell>
                                <TableCell>Số lượng</TableCell>
                                <TableCell>Thao tác</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {prescriptions.map((item, index) => (
                                <TableRow key={item.localId}>
                                    <TableCell>
                                        <Autocomplete
                                            key={item.localId}
                                            size="small"
                                            options={medicines}
                                            getOptionLabel={(option) => option.name || ''}
                                            isOptionEqualToValue={(option, value) => option.id === value.id}
                                            renderInput={(params) => (
                                                <TextField
                                                    {...params}
                                                    placeholder="Chọn thuốc"
                                                    onChange={(e) => setSearchQuery(e.target.value)}
                                                />
                                            )}
                                            value={medicines.find(med => med.name === item.name) || null}
                                            onChange={(_, newValue) => {
                                                if (newValue) {
                                                    // Log medicine details for debugging
                                                    console.log("Selected medicine:", JSON.stringify(newValue));

                                                    // Create a direct update to ensure medicineId is properly saved
                                                    const updatedPrescriptions = [...prescriptions];
                                                    updatedPrescriptions[index] = {
                                                        ...updatedPrescriptions[index],
                                                        medicineId: Number(newValue.id),
                                                        name: newValue.name,
                                                        medicineCode: newValue.code || ""
                                                    };

                                                    // Force log to verify the correct medicineId is being set
                                                    console.log(`Setting medicineId to ${newValue.id} for "${newValue.name}"`);

                                                    // Update state with the modified prescription
                                                    setPrescriptions(updatedPrescriptions);
                                                } else {
                                                    const updatedPrescriptions = [...prescriptions];
                                                    updatedPrescriptions[index] = {
                                                        ...updatedPrescriptions[index],
                                                        medicineId: 0,
                                                        name: "",
                                                        medicineCode: ""
                                                    };
                                                    setPrescriptions(updatedPrescriptions);
                                                }
                                            }}
                                            loading={medicinesLoading}
                                            loadingText="Đang tải danh sách thuốc..."
                                            noOptionsText="Không tìm thấy thuốc phù hợp"
                                            sx={{ width: 400 }}
                                            disablePortal
                                            blurOnSelect
                                            clearOnBlur={false}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <TextField
                                            type="number"
                                            value={item.quantity}
                                            onChange={(e) =>
                                                handlePrescriptionChange(index, "quantity", +e.target.value || 1)
                                            }
                                            inputProps={{ min: 1 }}
                                            size="small"
                                            sx={{ width: 150 }}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Button
                                            size="small"
                                            color="error"
                                            onClick={() => handleRemovePrescription(index)}
                                            disabled={prescriptions.length <= 1}
                                        >
                                            Xóa
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>

                    <Button
                        variant="outlined"
                        onClick={handleAddPrescription}
                        sx={{ mt: 1 }}
                    >
                        Thêm thuốc
                    </Button>
                </Box>
            </Box>

            <Box mt={3}>
                <Button
                    variant="contained"
                    color="primary"
                    onClick={handleSubmit}
                    disabled={submitting || isLoading}
                >
                    {(submitting || isLoading) ? "Đang lưu..." : "Lưu phiếu khám"}
                </Button>
            </Box>

            <Snackbar
                open={showAlert}
                autoHideDuration={6000}
                onClose={() => setShowAlert(false)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert
                    onClose={() => setShowAlert(false)}
                    severity={alertType}
                    variant="filled"
                >
                    {alertMessage}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default ExaminationUpdatePage;
