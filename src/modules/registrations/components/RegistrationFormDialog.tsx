import React, { useState, useEffect } from "react"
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
import { useDebounce } from "use-debounce"
import { usePatientStore } from "../../../stores/patientStore"
import { PatientGender } from "../../../types/patients"
import { toast } from "react-toastify"
import { format } from "date-fns"

import type { Registration } from "../../../types/registrations"
import { useRegistrationStore } from "../../../stores/registrationStore"

interface RegistrationFormDialogProps {
    open: boolean
    onClose: () => void
    registration?: Registration | null
}

interface PatientFormData {
    code: string
    fullName: string
    dob: string
    phoneNumber: string
    address: string
    gender: number
}

const initialFormData: PatientFormData = {
    code: "",
    fullName: "",
    dob: "",
    phoneNumber: "",
    address: "",
    gender: PatientGender.MALE,
}

const genderOptions = [
    { value: PatientGender.MALE, label: "Nam" },
    { value: PatientGender.FEMALE, label: "Nữ" },
    { value: PatientGender.OTHER, label: "Khác" },
]

const RegistrationFormDialog: React.FC<RegistrationFormDialogProps> = ({ open, onClose, registration }) => {
    const [formData, setFormData] = useState<PatientFormData>(initialFormData)
    const [registrationDate, setRegistrationDate] = useState<string>(format(new Date(), "yyyy-MM-dd"))
    const [reason, setReason] = useState<string>("")
    const [priority, setPriority] = useState<number>(0)
    const [errors, setErrors] = useState<Partial<PatientFormData>>({})
    const [serverError, setServerError] = useState<string | null>(null)
    const [foundPatient, setFoundPatient] = useState<boolean>(false)
    const [selectedPatientId, setSelectedPatientId] = useState<number | null>(null)
    const [isNewPatient, setIsNewPatient] = useState<boolean>(true)

    const { patients, setSearchTerm } = usePatientStore()
    const { registerNewPatient, registerExistingPatient } = useRegistrationStore()

    const [debouncedCode] = useDebounce(formData.code, 500)

    // Reset form when open or when editing a different registration
    useEffect(() => {
        if (open) {
            if (registration) {
                // Edit mode - prefill form with existing registration data
                setIsNewPatient(false)
                setSelectedPatientId(registration.patientId)
                setRegistrationDate(format(new Date(registration.registrationDate), "yyyy-MM-dd"))
                setReason(registration.reason || "")
                setPriority(registration.priority)

                // If patient data is available, prefill patient form
                if (registration.patient) {
                    setFormData({
                        code: registration.patient.code || "",
                        fullName: registration.patient.fullName || "",
                        dob: registration.patient.dob ? format(new Date(registration.patient.dob), "yyyy-MM-dd") : "",
                        phoneNumber: registration.patient.phoneNumber || "",
                        address: registration.patient.address || "",
                        gender: registration.patient.gender ?? PatientGender.MALE,
                    })
                    setFoundPatient(true)
                }
            } else {
                // Create mode - reset to defaults
                setFormData(initialFormData)
                setRegistrationDate(format(new Date(), "yyyy-MM-dd"))
                setReason("")
                setPriority(0)
                setIsNewPatient(true)
                setSelectedPatientId(null)
            }
            setErrors({})
            setServerError(null)
        }
    }, [open, registration])

    // Tìm bệnh nhân theo mã đã nhập
    useEffect(() => {
        if (debouncedCode.trim()) {
            setSearchTerm(debouncedCode.trim())
        } else {
            setFoundPatient(false)
            setFormData(initialFormData)
        }
    }, [debouncedCode, setSearchTerm])

    // Tự động điền nếu tìm thấy bệnh nhân có mã trùng
    useEffect(() => {
        const found = patients.find(p => p.code === debouncedCode.trim())
        if (found) {
            setFormData({
                code: found.code,
                fullName: found.fullName || "",
                dob: found.dob ? format(new Date(found.dob), "yyyy-MM-dd") : "",
                phoneNumber: found.phoneNumber || "",
                address: found.address || "",
                gender: found.gender ?? PatientGender.MALE,
            })
            setFoundPatient(true)
            // Set the selected patient ID when a patient is found
            setSelectedPatientId(found.id)
        } else {
            setFoundPatient(false)
            setSelectedPatientId(null)
        }
    }, [patients, debouncedCode])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
        setErrors(prev => ({ ...prev, [name]: undefined }))
    }

    const validateForm = (): boolean => {
        const newErrors: Partial<PatientFormData> = {}
        setServerError(null) // Clear previous server errors

        if (isNewPatient) {
            // Validate new patient form
            if (!formData.fullName.trim()) newErrors.fullName = "Họ tên không được để trống"
            if (!formData.dob) newErrors.dob = "Ngày sinh không được để trống"
            if (!formData.phoneNumber) newErrors.phoneNumber = "Số điện thoại không được để trống"
            else if (!/^\d{10,11}$/.test(formData.phoneNumber)) newErrors.phoneNumber = "Số điện thoại không hợp lệ"
        } else {
            // Validate existing patient form
            if (!debouncedCode.trim()) {
                newErrors.code = "Mã bệnh nhân không được để trống"
            } else if (!foundPatient) {
                newErrors.code = "Không tìm thấy bệnh nhân với mã này"
                setServerError("Không tìm thấy thông tin bệnh nhân. Vui lòng kiểm tra lại mã bệnh nhân")
                return false
            }
        }
        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async () => {
        if (!validateForm()) return

        try {
            if (isNewPatient) {
                // Register new patient
                console.log("Registering new patient:", {
                    fullName: formData.fullName,
                    dob: formData.dob,
                    phoneNumber: formData.phoneNumber,
                    gender: formData.gender,
                    registrationDate,
                    reason,
                    priority
                })

                await registerNewPatient({
                    fullName: formData.fullName,
                    dob: formData.dob,
                    phoneNumber: formData.phoneNumber,
                    address: formData.address,
                    gender: formData.gender,
                })
                toast.success("Đăng ký bệnh nhân mới thành công")
            } else {
                // Register existing patient - Chỉ cần mã bệnh nhân
                if (!foundPatient) {
                    console.error("Patient not found despite foundPatient check:", { code: formData.code, foundPatient })
                    setServerError("Không tìm thấy thông tin bệnh nhân. Vui lòng kiểm tra mã bệnh nhân")
                    return
                }

                try {
                    // Sử dụng mã bệnh nhân từ formData
                    console.log("Registering existing patient:", {
                        patientCode: formData.code
                    })

                    await registerExistingPatient({
                        patientCode: formData.code
                    })
                    toast.success("Đăng ký thành công")
                } catch (error) {
                    console.error("Error registering existing patient:", error)
                    setServerError("Lỗi khi đăng ký bệnh nhân. Vui lòng thử lại")
                    return
                }
            }
            onClose()
        } catch (err: any) {
            console.error("Registration error:", err)
            setServerError(err.message || "Có lỗi xảy ra khi thêm đăng ký")
        }
    }

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>
                {registration ? "Cập nhật đăng ký" : "Thêm đăng ký khám bệnh"}
            </DialogTitle>
            <Box component="form" onSubmit={e => { e.preventDefault(); handleSubmit() }}>
                <DialogContent>
                    {serverError && <Alert severity="error" sx={{ mb: 2 }}>{serverError}</Alert>}

                    {/* Toggle between new and existing patient */}
                    {!registration && (
                        <Box mb={2} display="flex" gap={2}>
                            <Button
                                variant={isNewPatient ? "contained" : "outlined"}
                                color="primary"
                                onClick={() => setIsNewPatient(true)}
                                fullWidth
                            >
                                Bệnh nhân mới
                            </Button>
                            <Button
                                variant={!isNewPatient ? "contained" : "outlined"}
                                color="primary"
                                onClick={() => setIsNewPatient(false)}
                                fullWidth
                            >
                                Bệnh nhân đã có
                            </Button>
                        </Box>
                    )}

                    {/* Patient selection for existing patients */}
                    {!isNewPatient && (
                        <Box mb={2}>
                            <TextField
                                fullWidth
                                label="Mã bệnh nhân"
                                name="code"
                                value={formData.code}
                                onChange={handleChange}
                                error={!!errors.code}
                                helperText={errors.code || "Nhập mã bệnh nhân để tìm kiếm"}
                                margin="normal"
                            />
                            {foundPatient ? (
                                <Alert severity="success" sx={{ mt: 1 }}>
                                    <Box>
                                        <strong>Đã tìm thấy bệnh nhân:</strong>
                                    </Box>
                                    <Box sx={{ mt: 1 }}>
                                        <strong>Họ tên:</strong> {formData.fullName}
                                    </Box>
                                    <Box>
                                        <strong>SĐT:</strong> {formData.phoneNumber}
                                    </Box>
                                    <Box>
                                        <strong>Ngày sinh:</strong> {formData.dob}
                                    </Box>
                                </Alert>
                            ) : (
                                debouncedCode && (
                                    <Alert severity="warning" sx={{ mt: 1 }}>
                                        Không tìm thấy bệnh nhân với mã này. Vui lòng kiểm tra lại.
                                    </Alert>
                                )
                            )}
                        </Box>
                    )}

                    {/* New patient form */}
                    {isNewPatient && (
                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
                            <TextField
                                fullWidth
                                label="Họ tên *"
                                name="fullName"
                                value={formData.fullName}
                                onChange={handleChange}
                                error={!!errors.fullName}
                                helperText={errors.fullName}
                                margin="normal"
                            />
                            <TextField
                                fullWidth
                                type="date"
                                label="Ngày sinh *"
                                name="dob"
                                value={formData.dob}
                                onChange={handleChange}
                                error={!!errors.dob}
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
                                error={!!errors.phoneNumber}
                                helperText={errors.phoneNumber}
                                margin="normal"
                            />
                            <FormControl component="fieldset" margin="normal">
                                <FormHelperText sx={{ mx: 0 }}>Giới tính</FormHelperText>
                                <RadioGroup row name="gender" value={formData.gender} onChange={handleChange}>
                                    {genderOptions.map(opt => (
                                        <FormControlLabel
                                            key={opt.value}
                                            value={opt.value}
                                            control={<Radio />}
                                            label={opt.label}
                                        />
                                    ))}
                                </RadioGroup>
                            </FormControl>
                            <Box sx={{ gridColumn: { xs: '1', md: '1 / span 2' } }}>
                                <TextField
                                    fullWidth
                                    multiline
                                    rows={2}
                                    label="Địa chỉ"
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    margin="normal"
                                />
                            </Box>
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose}>Hủy</Button>
                    <Button type="submit" variant="contained" color="primary">
                        {registration ? "Cập nhật" : "Đăng ký"}
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    )
}

export default RegistrationFormDialog
