import React, { useState } from 'react';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Select from 'react-select';
import { invokeEdgeFunctionFormData } from '@/lib/api';
import TurnstileWidget, { isTurnstileConfigured, isTurnstileRequired } from '@/components/common/TurnstileWidget';

const REQUIRED_ERROR = 'This field is required';

const subjectOptions = [
    { value: 'Math', label: 'Mathematics' },
    { value: 'Science', label: 'Science' },
    { value: 'English', label: 'English' },
    { value: 'History', label: 'History' },
];

const fluencyOptions = [
    { value: 'Fluent', label: 'Fluent' },
    { value: 'Good', label: 'Good' },
    { value: 'Average', label: 'Average' },
    { value: 'Poor', label: 'Poor' },
];

const itSkillsOptions = [
    { value: 'Excellent', label: 'Excellent' },
    { value: 'Good', label: 'Good' },
    { value: 'Average', label: 'Average' },
    { value: 'Poor', label: 'Poor' },
];

const daysOptions = [
    { value: 'Monday', label: 'Monday' },
    { value: 'Tuesday', label: 'Tuesday' },
    { value: 'Wednesday', label: 'Wednesday' },
    { value: 'Thursday', label: 'Thursday' },
    { value: 'Friday', label: 'Friday' },
    { value: 'Saturday', label: 'Saturday' },
    { value: 'Sunday', label: 'Sunday' },
];

const gradeOptions = Array.from({ length: 13 }, (_, i) => ({
    value: `Year ${i + 1}`,
    label: `Year ${i + 1}`,
}));

const formSchema = z.object({
    fullName: z.string().min(1, REQUIRED_ERROR),
    email: z.string().email('Invalid email address'),
    phone: z.string().min(5, 'Invalid phone number'),
    dob: z.string().min(1, REQUIRED_ERROR),
    experienceYears: z.string().min(1, REQUIRED_ERROR),
    qualifications: z.string().min(1, REQUIRED_ERROR),
    subjects: z.array(z.string()).min(1, 'Select at least one subject'),
    englishFluency: z.string().min(1, REQUIRED_ERROR),
    itSkills: z.string().min(1, REQUIRED_ERROR),
    hasLaptop: z.boolean().refine(val => val === true, { message: 'Required' }),
    hasMicrophone: z.boolean().refine(val => val === true, { message: 'Required' }),
    hasWritingPad: z.boolean(),
    hasStableInternet: z.boolean().refine(val => val === true, { message: 'Required' }),
    curriculum: z.string().min(1, REQUIRED_ERROR),
    grades: z.array(z.string()).min(1, 'Select at least one grade'),
    preferredTime: z.string().min(1, REQUIRED_ERROR),
    preferredDays: z.array(z.string()).min(1, 'Select at least one day'),
    employmentType: z.enum(['Part-Time', 'Full-Time'], { message: REQUIRED_ERROR }),
    commitmentHours: z.string().optional(),
    availableForInterview: z.boolean().refine(val => val === true, { message: 'Required' }),
    cameraConsent: z.boolean().refine(val => val === true, { message: 'Required' }),
    sixMonthCommitment: z.boolean().refine(val => val === true, { message: 'Required' }),
    resumeFile: z.any().superRefine((files, ctx) => {
        const file = files?.[0] as File | undefined;
        if (!file) {
            ctx.addIssue({ code: 'custom', message: 'Resume is required.' });
            return;
        }
        const extension = file.name.split('.').pop()?.toLowerCase();
        if (!['pdf', 'doc', 'docx'].includes(extension || '')) ctx.addIssue({ code: 'custom', message: 'Upload a PDF, DOC, or DOCX file.' });
        if (file.size > 5 * 1024 * 1024) ctx.addIssue({ code: 'custom', message: 'Resume must be 5MB or smaller.' });
    }),
}).refine(data => {
    if (data.employmentType === 'Part-Time' || data.employmentType === 'Full-Time') {
        return !!data.commitmentHours;
    }
    return true;
}, {
    message: "Commitment hours are required based on employment type",
    path: ["commitmentHours"],
});

type FormValues = z.infer<typeof formSchema>;

export const CareerForm = () => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [turnstileToken, setTurnstileToken] = useState('');
    const [turnstileResetKey, setTurnstileResetKey] = useState(0);
    const [publicCode, setPublicCode] = useState('');

    const {
        register,
        handleSubmit,
        control,
        setValue,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            hasLaptop: false,
            hasMicrophone: false,
            hasWritingPad: false,
            hasStableInternet: false,
            availableForInterview: false,
            cameraConsent: false,
            sixMonthCommitment: false,
            subjects: [],
            grades: [],
            preferredDays: []
        }
    });

    const employmentType = useWatch({ control, name: 'employmentType' });

    // Reset commitment hours when employment type changes
    React.useEffect(() => {
        setValue('commitmentHours', undefined);
    }, [employmentType, setValue]);

    const onSubmit = async (data: FormValues) => {
        setIsSubmitting(true);
        setSubmitError(null);
        setSubmitSuccess(false);

        try {
            const fileList = data.resumeFile as FileList;
            const payload = {
                fullName: data.fullName,
                email: data.email,
                phone: data.phone,
                dob: data.dob,
                experienceYears: data.experienceYears,
                qualifications: data.qualifications,
                subjects: data.subjects,
                englishFluency: data.englishFluency,
                itSkills: data.itSkills,
                hasLaptop: data.hasLaptop,
                hasMicrophone: data.hasMicrophone,
                hasWritingPad: data.hasWritingPad,
                hasStableInternet: data.hasStableInternet,
                curriculum: data.curriculum,
                grades: data.grades,
                preferredTime: data.preferredTime,
                preferredDays: data.preferredDays,
                employmentType: data.employmentType,
                commitmentHours: data.commitmentHours ? parseInt(data.commitmentHours) : null,
                availableForInterview: data.availableForInterview,
                cameraConsent: data.cameraConsent,
                sixMonthCommitment: data.sixMonthCommitment,
            };
            const formData = new FormData();
            formData.append('payload', JSON.stringify(payload));
            formData.append('resume', fileList[0]);
            formData.append('turnstileToken', turnstileToken);
            const result = await invokeEdgeFunctionFormData<{ publicCode: string }>('career-intake', formData);
            setPublicCode(result.publicCode);
            setSubmitSuccess(true);
        } catch (err: unknown) {
            console.error('Error submitting form:', err);
            setSubmitError(err instanceof Error ? err.message : 'An error occurred while submitting your application.');
            setTurnstileResetKey((value) => value + 1);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (submitSuccess) {
        return (
            <div className="bg-green-50 border border-green-200 text-green-800 rounded-lg p-8 text-center max-w-2xl mx-auto shadow-sm my-12">
                <svg className="w-16 h-16 text-green-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-2xl font-bold mb-2">Application Submitted!</h3>
                <p className="text-lg">Thank you for applying to Studytomy. We will review your application and get back to you soon.</p>
                {publicCode && <p className="mt-3 font-semibold">Application reference: {publicCode}</p>}
            </div>
        );
    }

    const inputClass = "mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-white border py-2 px-3 text-sm";
    const labelClass = "block text-sm font-medium text-gray-700";
    const errorClass = "mt-1 text-sm text-red-600";
    const checkboxClass = "h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500";

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 max-w-3xl mx-auto bg-white p-8 rounded-xl shadow-md my-8">

            {submitError && (
                <div className="bg-red-50 border border-red-200 text-red-800 rounded-md p-4 mb-6">
                    <p className="font-medium">Submission Error</p>
                    <p className="text-sm">{submitError}</p>
                </div>
            )}

            {/* 1. Personal Information */}
            <div className="space-y-6">
                <h3 className="text-xl font-semibold border-b pb-2 text-gray-800">1. Personal Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className={labelClass}>Full Name *</label>
                        <input type="text" {...register('fullName')} className={inputClass} placeholder="John Doe" />
                        {errors.fullName && <p className={errorClass}>{errors.fullName.message}</p>}
                    </div>
                    <div>
                        <label className={labelClass}>Email Address *</label>
                        <input type="email" {...register('email')} className={inputClass} placeholder="john@example.com" />
                        {errors.email && <p className={errorClass}>{errors.email.message}</p>}
                    </div>
                    <div>
                        <label className={labelClass}>Phone Number *</label>
                        <input type="tel" {...register('phone')} className={inputClass} placeholder="+1 234 567 8900" />
                        {errors.phone && <p className={errorClass}>{errors.phone.message}</p>}
                    </div>
                    <div>
                        <label className={labelClass}>Date of Birth *</label>
                        <input type="date" {...register('dob')} className={inputClass} />
                        {errors.dob && <p className={errorClass}>{errors.dob.message}</p>}
                    </div>
                </div>
            </div>

            {/* 2. Professional Information */}
            <div className="space-y-6">
                <h3 className="text-xl font-semibold border-b pb-2 text-gray-800">2. Professional Information</h3>

                <div>
                    <label className={labelClass}>Years of Experience *</label>
                    <select {...register('experienceYears')} className={inputClass}>
                        <option value="">Select experience</option>
                        <option value="0-1">0-1 Years</option>
                        <option value="1-3">1-3 Years</option>
                        <option value="3-5">3-5 Years</option>
                        <option value="5+">5+ Years</option>
                    </select>
                    {errors.experienceYears && <p className={errorClass}>{errors.experienceYears.message}</p>}
                </div>

                <div>
                    <label className={labelClass}>Qualifications *</label>
                    <textarea {...register('qualifications')} rows={3} className={inputClass} placeholder="Degrees, Certifications, etc." />
                    {errors.qualifications && <p className={errorClass}>{errors.qualifications.message}</p>}
                </div>

                <div>
                    <label className={labelClass}>Resume/CV *</label>
                    <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        {...register('resumeFile')}
                        className={inputClass}
                    />
                    <p className="text-xs text-gray-500 mt-1">Accepted formats: PDF, DOC, DOCX. Max size 5MB.</p>
                    {errors.resumeFile && <p className={errorClass}>{errors.resumeFile.message as string}</p>}
                </div>

                <div>
                    <label className={labelClass}>Subjects You Can Teach *</label>
                    <Controller
                        name="subjects"
                        control={control}
                        render={({ field }) => (
                            <Select
                                {...field}
                                isMulti
                                options={subjectOptions}
                                className="mt-1"
                                onChange={(val) => field.onChange(val.map(v => v.value))}
                                value={subjectOptions.filter(c => field.value?.includes(c.value))}
                            />
                        )}
                    />
                    {errors.subjects && <p className={errorClass}>{errors.subjects.message}</p>}
                </div>

                <div>
                    <label className={labelClass}>Grades You Can Teach *</label>
                    <Controller
                        name="grades"
                        control={control}
                        render={({ field }) => (
                            <Select
                                {...field}
                                isMulti
                                options={gradeOptions}
                                className="mt-1"
                                onChange={(val) => field.onChange(val.map(v => v.value))}
                                value={gradeOptions.filter(c => field.value?.includes(c.value))}
                            />
                        )}
                    />
                    {errors.grades && <p className={errorClass}>{errors.grades.message}</p>}
                </div>

                <div>
                    <label className={labelClass}>Curriculum Familarity *</label>
                    <select {...register('curriculum')} className={inputClass}>
                        <option value="">Select Curriculum</option>
                        <option value="US">US Curriculum</option>
                        <option value="UK">UK Curriculum (IGCSE/A-Levels)</option>
                        <option value="IB">IB</option>
                        <option value="Multiple">Multiple</option>
                        <option value="Other">Other</option>
                    </select>
                    {errors.curriculum && <p className={errorClass}>{errors.curriculum.message}</p>}
                </div>
            </div>

            {/* 3. Skills */}
            <div className="space-y-6">
                <h3 className="text-xl font-semibold border-b pb-2 text-gray-800">3. Skills</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className={labelClass}>Fluency in English *</label>
                        <Controller
                            name="englishFluency"
                            control={control}
                            render={({ field }) => (
                                <Select
                                    {...field}
                                    options={fluencyOptions}
                                    className="mt-1"
                                    onChange={(val) => field.onChange(val?.value)}
                                    value={fluencyOptions.find(c => c.value === field.value)}
                                />
                            )}
                        />
                        {errors.englishFluency && <p className={errorClass}>{errors.englishFluency.message}</p>}
                    </div>

                    <div>
                        <label className={labelClass}>IT Skills *</label>
                        <Controller
                            name="itSkills"
                            control={control}
                            render={({ field }) => (
                                <Select
                                    {...field}
                                    options={itSkillsOptions}
                                    className="mt-1"
                                    onChange={(val) => field.onChange(val?.value)}
                                    value={itSkillsOptions.find(c => c.value === field.value)}
                                />
                            )}
                        />
                        {errors.itSkills && <p className={errorClass}>{errors.itSkills.message}</p>}
                    </div>
                </div>
            </div>

            {/* 4. Equipment */}
            <div className="space-y-4">
                <h3 className="text-xl font-semibold border-b pb-2 text-gray-800">4. Equipment</h3>
                <p className="text-sm text-gray-500 mb-2">Check all that apply. Note: Most are required for online tutoring.</p>

                <div className="space-y-2">
                    <label className="flex items-center space-x-3">
                        <input type="checkbox" {...register('hasLaptop')} className={checkboxClass} />
                        <span className="text-sm text-gray-700">I have a Laptop/Desktop *</span>
                    </label>
                    {errors.hasLaptop && <p className={errorClass}>{errors.hasLaptop.message}</p>}

                    <label className="flex items-center space-x-3">
                        <input type="checkbox" {...register('hasMicrophone')} className={checkboxClass} />
                        <span className="text-sm text-gray-700">I have a functioning Microphone/Headset *</span>
                    </label>
                    {errors.hasMicrophone && <p className={errorClass}>{errors.hasMicrophone.message}</p>}

                    <label className="flex items-center space-x-3">
                        <input type="checkbox" {...register('hasWritingPad')} className={checkboxClass} />
                        <span className="text-sm text-gray-700">I have a Digital Writing Pad (Optional but recommended)</span>
                    </label>

                    <label className="flex items-center space-x-3">
                        <input type="checkbox" {...register('hasStableInternet')} className={checkboxClass} />
                        <span className="text-sm text-gray-700">I have a stable Internet Connection *</span>
                    </label>
                    {errors.hasStableInternet && <p className={errorClass}>{errors.hasStableInternet.message}</p>}
                </div>
            </div>

            {/* 5. Teaching Preferences & Commitment */}
            <div className="space-y-6">
                <h3 className="text-xl font-semibold border-b pb-2 text-gray-800">5. Teaching Preferences</h3>

                <div>
                    <label className={labelClass}>Preferred Time to Teach *</label>
                    <select {...register('preferredTime')} className={inputClass}>
                        <option value="">Select availability</option>
                        <option value="Morning">Morning</option>
                        <option value="Afternoon">Afternoon</option>
                        <option value="Evening">Evening</option>
                        <option value="Flexible">Flexible</option>
                    </select>
                    {errors.preferredTime && <p className={errorClass}>{errors.preferredTime.message}</p>}
                </div>

                <div>
                    <label className={labelClass}>Preferred Days to Teach *</label>
                    <Controller
                        name="preferredDays"
                        control={control}
                        render={({ field }) => (
                            <Select
                                {...field}
                                isMulti
                                options={daysOptions}
                                className="mt-1"
                                onChange={(val) => field.onChange(val.map(v => v.value))}
                                value={daysOptions.filter(c => field.value?.includes(c.value))}
                            />
                        )}
                    />
                    {errors.preferredDays && <p className={errorClass}>{errors.preferredDays.message}</p>}
                </div>

                {/* Dynamic Employment Type Section */}
                <div className="bg-blue-50 p-6 rounded-lg border border-blue-100 mt-6">
                    <label className="block text-base font-medium text-gray-900 mb-3">Employment Type *</label>
                    <div className="flex space-x-6 mb-4">
                        <label className="flex items-center space-x-2 cursor-pointer">
                            <input
                                type="radio"
                                value="Part-Time"
                                {...register('employmentType')}
                                className="h-5 w-5 text-blue-600 border-gray-300 focus:ring-blue-500"
                            />
                            <span className="text-gray-800 font-medium">Part-Time</span>
                        </label>
                        <label className="flex items-center space-x-2 cursor-pointer">
                            <input
                                type="radio"
                                value="Full-Time"
                                {...register('employmentType')}
                                className="h-5 w-5 text-blue-600 border-gray-300 focus:ring-blue-500"
                            />
                            <span className="text-gray-800 font-medium">Full-Time</span>
                        </label>
                    </div>
                    {errors.employmentType && <p className={errorClass}>{errors.employmentType.message}</p>}

                    {/* Conditional Fields below */}
                    <div className={`transition-all duration-300 overflow-hidden ${employmentType ? 'max-h-40 opacity-100 mt-4' : 'max-h-0 opacity-0'}`}>
                        {employmentType === 'Part-Time' && (
                            <div className="bg-white p-4 rounded border border-gray-200 shadow-sm animate-fade-in">
                                <label className="block text-sm font-medium text-gray-800 mb-2">
                                    Are you able to commit 3 hours per day? *
                                </label>
                                <div className="flex space-x-4">
                                    <label className="flex items-center space-x-2">
                                        <input type="radio" value="3" {...register('commitmentHours')} className={checkboxClass} />
                                        <span className="text-sm">Yes</span>
                                    </label>
                                    <label className="flex items-center space-x-2">
                                        <input type="radio" value="0" {...register('commitmentHours')} className={checkboxClass} />
                                        <span className="text-sm">No</span>
                                    </label>
                                </div>
                                {errors.commitmentHours && <p className={errorClass}>{errors.commitmentHours.message}</p>}
                            </div>
                        )}

                        {employmentType === 'Full-Time' && (
                            <div className="bg-white p-4 rounded border border-gray-200 shadow-sm animate-fade-in">
                                <label className="block text-sm font-medium text-gray-800 mb-2">
                                    Are you able to commit 6 hours per day? *
                                </label>
                                <div className="flex space-x-4">
                                    <label className="flex items-center space-x-2">
                                        <input type="radio" value="6" {...register('commitmentHours')} className={checkboxClass} />
                                        <span className="text-sm">Yes</span>
                                    </label>
                                    <label className="flex items-center space-x-2">
                                        <input type="radio" value="0" {...register('commitmentHours')} className={checkboxClass} />
                                        <span className="text-sm">No</span>
                                    </label>
                                </div>
                                {errors.commitmentHours && <p className={errorClass}>{errors.commitmentHours.message}</p>}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* 6. Legal & Consents */}
            <div className="space-y-4">
                <h3 className="text-xl font-semibold border-b pb-2 text-gray-800">6. Final Consent</h3>

                <div className="space-y-3 bg-gray-50 p-4 rounded border border-gray-200">
                    <label className="flex items-start space-x-3">
                        <input type="checkbox" {...register('availableForInterview')} className={`${checkboxClass} mt-1`} />
                        <span className="text-sm text-gray-700">I am available for an online interview. *</span>
                    </label>
                    {errors.availableForInterview && <p className={errorClass}>{errors.availableForInterview.message}</p>}

                    <label className="flex items-start space-x-3">
                        <input type="checkbox" {...register('cameraConsent')} className={`${checkboxClass} mt-1`} />
                        <span className="text-sm text-gray-700">I consent to keeping my camera ON during tutoring sessions and meetings. *</span>
                    </label>
                    {errors.cameraConsent && <p className={errorClass}>{errors.cameraConsent.message}</p>}

                    <label className="flex items-start space-x-3">
                        <input type="checkbox" {...register('sixMonthCommitment')} className={`${checkboxClass} mt-1`} />
                        <span className="text-sm text-gray-700">I can commit to at least 6 months of tutoring with Studytomy. *</span>
                    </label>
                    {errors.sixMonthCommitment && <p className={errorClass}>{errors.sixMonthCommitment.message}</p>}
                </div>
            </div>

            <TurnstileWidget action="career_intake" onToken={setTurnstileToken} resetKey={turnstileResetKey} />

            <div className="pt-4">
                <button
                    type="submit"
                    disabled={isSubmitting || (isTurnstileConfigured && !turnstileToken) || (isTurnstileRequired && !isTurnstileConfigured)}
                    className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 font-medium text-lg transition-colors ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''
                        }`}
                >
                    {isSubmitting ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Submitting Application...
                        </>
                    ) : (
                        'Submit Application'
                    )}
                </button>
                <p className="text-center text-xs text-gray-500 mt-3">
                    By submitting this form, you agree to our Terms of Service and Privacy Policy.
                </p>
            </div>

        </form>
    );
};
