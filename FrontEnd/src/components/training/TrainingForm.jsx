import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { employeesAPI } from '../../api/employees';
import { trainingAPI } from '../../api/training';
import useForm from '../../hooks/useForm';
import LoadingSpinner from '../common/LoadingSpinner';

const TrainingForm = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditMode = !!id;

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        trainingType: 'TECHNICAL',
        provider: '',
        cost: '',
        location: '',
        startDate: '',
        endDate: '',
        durationHours: '',
        maxParticipants: '',
        prerequisites: '',
        objectives: '',
        materials: '',
        status: 'UPCOMING',
        trainerName: '',
        trainerEmail: '',
        feedbackRating: '',
        feedbackComments: ''
    });

    const [participants, setParticipants] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [selectedParticipants, setSelectedParticipants] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [materialFiles, setMaterialFiles] = useState([]);

    const { handleChange: handleFormChange, validateForm } = useForm();

    useEffect(() => {
        fetchEmployees();
        if (isEditMode) {
            fetchTraining();
        }
    }, [id]);

    const fetchEmployees = async () => {
        try {
            const data = await employeesAPI.getAll();
            setEmployees(data.filter(emp => emp.status === 'ACTIVE'));
        } catch (error) {
            console.error('Error fetching employees:', error);
        }
    };

    const fetchTraining = async () => {
        try {
            setLoading(true);
            const training = await trainingAPI.getById(id);
            setFormData(training);
            setParticipants(training.participants || []);
            setSelectedParticipants(training.participants?.map(p => p.employeeId) || []);
        } catch (error) {
            console.error('Error fetching training:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleParticipantToggle = (employeeId) => {
        setSelectedParticipants(prev => {
            if (prev.includes(employeeId)) {
                return prev.filter(id => id !== employeeId);
            } else {
                if (prev.length >= parseInt(formData.maxParticipants || 0)) {
                    alert(`Maximum participants reached (${formData.maxParticipants})`);
                    return prev;
                }
                return [...prev, employeeId];
            }
        });
    };

    const handleFileUpload = (e) => {
        const files = Array.from(e.target.files);
        setMaterialFiles(prev => [...prev, ...files]);

        const fileNames = files.map(f => f.name).join(', ');
        setFormData(prev => ({
            ...prev,
            materials: prev.materials ? `${prev.materials}, ${fileNames}` : fileNames
        }));
    };

    const removeFile = (index) => {
        const newFiles = [...materialFiles];
        const removedFile = newFiles.splice(index, 1)[0];
        setMaterialFiles(newFiles);

        const fileNames = newFiles.map(f => f.name).join(', ');
        setFormData(prev => ({
            ...prev,
            materials: fileNames
        }));
    };

    const validateTrainingForm = () => {
        const newErrors = {};

        if (!formData.title.trim()) newErrors.title = 'Title is required';
        if (!formData.trainingType) newErrors.trainingType = 'Training type is required';
        if (!formData.startDate) newErrors.startDate = 'Start date is required';
        if (!formData.endDate) newErrors.endDate = 'End date is required';
        if (!formData.durationHours) newErrors.durationHours = 'Duration is required';
        if (!formData.maxParticipants) newErrors.maxParticipants = 'Maximum participants is required';

        if (formData.startDate && formData.endDate) {
            const start = new Date(formData.startDate);
            const end = new Date(formData.endDate);
            if (end < start) {
                newErrors.endDate = 'End date must be after start date';
            }
        }

        return newErrors;
    };

    const calculateDuration = () => {
        if (formData.startDate && formData.endDate) {
            const start = new Date(formData.startDate);
            const end = new Date(formData.endDate);
            const diffTime = Math.abs(end - start);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return diffDays + 1;
        }
        return 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const validationErrors = validateTrainingForm();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        try {
            setLoading(true);

            const selectedEmployeeDetails = employees.filter(emp =>
                selectedParticipants.includes(emp.employeeId)
            ).map(emp => ({
                employeeId: emp.employeeId,
                name: `${emp.firstName} ${emp.lastName}`,
                department: emp.department,
                status: 'REGISTERED'
            }));

            const submissionData = {
                ...formData,
                cost: parseFloat(formData.cost) || 0,
                durationHours: parseInt(formData.durationHours),
                maxParticipants: parseInt(formData.maxParticipants),
                selectedParticipantIds: selectedParticipants, // Add this for backend sync
                durationDays: calculateDuration()
            };

            if (isEditMode) {
                await trainingAPI.update(id, submissionData);
            } else {
                await trainingAPI.create(submissionData);
            }

            navigate('/training');
        } catch (error) {
            console.error('Error saving training:', error);
            alert('Error saving training. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (loading && isEditMode) {
        return <LoadingSpinner />;
    }

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                        {isEditMode ? 'Edit Training Program' : 'Create New Training'}
                    </h1>
                    <p className="mt-2 text-sm text-gray-500 font-medium uppercase tracking-wider">
                        Training Management System
                    </p>
                </div>
                <button
                    onClick={() => navigate('/training')}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-2xl shadow-sm text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
                >
                    Cancel
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Primary Information */}
                    <div className="lg:col-span-2 space-y-8">
                        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 p-8 border border-slate-100 ring-1 ring-slate-900/5">
                            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                                <span className="w-1.5 h-6 bg-blue-600 rounded-full mr-3"></span>
                                Primary Details
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Training Title</label>
                                    <input
                                        type="text"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleChange}
                                        className={`w-full px-4 py-3 rounded-2xl border ${errors.title ? 'border-red-500 ring-2 ring-red-100' : 'border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'} transition-all duration-200`}
                                        placeholder="Enter program name"
                                    />
                                    {errors.title && <p className="mt-1 text-xs font-semibold text-red-500 uppercase tracking-tighter">{errors.title}</p>}
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        rows="4"
                                        className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200"
                                        placeholder="Detailed description of the training program"
                                    ></textarea>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Training Type</label>
                                    <select
                                        name="trainingType"
                                        value={formData.trainingType}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200"
                                    >
                                        <option value="TECHNICAL">Technical</option>
                                        <option value="SOFT_SKILLS">Soft Skills</option>
                                        <option value="LEADERSHIP">Leadership</option>
                                        <option value="COMPLIANCE">Compliance</option>
                                        <option value="ONBOARDING">Onboarding</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Provider</label>
                                    <input
                                        type="text"
                                        name="provider"
                                        value={formData.provider}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200"
                                        placeholder="Internal / External Vendor"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Cost ($)</label>
                                    <input
                                        type="number"
                                        name="cost"
                                        value={formData.cost}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200"
                                        placeholder="0.00"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Location</label>
                                    <input
                                        type="text"
                                        name="location"
                                        value={formData.location}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200"
                                        placeholder="Room Name / Online"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Schedule & Capacity */}
                        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 p-8 border border-slate-100 ring-1 ring-slate-900/5">
                            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                                <span className="w-1.5 h-6 bg-green-600 rounded-full mr-3"></span>
                                Schedule & Capacity
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Start Date</label>
                                    <input
                                        type="date"
                                        name="startDate"
                                        value={formData.startDate}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">End Date</label>
                                    <input
                                        type="date"
                                        name="endDate"
                                        value={formData.endDate}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Duration (Hours)</label>
                                    <input
                                        type="number"
                                        name="durationHours"
                                        value={formData.durationHours}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Max Participants</label>
                                    <input
                                        type="number"
                                        name="maxParticipants"
                                        value={formData.maxParticipants}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Details */}
                        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 p-8 border border-slate-100 ring-1 ring-slate-900/5">
                            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                                <span className="w-1.5 h-6 bg-purple-600 rounded-full mr-3"></span>
                                Program Details
                            </h2>
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Objectives</label>
                                    <textarea
                                        name="objectives"
                                        value={formData.objectives}
                                        onChange={handleChange}
                                        rows="3"
                                        className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200"
                                        placeholder="What will participants learn?"
                                    ></textarea>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Prerequisites</label>
                                    <textarea
                                        name="prerequisites"
                                        value={formData.prerequisites}
                                        onChange={handleChange}
                                        rows="2"
                                        className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200"
                                        placeholder="Required knowledge or experience"
                                    ></textarea>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar: Instructor & Participants */}
                    <div className="space-y-8">
                        {/* Instructor Info */}
                        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 p-8 border border-slate-100 ring-1 ring-slate-900/5">
                            <h2 className="text-xl font-bold text-gray-900 mb-6">Instructor</h2>
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Name</label>
                                    <input
                                        type="text"
                                        name="trainerName"
                                        value={formData.trainerName}
                                        onChange={handleChange}
                                        placeholder="Full Name"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-bold"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-extrabold text-gray-400 uppercase tracking-widest mb-2">
                                        Email / Contact
                                    </label>
                                    <input
                                        type="text"
                                        name="trainerEmail"
                                        value={formData.trainerEmail}
                                        onChange={handleChange}
                                        placeholder="email@provider.com"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-bold"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Participant Selection */}
                        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 p-8 border border-slate-100 ring-1 ring-slate-900/5">
                            <h2 className="text-xl font-bold text-gray-900 mb-6 flex justify-between items-center">
                                Participants
                                <span className="text-sm font-semibold px-3 py-1 bg-blue-50 text-blue-700 rounded-full">
                                    {selectedParticipants.length} / {formData.maxParticipants || 0}
                                </span>
                            </h2>
                            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 styled-scrollbar">
                                {employees.map((emp) => (
                                    <label
                                        key={emp.employeeId}
                                        className={`flex items-center p-3 rounded-2xl border cursor-pointer transition-all duration-200 ${selectedParticipants.includes(emp.employeeId)
                                            ? 'border-blue-500 bg-blue-50/50 ring-1 ring-blue-500'
                                            : 'border-gray-100 hover:border-blue-300 hover:bg-slate-50'
                                            }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selectedParticipants.includes(emp.employeeId)}
                                            onChange={() => handleParticipantToggle(emp.employeeId)}
                                            className="h-5 w-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                                        />
                                        <div className="ml-3">
                                            <p className="text-sm font-bold text-gray-900">{emp.firstName} {emp.lastName}</p>
                                            <p className="text-xs font-medium text-gray-500">{emp.department}</p>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Sticky Action Button */}
                        <div className="sticky bottom-6">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 text-white font-bold rounded-2xl shadow-lg shadow-blue-200 hover:shadow-blue-300 transform active:scale-[0.98] transition-all bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50"
                            >
                                {loading ? (
                                    <div className="flex items-center justify-center">
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white animate-spin rounded-full mr-3"></div>
                                        Saving...
                                    </div>
                                ) : (
                                    isEditMode ? 'Update Program' : 'Publish Program'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default TrainingForm;