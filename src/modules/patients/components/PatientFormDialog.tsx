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
    Box,
    FormControlLabel,
    RadioGroup,
    Radio,
    Alert,
    FormHelperText
} from "@mui/material"
import { usePatientStore } from "../../../stores/patientStore"
import type { Patient } from "../../../types/patients"
import { PatientGender } from "../../../types/patients"
import { format } from "date-fns"
import { toast } from "react-toastify"

interface PatientFormDialogProps {
    open: boolean
    onClose: () => void
    patient: Patient | null
}

interface PatientFormData {
    code: string
    fullName: string
    dob: string
    phoneNumber: string
    address: string
    gender: number
}

const genderOptions = [
    { value: PatientGender.MALE, label: "Nam" },
    { value: PatientGender.FEMALE, label: "Nữ" },
    { value: PatientGender.OTHER, label: "Khác" },
]

const initialFormData: PatientFormData = {
    code: "",
    fullName: "",
    dob: "",
    phoneNumber: "",
    address: "",
    gender: PatientGender.MALE,
}

const PatientFormDialog: React.FC<PatientFormDialogProps> = ({ open, onClose, patient }) => {
    const [formData, setFormData] = useState<PatientFormData>(initialFormData)
    const [errors, setErrors] = useState<Partial<PatientFormData>>({})
    const [serverError, setServerError] = useState<string | null>(null)

    const { addPatient, updatePatient } = usePatientStore()

    // Reset form when dialog opens/closes or patient changes
    useEffect(() => {
        if (open) {
            if (patient) {
                setFormData({
                    code: patient.code || "",
                    fullName: patient.fullName || "",
                    dob: patient.dob ? formatDateForInput(patient.dob) : "",
                    phoneNumber: patient.phoneNumber || "",
                    address: patient.address || "",
                    gender: patient.gender !== null && patient.gender !== undefined ? patient.gender : PatientGender.MALE,
                })
            } else {
                setFormData(initialFormData)
            }
            setErrors({})
            setServerError(null)
        }
    }, [open, patient])

    const formatDateForInput = (dateString: string): string => {
        try {
            const date = new Date(dateString)
            return format(date, "yyyy-MM-dd")
        } catch (error) {
            return ""
        }
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | { name?: string; value: unknown }>) => {
        const { name, value } = e.target
        if (!name) return

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }))

        // Clear error when field is edited
        if (errors[name as keyof PatientFormData]) {
            setErrors((prev) => ({
                ...prev,
                [name]: undefined,
            }))
        }
    }

    const validateForm = (): boolean => {
        const newErrors: Partial<PatientFormData> = {}

        if (!formData.code.trim()) {
            newErrors.code = "Mã bệnh nhân không được để trống"
        }

        if (!formData.fullName.trim()) {
            newErrors.fullName = "Họ tên không được để trống"
        }

        if (!formData.dob) {
            newErrors.dob = "Ngày sinh không được để trống"
        }

        if (!formData.phoneNumber) {
            newErrors.phoneNumber = "Số điện thoại không được để trống"
        } else if (!/^\d{10,11}$/.test(formData.phoneNumber)) {
            newErrors.phoneNumber = "Số điện thoại không hợp lệ"
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async () => {
        if (!validateForm()) return

        try {
            if (patient) {
                await updatePatient(patient.id, formData)
                toast.success("Cập nhật bệnh nhân thành công")
            } else {
                await addPatient(formData)
                toast.success("Thêm bệnh nhân thành công")
            }
            onClose()
        } catch (error: any) {
            setServerError(error.message || "Có lỗi xảy ra khi lưu thông tin bệnh nhân")
        }
    }

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>{patient ? "Cập nhật thông tin bệnh nhân" : "Thêm bệnh nhân mới"}</DialogTitle>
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
                            label="Mã bệnh nhân *"
                            name="code"
                            value={formData.code}
                            onChange={handleChange}
                            error={Boolean(errors.code)}
                            helperText={errors.code}
                            margin="normal"
                        />

                        <TextField
                            fullWidth
                            label="Họ tên *"
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleChange}
                            error={Boolean(errors.fullName)}
                            helperText={errors.fullName}
                            margin="normal"
                        />

                        <TextField
                            fullWidth
                            label="Ngày sinh *"
                            name="dob"
                            type="date"
                            value={formData.dob}
                            onChange={handleChange}
                            error={Boolean(errors.dob)}
                            helperText={errors.dob}
                            InputLabelProps={{ shrink: true }}
                            margin="normal"
                        />

                        <TextField
                            fullWidth
                            label="Số điện thoại *"
                            name="phoneNumber"
                            value={formData.phoneNumber}
                            onChange={handleChange}
                            error={Boolean(errors.phoneNumber)}
                            helperText={errors.phoneNumber}
                            margin="normal"
                        />

                        <FormControl component="fieldset" margin="normal">
                            <FormHelperText sx={{ mx: 0 }}>Giới tính</FormHelperText>
                            <RadioGroup
                                row
                                name="gender"
                                value={formData.gender}
                                onChange={handleChange}
                            >
                                {genderOptions.map((option) => (
                                    <FormControlLabel
                                        key={option.value}
                                        value={option.value}
                                        control={<Radio />}
                                        label={option.label}
                                    />
                                ))}
                            </RadioGroup>
                        </FormControl>

                        <Box sx={{ gridColumn: { xs: '1', md: '1 / span 2' } }}>
                            <TextField
                                fullWidth
                                label="Địa chỉ"
                                name="address"
                                multiline
                                rows={2}
                                value={formData.address}
                                onChange={handleChange}
                                margin="normal"
                            />
                        </Box>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose}>Hủy</Button>
                    <Button type="submit" variant="contained">
                        {patient ? "Cập nhật" : "Thêm mới"}
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    )
}

export default PatientFormDialog
