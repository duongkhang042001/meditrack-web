import type React from "react"
import { useState, useEffect } from "react"
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Box,
    Alert
} from "@mui/material"
import { useMedicineStore } from "../../../stores/medicineStore"
import type { Medicine } from "../../../types/medicines"
import { MedicineCategory, MedicineCategoryLabels, Location, LocationLabels } from "../../../types/medicines"
import { toast } from "react-toastify"

interface MedicineFormDialogProps {
    open: boolean
    onClose: () => void
    medicine: Medicine | null
}

interface MedicineFormData {
    code: string
    name: string
    category: string
    location: string
    description?: string
    imageUrl?: string
}

const initialFormData: MedicineFormData = {
    code: "",
    name: "",
    category: MedicineCategory.THUOC_NAM,
    location: Location.CABINET_A,
    description: "",
    imageUrl: "",
}

const MedicineFormDialog: React.FC<MedicineFormDialogProps> = ({ open, onClose, medicine }) => {
    const [formData, setFormData] = useState<MedicineFormData>(initialFormData)
    const [errors, setErrors] = useState<Partial<MedicineFormData>>({})
    const [serverError, setServerError] = useState<string | null>(null)

    const { addMedicine, updateMedicine } = useMedicineStore()

    // Reset form when dialog opens/closes or medicine changes
    useEffect(() => {
        if (open) {
            if (medicine) {
                setFormData({
                    code: medicine.code || "",
                    name: medicine.name || "",
                    category: medicine.category || MedicineCategory.THUOC_NAM,
                    location: medicine.location || Location.CABINET_A,
                    description: medicine.description || "",
                    imageUrl: medicine.imageUrl || "",
                })
            } else {
                setFormData(initialFormData)
            }
            setErrors({})
            setServerError(null)
        }
    }, [open, medicine])

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLTextAreaElement> | { target: { name?: string; value: unknown } }
    ) => {
        const { name, value } = e.target as { name?: string; value: unknown }
        if (!name) return

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }))

        // Clear error when field is edited
        if (errors[name as keyof MedicineFormData]) {
            setErrors((prev) => ({
                ...prev,
                [name]: undefined,
            }))
        }
    }

    const validateForm = (): boolean => {
        const newErrors: Partial<MedicineFormData> = {}

        if (!formData.code.trim()) {
            newErrors.code = "Mã thuốc không được để trống"
        }

        if (!formData.name.trim()) {
            newErrors.name = "Tên thuốc không được để trống"
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async () => {
        if (!validateForm()) return

        try {
            if (medicine) {
                // Update existing medicine
                await updateMedicine(medicine.id, formData)
                toast.success("Cập nhật thuốc thành công")
            } else {
                // Create new medicine
                await addMedicine(formData)
                toast.success("Thêm thuốc thành công")
            }
            onClose()
        } catch (error: any) {
            setServerError(error.message || "Có lỗi xảy ra khi lưu thông tin thuốc")
        }
    }

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>{medicine ? "Cập nhật thông tin thuốc" : "Thêm thuốc mới"}</DialogTitle>
            <Box component="form" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
                <DialogContent>
                    {serverError && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {serverError}
                        </Alert>
                    )}

                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
                        <TextField
                            fullWidth
                            label="Mã thuốc *"
                            name="code"
                            value={formData.code}
                            onChange={handleChange}
                            error={Boolean(errors.code)}
                            helperText={errors.code}
                            margin="normal"
                            disabled={!!medicine} // Chỉ cho phép sửa mã khi thêm mới
                        />

                        <TextField
                            fullWidth
                            label="Tên thuốc *"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            error={Boolean(errors.name)}
                            helperText={errors.name}
                            margin="normal"
                        />

                        <FormControl fullWidth margin="normal">
                            <InputLabel id="category-label">Loại thuốc</InputLabel>
                            <Select
                                labelId="category-label"
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                label="Loại thuốc"
                            >
                                {Object.entries(MedicineCategoryLabels).map(([value, label]) => (
                                    <MenuItem key={value} value={value}>
                                        {label}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl fullWidth margin="normal">
                            <InputLabel id="location-label">Vị trí</InputLabel>
                            <Select
                                labelId="location-label"
                                name="location"
                                value={formData.location}
                                onChange={handleChange}
                                label="Vị trí"
                            >
                                {Object.entries(LocationLabels).map(([value, label]) => (
                                    <MenuItem key={value} value={value}>
                                        {label}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <Box sx={{ gridColumn: { xs: '1', md: '1 / span 2' } }}>
                            <TextField
                                fullWidth
                                label="Mô tả"
                                name="description"
                                multiline
                                rows={3}
                                value={formData.description}
                                onChange={handleChange}
                                margin="normal"
                            />
                        </Box>

                        <Box sx={{ gridColumn: { xs: '1', md: '1 / span 2' } }}>
                            <TextField
                                fullWidth
                                label="URL hình ảnh"
                                name="imageUrl"
                                value={formData.imageUrl}
                                onChange={handleChange}
                                placeholder="https://example.com/image.jpg"
                                margin="normal"
                                helperText="Nhập URL hình ảnh thuốc (không bắt buộc)"
                            />
                        </Box>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose}>Hủy</Button>
                    <Button type="submit" variant="contained">
                        {medicine ? "Cập nhật" : "Thêm mới"}
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    )
}

export default MedicineFormDialog
