import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { Property, Document, User } from '../types';

interface PropertyRegistrationProps {
  user: User;
  onBack: () => void;
  onSubmit: (
    data: Omit<Property, 'id' | 'status' | 'documents' | 'blockchainHash' | 'block' | 'userId'>,
    documents: Omit<Document, 'verified'>[]
  ) => void;
}

const steps = [
  'Property Details',
  'Location & Survey',
  'Owner Information',
  'Documentation',
];

const requiredDocs = [
    "Sale Deed/Title Deed",
    "Encumbrance Certificate",
    "Survey Map/Plan",
    "Latest Tax Receipt",
];

const validationSchema: Record<string, { rule: RegExp; message: string }> = {
    title: { rule: /.+/, message: 'Property title is required.' },
    address: { rule: /.+/, message: 'Address is required.' },
    area: { rule: /^\d+$/, message: 'Property area must contain only numbers.' },
    surveyNumber: { rule: /^\d+\/\d+[A-Z]$/, message: 'Survey number must be in the format 123/4A.' },
    khataNumber: { rule: /^KH-\d{4}-\d+$/, message: 'Khata number must be in the format KH-2023-001.' },
    village: { rule: /^[A-Za-z\s]+$/, message: 'Village/City must contain only alphabets.' },
    taluk: { rule: /^[A-Za-z\s]+$/, message: 'Taluk must contain only alphabets.' },
    owner: { rule: /^[A-Za-z\s]+$/, message: 'Full name must contain only alphabets.' },
    fatherName: { rule: /^[A-Za-z\s]+$/, message: "Father's/Spouse name must contain only alphabets." },
    mobile: { rule: /^\d{10}$/, message: 'Please enter a valid 10-digit mobile number.' },
    email: { rule: /.+@gmail\.com$/, message: 'Please enter a valid email ending with @gmail.com.' },
    pan: { rule: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, message: 'Please enter a valid PAN number (e.g., ABCDE1234F).' },
    aadhaar: { rule: /^\d{12}$/, message: 'Please enter a valid 12-digit Aadhaar number.' },
};


const PropertyRegistration: React.FC<PropertyRegistrationProps> = ({ user, onBack, onSubmit }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    title: '',
    type: 'Residential - Villa',
    acquisitionType: 'Purchased',
    address: '',
    area: '',
    unit: 'Cents',
    surveyNumber: '',
    khataNumber: '',
    village: '',
    taluk: '',
    owner: '',
    fatherName: '',
    mobile: '',
    email: '',
    pan: '',
    aadhaar: '',
    liveLocation: '',
  });
  const [documents, setDocuments] = useState<Record<string, { file: File; dataUrl: string }>>({});
  const [formErrors, setFormErrors] = useState<Record<string, string | null>>({});
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [viewingDocument, setViewingDocument] = useState<{ content: string; name: string } | null>(null);


  const validateField = useCallback((name: string, value: string) => {
    const fieldSchema = validationSchema[name];
    if (fieldSchema) {
      if (!fieldSchema.rule.test(value)) {
        setFormErrors(prev => ({ ...prev, [name]: fieldSchema.message }));
        return false;
      }
    }
    setFormErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
    });
    return true;
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if(value) { // Validate only if there is a value
        validateField(name, value);
    }
  };
  
  const fileToDataUrl = (file: File): Promise<string> => {
      return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
      });
  };

  const handleFileChange = async (docName: string, file: File) => {
      try {
          const dataUrl = await fileToDataUrl(file);
          setDocuments(prev => ({ ...prev, [docName]: { file, dataUrl } }));
      } catch (error) {
          console.error("Error reading file:", error);
          alert("There was an error processing your file. Please try again.");
      }
  };
  
  const isStepValid = useMemo(() => {
    const checkFields = (fields: string[]): boolean => {
      return fields.every(field => {
        const value = formData[field as keyof typeof formData];
        const isValid = validationSchema[field]?.rule.test(value) ?? true;
        return value && isValid;
      });
    };

    switch (currentStep) {
        case 1: 
            return checkFields(['title', 'address', 'area']);
        case 2: 
            return checkFields(['surveyNumber', 'khataNumber', 'village', 'taluk']);
        case 3:
            return checkFields(['owner', 'fatherName', 'mobile', 'email', 'pan', 'aadhaar']);
        case 4: 
            return requiredDocs.every(doc => !!documents[doc]);
        default: 
            return false;
    }
  }, [currentStep, formData, documents]);

  const isFormFullyValid = useMemo(() => {
    const allFields = Object.keys(validationSchema);
    const allFieldsValid = allFields.every(field => {
        const value = formData[field as keyof typeof formData];
        return validationSchema[field].rule.test(value);
    });
    const allDocsUploaded = requiredDocs.every(doc => !!documents[doc]);
    return allFieldsValid && allDocsUploaded;
  }, [formData, documents]);

  const handleNext = () => {
    if (isStepValid && currentStep <= steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleEdit = (step: number) => {
    setCurrentStep(step);
  };
  
  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormFullyValid) {
        alert('Please ensure all fields in all steps are filled correctly.');
        return;
    }
    const formattedData = {
        title: formData.title,
        type: formData.type,
        acquisitionType: formData.acquisitionType,
        surveyNumber: formData.surveyNumber,
        khataNumber: formData.khataNumber,
        owner: formData.owner,
        aadhaar: formData.aadhaar,
        pan: formData.pan,
        location: `${formData.village}, ${formData.taluk}`
    };
    const documentData = Object.entries(documents).map(([name, { file, dataUrl }]) => ({
        name,
        fileName: file.name,
        fileContent: dataUrl,
    }));
    onSubmit(formattedData, documentData);
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        const form = e.currentTarget.form;
        if (!form) return;

        const focusable = Array.from(form.querySelectorAll('input, select'));
        const index = focusable.indexOf(e.currentTarget);

        if (index > -1 && index < focusable.length - 1) {
            const nextElement = focusable[index + 1] as HTMLElement;
            nextElement.focus();
        } else if (index === focusable.length - 1) {
            handleNext();
        }
    }
  };
  
  const handleGetLiveLocation = () => {
    if (!navigator.geolocation) {
        setLocationError("Geolocation is not supported by your browser.");
        return;
    }

    setIsFetchingLocation(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const { latitude, longitude } = position.coords;
            const locationString = `Lat: ${latitude.toFixed(4)}, Long: ${longitude.toFixed(4)}`;
            setFormData(prev => ({ ...prev, liveLocation: locationString }));
            setIsFetchingLocation(false);
        },
        () => {
            setLocationError("Unable to retrieve your location. Please check permissions.");
            setIsFetchingLocation(false);
        }
    );
  };

  const handleViewDocument = (fileContent: string, fileName: string) => {
    if (!fileContent) {
      alert('Document content is not available for preview.');
      return;
    }
    setViewingDocument({ content: fileContent, name: fileName });
  };


  const isReviewPage = currentStep > steps.length;

  if (isReviewPage) {
    return (
      <>
        {viewingDocument && (
            <DocumentViewerModal 
                fileContent={viewingDocument.content}
                fileName={viewingDocument.name}
                onClose={() => setViewingDocument(null)}
            />
        )}
        <div className="bg-gray-50 min-h-screen">
          <div className="max-w-4xl mx-auto py-8 px-4">
            <div className="text-left mb-8">
              <h1 className="text-3xl font-bold text-gray-900">Review Your Submission</h1>
              <p className="text-gray-500 mt-1">Please check all information carefully before final submission to the blockchain.</p>
            </div>
            <form onSubmit={handleFinalSubmit}>
              <Step5_Review data={formData} documents={documents} onEdit={handleEdit} onViewDocument={handleViewDocument} />
              <div className="mt-8 flex justify-between items-center">
                <button type="button" onClick={handlePrev} className="px-6 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100">
                  Back to Edit
                </button>
                <button 
                  type="submit" 
                  disabled={!isFormFullyValid}
                  className="px-6 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
                >
                  Submit to Blockchain
                </button>
              </div>
            </form>
          </div>
        </div>
      </>
    );
  }
  
  const progress = (currentStep / steps.length) * 100;
  const isLastStep = currentStep === steps.length;

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-4xl mx-auto py-8 px-4">
        <button onClick={onBack} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Dashboard
        </button>

        <div className="text-left mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Property Registration</h1>
          <p className="text-gray-500 mt-1">Complete all steps to register your property on blockchain</p>
        </div>

        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">Step {currentStep} of {steps.length}</span>
            <span className="text-sm text-gray-500">Auto-save enabled</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div className="bg-blue-600 h-2 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
          </div>
        </div>

        <div className="flex justify-between items-center mb-10 overflow-x-auto pb-4">
          {steps.map((step, index) => (
            <div key={step} className="flex flex-col items-center text-center flex-shrink-0 mx-2">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${currentStep > index ? 'bg-blue-600 border-blue-600 text-white' : 'border-gray-300'}`}>
                {index + 1}
              </div>
              <p className={`mt-2 text-xs md:text-sm ${currentStep > index ? 'text-blue-600 font-semibold' : 'text-gray-500'}`}>{step}</p>
            </div>
          ))}
        </div>
        
        <div className="bg-gray-50 p-8 rounded-lg border border-gray-200">
            <form>
                {currentStep === 1 && <Step1_PropertyDetails data={formData} errors={formErrors} handleChange={handleChange} onKeyDown={handleKeyDown}/>}
                {currentStep === 2 && <Step2_Location 
                    data={formData} 
                    errors={formErrors} 
                    handleChange={handleChange} 
                    onKeyDown={handleKeyDown}
                    onGetLiveLocation={handleGetLiveLocation}
                    isFetchingLocation={isFetchingLocation}
                    locationError={locationError}
                />}
                {currentStep === 3 && <Step3_OwnerInfo data={formData} errors={formErrors} handleChange={handleChange} onKeyDown={handleKeyDown}/>}
                {currentStep === 4 && <Step4_Documentation documents={documents} handleFileChange={handleFileChange} />}
            </form>

            <div className="mt-8 flex justify-between items-center">
                <button type="button" onClick={handlePrev} disabled={currentStep === 1} className="px-6 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">
                    Previous
                </button>
                <button 
                    type="button" 
                    onClick={handleNext} 
                    disabled={!isStepValid}
                    className="px-6 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
                >
                    {isLastStep ? 'Review Submission' : 'Next'}
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

const FormSection: React.FC<{title: string; children: React.ReactNode}> = ({title, children}) => (
    <div>
        <h2 className="text-xl font-semibold text-gray-800 mb-6">{title}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
            {children}
        </div>
    </div>
);

const Input: React.FC<{label: string; name: string; value: string; onChange: any; onKeyDown: any; required?: boolean; placeholder?: string; type?: string; className?: string; error?: string | null; disabled?: boolean;}> = ({label, name, value, onChange, onKeyDown, required=true, placeholder, type="text", className="", error, disabled = false}) => (
    <div className={className}>
        <label htmlFor={name} className="block text-sm font-medium text-gray-700">{label}{required && ' *'}</label>
        <input 
          type={type} 
          name={name} 
          id={name} 
          value={value} 
          onChange={onChange} 
          onKeyDown={onKeyDown} 
          required={required} 
          placeholder={placeholder} 
          disabled={disabled} 
          className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-1 sm:text-sm disabled:bg-gray-100 disabled:text-gray-500 ${error ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'}`} 
        />
        {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
);

const Step1_PropertyDetails: React.FC<{data: any, errors: any, handleChange: any, onKeyDown: any}> = ({data, errors, handleChange, onKeyDown}) => (
    <FormSection title="Property Details">
        <Input label="Property Title" name="title" value={data.title} onChange={handleChange} onKeyDown={onKeyDown} placeholder="e.g., Villa in Green Valley" error={errors.title} className="md:col-span-2" />
        <Input label="Complete Address" name="address" value={data.address} onChange={handleChange} onKeyDown={onKeyDown} placeholder="House No, Street, Locality" error={errors.address} className="md:col-span-2" />
        <div>
            <label htmlFor="acquisitionType" className="block text-sm font-medium text-gray-700">Acquisition Type *</label>
            <select id="acquisitionType" name="acquisitionType" value={data.acquisitionType} onChange={handleChange} onKeyDown={onKeyDown} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md">
                <option>Purchased</option>
                <option>Inheritance</option>
            </select>
        </div>
        <div></div>
        <Input label="Property Area" name="area" value={data.area} onChange={handleChange} onKeyDown={onKeyDown} placeholder="e.g., 1200" error={errors.area}/>
        <div>
            <label htmlFor="unit" className="block text-sm font-medium text-gray-700">Unit *</label>
            <select id="unit" name="unit" value={data.unit} onChange={handleChange} onKeyDown={onKeyDown} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md">
                <option>Cents</option>
                <option>Acres</option>
            </select>
        </div>
    </FormSection>
);

const MapPinIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
    </svg>
);


const Step2_Location: React.FC<{
    data: any, 
    errors: any, 
    handleChange: any, 
    onKeyDown: any,
    onGetLiveLocation: () => void,
    isFetchingLocation: boolean,
    locationError: string | null
}> = ({data, errors, handleChange, onKeyDown, onGetLiveLocation, isFetchingLocation, locationError}) => (
    <FormSection title="Location & Survey">
        <Input label="Survey Number" name="surveyNumber" value={data.surveyNumber} onChange={handleChange} onKeyDown={onKeyDown} placeholder="e.g., 123/4A" error={errors.surveyNumber}/>
        <Input label="Khata Number" name="khataNumber" value={data.khataNumber} onChange={handleChange} onKeyDown={onKeyDown} placeholder="e.g., KH-2023-001" error={errors.khataNumber} />
        <Input label="Village/City" name="village" value={data.village} onChange={handleChange} onKeyDown={onKeyDown} error={errors.village}/>
        <Input label="Taluk" name="taluk" value={data.taluk} onChange={handleChange} onKeyDown={onKeyDown} error={errors.taluk} />
        <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Live Location Geotag</label>
            <div className="mt-1 flex items-center gap-4">
                <button
                    type="button"
                    onClick={onGetLiveLocation}
                    disabled={isFetchingLocation}
                    className="flex items-center gap-2 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
                >
                    <MapPinIcon />
                    {isFetchingLocation ? 'Fetching...' : 'Get Live Location'}
                </button>
                <div className="flex-grow">
                    <input 
                      type="text" 
                      value={data.liveLocation || ''} 
                      readOnly 
                      placeholder="Coordinates will appear here"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600 focus:outline-none"
                    />
                </div>
            </div>
            {locationError && <p className="mt-2 text-sm text-red-600">{locationError}</p>}
        </div>
    </FormSection>
);

const Step3_OwnerInfo: React.FC<{data: any, errors: any, handleChange: any, onKeyDown: any}> = ({data, errors, handleChange, onKeyDown}) => (
    <FormSection title="Owner Information">
         <div className="md:col-span-2 bg-yellow-50 border-l-4 border-yellow-400 p-4">
            <p className="text-sm text-yellow-700">All information should match government-issued documents</p>
        </div>
        <Input label="Full Name (as per Aadhaar)" name="owner" value={data.owner} onChange={handleChange} onKeyDown={onKeyDown} placeholder="Full legal name" error={errors.owner} />
        <Input label="Father's/Spouse Name" name="fatherName" value={data.fatherName} onChange={handleChange} onKeyDown={onKeyDown} error={errors.fatherName}/>
        <Input label="Mobile Number" name="mobile" value={data.mobile} onChange={handleChange} onKeyDown={onKeyDown} placeholder="e.g., 9876543210" error={errors.mobile} />
        <Input label="Email Address" name="email" value={data.email} onChange={handleChange} onKeyDown={onKeyDown} type="email" placeholder="e.g., user@gmail.com" error={errors.email} />
        <Input label="PAN Number" name="pan" value={data.pan} onChange={handleChange} onKeyDown={onKeyDown} placeholder="e.g., ABCDE1234F" error={errors.pan} />
        <Input label="Aadhaar Number" name="aadhaar" value={data.aadhaar} onChange={handleChange} onKeyDown={onKeyDown} placeholder="e.g., 123456789012" error={errors.aadhaar} />
    </FormSection>
);

const FileUpload: React.FC<{label: string, file: File | undefined, onFileChange: (file: File) => void}> = ({label, file, onFileChange}) => (
    <div className="bg-white p-4 border border-gray-300 rounded-md flex justify-between items-center">
        <div>
            <p className="font-medium text-gray-700">{label} *</p>
            {file && <p className="text-sm text-green-600 truncate">{file.name}</p>}
        </div>
        <label htmlFor={`file-${label}`} className="cursor-pointer text-blue-600 font-semibold flex items-center gap-2 hover:text-blue-800">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
            {file ? 'Change' : 'Upload'}
        </label>
        <input type="file" id={`file-${label}`} onChange={(e) => e.target.files && onFileChange(e.target.files[0])} className="hidden"/>
    </div>
)

const Step4_Documentation: React.FC<{documents: Record<string, { file: File }>, handleFileChange: (docName: string, file: File) => void}> = ({documents, handleFileChange}) => (
    <div>
        <h2 className="text-xl font-semibold text-gray-800 mb-6">Documentation</h2>
        <div className="md:col-span-2 bg-orange-50 border-l-4 border-orange-400 p-4 mb-6">
            <p className="text-sm text-orange-700">Upload clear, legible copies of all required documents. You must upload all documents to proceed.</p>
        </div>
        <div className="space-y-4">
            {requiredDocs.map(docName => (
                <FileUpload 
                    key={docName} 
                    label={docName} 
                    file={documents[docName]?.file} 
                    onFileChange={(file) => handleFileChange(docName, file)} 
                />
            ))}
        </div>
    </div>
);

const ReviewItem: React.FC<{label: string, value: string | undefined}> = ({label, value}) => (
    value ? <div className="py-2 sm:grid sm:grid-cols-3 sm:gap-4"><dt className="font-semibold text-gray-600">{label}:</dt><dd className="mt-1 text-gray-900 font-medium sm:mt-0 sm:col-span-2">{value}</dd></div> : null
);

const EditButton: React.FC<{onClick: () => void}> = ({onClick}) => (
    <button type="button" onClick={onClick} className="text-sm font-medium text-blue-600 hover:text-blue-800 flex items-center gap-1">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.536L16.732 3.732z" />
        </svg>
        Edit
    </button>
);

const ReviewSectionHeader: React.FC<{title: string; onEdit: () => void}> = ({title, onEdit}) => (
    <div className="flex justify-between items-center border-b pb-2 mb-2">
        <h3 className="text-lg font-bold text-blue-700">{title}</h3>
        <EditButton onClick={onEdit} />
    </div>
);

const EyeIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
      <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
      <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.022 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
    </svg>
);
  
const FullscreenEnterIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1v4m0 0h-4m4 0l-5-5M4 16v4m0 0h4m-4 0l5-5m11 1v-4m0 0h-4m4 0l-5 5" />
    </svg>
);

const FullscreenExitIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19v-4m0 0h4M15 19l-5-5M9 5v4m0 0H5M9 5l5 5m0 9v-4m0 0h-4m4 0l-5-5M5 9V5m0 0h4M5 9l5-5" />
    </svg>
);

const DocumentViewerModal: React.FC<{
  fileContent: string;
  fileName: string;
  onClose: () => void;
}> = ({ fileContent, fileName, onClose }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  const handleFullscreenChange = useCallback(() => {
    setIsFullscreen(!!document.fullscreenElement);
  }, []);

  useEffect(() => {
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [handleFullscreenChange]);

  const toggleFullscreen = () => {
    if (!modalRef.current) return;
    
    if (!document.fullscreenElement) {
      modalRef.current.requestFullscreen().catch(err => {
        alert(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  const modalContainerClasses = "bg-white rounded-lg shadow-xl w-full h-full max-w-5xl max-h-[90vh] flex flex-col transform transition-transform duration-300 scale-100";
    
  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex justify-center items-center p-4 transition-opacity duration-300" onClick={onClose}>
      <div ref={modalRef} className={modalContainerClasses} onClick={(e) => e.stopPropagation()}>
        <header className="p-4 border-b flex justify-between items-center flex-shrink-0 bg-gray-50 rounded-t-lg">
          <h2 className="text-lg font-bold text-gray-800 truncate" title={fileName}>{fileName}</h2>
          <div className="flex items-center gap-2">
            <button onClick={toggleFullscreen} className="text-gray-500 hover:text-gray-800 p-1 rounded-full hover:bg-gray-200" aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}>
              {isFullscreen ? <FullscreenExitIcon /> : <FullscreenEnterIcon />}
            </button>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-800 p-1 rounded-full hover:bg-gray-200" aria-label="Close document viewer">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </header>
        <div className="flex-grow p-2 bg-gray-200">
          <iframe 
            src={fileContent} 
            title={fileName} 
            className="w-full h-full border-0"
          />
        </div>
      </div>
    </div>
  );
};

const Step5_Review: React.FC<{
    data: any, 
    documents: Record<string, { file: File, dataUrl: string }>, 
    onEdit: (step: number) => void,
    onViewDocument: (content: string, name: string) => void
}> = ({data, documents, onEdit, onViewDocument}) => (
    <div>
        <div className="space-y-6 bg-white p-6 rounded-lg border border-gray-200 text-sm">
            <div>
                <ReviewSectionHeader title="Property Details" onEdit={() => onEdit(1)} />
                <dl>
                  <ReviewItem label="Property Title" value={data.title} />
                  <ReviewItem label="Acquisition Type" value={data.acquisitionType} />
                  <ReviewItem label="Complete Address" value={data.address} />
                  <ReviewItem label="Property Area" value={`${data.area} ${data.unit}`} />
                </dl>
            </div>
            <div>
                <ReviewSectionHeader title="Location & Survey" onEdit={() => onEdit(2)} />
                <dl>
                  <ReviewItem label="Survey Number" value={data.surveyNumber} />
                  <ReviewItem label="Khata Number" value={data.khataNumber} />
                  <ReviewItem label="Location" value={`${data.village}, ${data.taluk}`} />
                  <ReviewItem label="Live Location Geotag" value={data.liveLocation} />
                </dl>
            </div>
             <div>
                <ReviewSectionHeader title="Owner Information" onEdit={() => onEdit(3)} />
                <dl>
                  <ReviewItem label="Full Name" value={data.owner} />
                  <ReviewItem label="Father's/Spouse Name" value={data.fatherName} />
                  <ReviewItem label="Mobile" value={data.mobile} />
                  <ReviewItem label="Email" value={data.email} />
                  <ReviewItem label="PAN" value={data.pan} />
                  <ReviewItem label="Aadhaar" value={data.aadhaar} />
                </dl>
            </div>
            <div>
                <ReviewSectionHeader title="Uploaded Documents" onEdit={() => onEdit(4)} />
                {Object.keys(documents).length > 0 ? (
                    <div className="mt-2 divide-y divide-gray-200">
                        {Object.entries(documents).map(([name, { file, dataUrl }]) => (
                             <div key={name} className="py-2 flex justify-between items-center">
                                <div className="flex-grow">
                                    <p className="font-semibold text-gray-600">{name}:</p>
                                    <p className="text-sm text-gray-800 truncate">{file.name}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => onViewDocument(dataUrl, file.name)}
                                    className="ml-4 flex-shrink-0 text-sm font-medium text-blue-600 hover:text-blue-800 flex items-center gap-1"
                                >
                                    <EyeIcon />
                                    View
                                </button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="mt-2 text-sm text-gray-500">No documents uploaded.</p>
                )}
            </div>
        </div>
         <div className="mt-6 md:col-span-2 bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-r-md">
            <p className="text-sm text-yellow-700">Please review all information carefully. Once submitted, this property record will be permanently stored on the blockchain and cannot be modified.</p>
        </div>
    </div>
);

export default PropertyRegistration;