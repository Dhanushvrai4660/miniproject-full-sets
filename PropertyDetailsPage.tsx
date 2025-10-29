import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Property, PropertyStatus } from '../types';

interface PropertyDetailsPageProps {
  property: Property;
  onBack: () => void;
}

const statusClasses: { [key in PropertyStatus]: { bg: string; text: string; border: string; } } = {
    [PropertyStatus.PENDING]: { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-400' },
    [PropertyStatus.VERIFIED]: { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-400' },
    [PropertyStatus.REJECTED]: { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-400' },
};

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

const PropertyDetailsPage: React.FC<PropertyDetailsPageProps> = ({ property, onBack }) => {
    const statusStyle = statusClasses[property.status];
    const [viewingDocument, setViewingDocument] = useState<{ content: string; name: string } | null>(null);

    const handleViewDocument = (fileContent: string, fileName: string) => {
      if (!fileContent) {
        alert('Document content is not available for preview.');
        return;
      }
      setViewingDocument({ content: fileContent, name: fileName });
    };
    
    return (
        <>
            {viewingDocument && (
                <DocumentViewerModal 
                    fileContent={viewingDocument.content}
                    fileName={viewingDocument.name}
                    onClose={() => setViewingDocument(null)}
                />
            )}
            <div className="bg-gray-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-4xl mx-auto">
                    <button onClick={onBack} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Back to Dashboard
                    </button>

                    <div className="bg-white shadow-lg rounded-xl border border-gray-200 overflow-hidden">
                        <div className={`p-6 border-b-4 ${statusStyle.bg} ${statusStyle.border}`}>
                            <div className="flex justify-between items-start">
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-900">{property.title}</h1>
                                    <p className="text-gray-600 mt-1">{property.type} - {property.acquisitionType}</p>
                                </div>
                                <span className={`px-4 py-1.5 text-sm font-bold rounded-full ${statusStyle.bg} ${statusStyle.text} border-2 ${statusStyle.border}`}>
                                    {property.status}
                                </span>
                            </div>
                        </div>
                        
                        {property.status === PropertyStatus.REJECTED && property.rejectionReason && (
                            <div className={`p-6 border-b border-gray-200 ${statusStyle.bg}`}>
                                <h3 className={`text-lg font-semibold ${statusStyle.text}`}>Reason for Rejection</h3>
                                <p className={`mt-2 text-sm ${statusStyle.text}`}>{property.rejectionReason}</p>
                            </div>
                        )}

                        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                            <DetailSection title="Property & Location">
                                <DetailItem label="Survey Number" value={property.surveyNumber} />
                                <DetailItem label="Khata Number" value={property.khataNumber} />
                                <DetailItem label="Location" value={property.location} />
                            </DetailSection>

                            <DetailSection title="Owner Information">
                                <DetailItem label="Owner Name" value={property.owner} />
                                <DetailItem label="Aadhaar" value={property.aadhaar} />
                                <DetailItem label="PAN" value={property.pan} />
                            </DetailSection>

                            <DetailSection title="Documents" className="md:col-span-2">
                                <div className="space-y-3">
                                    {property.documents && property.documents.length > 0 ? (
                                        property.documents.map(doc => (
                                            <div key={doc.name} className="flex items-center justify-between bg-gray-50 p-3 rounded-md border border-gray-200">
                                                <div className="flex items-center gap-3">
                                                    <DocumentIcon />
                                                    <div>
                                                        <p className="font-medium text-gray-800">{doc.name}</p>
                                                        <p className="text-xs text-gray-500">{doc.fileName}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <button onClick={() => handleViewDocument(doc.fileContent, doc.fileName)} className="text-blue-600 hover:text-blue-800 p-1 rounded-full hover:bg-gray-200 transition-colors" title={`View ${doc.fileName}`}>
                                                        <EyeIcon />
                                                        <span className="sr-only">View document</span>
                                                    </button>
                                                    <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${doc.verified ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                                        {doc.verified ? 'Accepted' : 'Pending'}
                                                    </span>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-gray-500">No documents associated with this property.</p>
                                    )}
                                </div>
                            </DetailSection>

                            {property.blockchainHash && (
                                <DetailSection title="Blockchain Record" className="md:col-span-2">
                                    <DetailItem label="Block" value={`#${property.block}`} />
                                    <DetailItem label="Transaction Hash" value={property.blockchainHash} isMono={true} />
                                </DetailSection>
                            )}

                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};


const DetailSection: React.FC<{title: string, children: React.ReactNode, className?: string}> = ({ title, children, className }) => (
    <div className={className}>
        <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4">{title}</h3>
        <dl className="space-y-3">
            {children}
        </dl>
    </div>
);


const DetailItem: React.FC<{label: string, value: string | number | undefined, isMono?: boolean}> = ({label, value, isMono}) => (
    <div className="flex flex-col sm:flex-row sm:justify-between text-sm">
        <dt className="text-gray-500">{label}:</dt>
        <dd className={`mt-1 sm:mt-0 font-semibold text-gray-900 text-left sm:text-right ${isMono ? 'font-mono break-all' : ''}`}>{value || 'N/A'}</dd>
    </div>
);

const DocumentIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
);

const EyeIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
    <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
    <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.022 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
  </svg>
);


export default PropertyDetailsPage;