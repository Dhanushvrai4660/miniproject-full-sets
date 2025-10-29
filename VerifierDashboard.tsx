import React, { useState, useRef, useEffect, useCallback } from 'react';
import { User, Property, PropertyStatus, Document } from '../types';

interface VerifierDashboardProps {
  user: User;
  properties: Property[];
  onLogout: () => void;
  onUpdateStatus: (propertyId: string, status: PropertyStatus, reason?: string) => void;
  onUpdateDocuments: (propertyId: string, documents: Document[]) => void;
  onViewProperty: (property: Property) => void;
}

const VerifierDashboard: React.FC<VerifierDashboardProps> = ({ user, properties, onLogout, onUpdateStatus, onUpdateDocuments, onViewProperty }) => {
  const pendingProperties = properties.filter(p => p.status === PropertyStatus.PENDING);
  const verifiedProperties = properties.filter(p => p.status === PropertyStatus.VERIFIED);
  const rejectedProperties = properties.filter(p => p.status === PropertyStatus.REJECTED);
  
  const [expandedId, setExpandedId] = useState<string | null>(pendingProperties.length > 0 ? pendingProperties[0].id : null);

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Verifier Dashboard</h1>
            <p className="text-gray-500">Welcome, {user.name}</p>
          </div>
          <button onClick={onLogout} className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>
      </header>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8 space-y-10">
        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-800">Pending Properties</h2>
            <span className="px-3 py-1 text-sm font-bold text-white bg-yellow-500 rounded-full">{pendingProperties.length}</span>
          </div>
          {pendingProperties.length > 0 ? (
            <div className="space-y-4">
              {pendingProperties.map(prop => (
                <PendingPropertyDetails 
                  key={prop.id} 
                  property={prop} 
                  isExpanded={expandedId === prop.id}
                  onToggle={() => setExpandedId(expandedId === prop.id ? null : prop.id)}
                  onUpdateStatus={onUpdateStatus}
                  onUpdateDocuments={onUpdateDocuments}
                />
              ))}
            </div>
          ) : (
            <div className="text-center bg-white p-12 rounded-lg border-2 border-dashed border-gray-300">
              <div className="mx-auto bg-gray-100 p-4 rounded-full w-20 h-20 flex items-center justify-center">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="mt-4 text-xl font-medium text-gray-900">No Pending Properties</h3>
              <p className="mt-1 text-sm text-gray-500">All properties have been verified or rejected</p>
            </div>
          )}
        </section>

        <section>
            <h2 className="text-xl font-semibold text-green-700 mb-4">Accepted Properties</h2>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 divide-y divide-gray-200">
                {verifiedProperties.length > 0 ? verifiedProperties.map(prop => <PropertyListItem key={prop.id} property={prop} onClick={() => onViewProperty(prop)} />) : <p className="p-4 text-gray-500">No properties have been accepted yet.</p>}
            </div>
        </section>
        
        <section>
            <h2 className="text-xl font-semibold text-red-700 mb-4">Rejected Properties</h2>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 divide-y divide-gray-200">
                {rejectedProperties.length > 0 ? rejectedProperties.map(prop => <PropertyListItem key={prop.id} property={prop} onClick={() => onViewProperty(prop)} />) : <p className="p-4 text-gray-500">No properties have been rejected yet.</p>}
            </div>
        </section>

      </main>
    </div>
  );
};

const RejectionModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (reason: string) => void;
}> = ({ isOpen, onClose, onSubmit }) => {
  const [reason, setReason] = useState('');

  if (!isOpen) return null;

  const handleSubmit = () => {
      if (reason.trim()) {
          onSubmit(reason);
      }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
        <h2 className="text-xl font-bold text-gray-800">Reason for Rejection</h2>
        <p className="text-sm text-gray-500 mt-1">Please provide a reason. This will be shared with the land owner.</p>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={4}
          className="mt-4 w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., Mismatch in survey number..."
        />
        <div className="mt-4 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!reason.trim()}
            className="px-4 py-2 bg-brand-red text-white rounded-md hover:bg-red-600 disabled:bg-red-300 disabled:cursor-not-allowed"
          >
            Confirm Rejection
          </button>
        </div>
      </div>
    </div>
  );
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

const DetailItem: React.FC<{label: string; value?: string | number; isMono?: boolean}> = ({label, value, isMono}) => (
    <div className="flex justify-between">
        <dt className="text-gray-500">{label}:</dt>
        <dd className={`font-semibold text-gray-900 text-right ${isMono ? 'font-mono break-all' : ''}`}>{value || 'N/A'}</dd>
    </div>
);


const PendingPropertyDetails: React.FC<{
  property: Property;
  isExpanded: boolean;
  onToggle: () => void;
  onUpdateStatus: (propertyId: string, status: PropertyStatus, reason?: string) => void;
  onUpdateDocuments: (propertyId: string, documents: Document[]) => void;
}> = ({ property, isExpanded, onToggle, onUpdateStatus, onUpdateDocuments }) => {
  const [isRejectionModalOpen, setIsRejectionModalOpen] = useState(false);
  const [viewingDocument, setViewingDocument] = useState<{ content: string; name: string } | null>(null);

  const handleDocumentVerificationToggle = (docName: string) => {
    const updatedDocuments = property.documents.map(doc =>
      doc.name === docName ? { ...doc, verified: !doc.verified } : doc
    );
    onUpdateDocuments(property.id, updatedDocuments);
  };
  
  const allDocsAccepted = property.documents.every(doc => doc.verified);

  const handleReject = (reason: string) => {
    onUpdateStatus(property.id, PropertyStatus.REJECTED, reason);
    setIsRejectionModalOpen(false);
  };
  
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
      <RejectionModal 
        isOpen={isRejectionModalOpen}
        onClose={() => setIsRejectionModalOpen(false)}
        onSubmit={handleReject}
      />
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <button onClick={onToggle} className="w-full text-left p-4 flex justify-between items-center bg-yellow-50 hover:bg-yellow-100 transition-colors">
          <div>
            <h3 className="font-bold text-lg text-gray-800">{property.title}</h3>
            <p className="text-sm text-gray-600">{property.owner} - {property.location}</p>
          </div>
          <span className="text-yellow-600">
            {isExpanded ? <ChevronUpIcon /> : <ChevronDownIcon />}
          </span>
        </button>
        {isExpanded && (
          <div className="p-6 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <h4 className="font-semibold text-gray-700 mb-2">Property Details</h4>
                    <dl className="text-sm space-y-1">
                        <DetailItem label="Survey No" value={property.surveyNumber} />
                        <DetailItem label="Khata No" value={property.khataNumber} />
                        <DetailItem label="Owner" value={property.owner} />
                        <DetailItem label="Aadhaar" value={property.aadhaar} />
                        <DetailItem label="PAN" value={property.pan} />
                    </dl>
                </div>
                 <div>
                    <h4 className="font-semibold text-gray-700 mb-2">Blockchain Info</h4>
                    <dl className="text-sm space-y-1">
                        <DetailItem label="Block #" value={property.block} />
                        <DetailItem label="Hash" value={property.blockchainHash} isMono={true} />
                    </dl>
                </div>
            </div>
            <div className="mt-6 pt-4 border-t">
              <h4 className="font-semibold text-gray-700 mb-4">Documents</h4>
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
                        <button onClick={() => handleViewDocument(doc.fileContent, doc.fileName)} className="text-blue-600 hover:text-blue-800 p-1 rounded-full hover:bg-gray-200" title={`View ${doc.fileName}`}>
                          <EyeIcon />
                        </button>
                        <button onClick={() => handleDocumentVerificationToggle(doc.name)} className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors ${doc.verified ? 'bg-green-100 text-green-800 hover:bg-green-200' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>
                           {doc.verified ? 'Accepted' : 'Accept'}
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                   <p className="text-gray-500 text-sm">No documents uploaded for this property.</p>
                )}
              </div>
            </div>
            <div className="mt-6 pt-4 border-t flex justify-end gap-4">
              <button 
                onClick={() => setIsRejectionModalOpen(true)}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 font-semibold flex items-center gap-2"
              >
                <XCircleIcon />
                Reject
              </button>
              <button 
                onClick={() => onUpdateStatus(property.id, PropertyStatus.VERIFIED)}
                disabled={!allDocsAccepted}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 font-semibold disabled:bg-green-300 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <CheckCircleIcon />
                Accept Property
              </button>
            </div>
            {!allDocsAccepted && <p className="text-right mt-2 text-xs text-gray-500">All documents must be accepted to approve the property.</p>}
          </div>
        )}
      </div>
    </>
  );
};

const PropertyListItem: React.FC<{ property: Property; onClick: () => void; }> = ({ property, onClick }) => {
    const statusClasses: { [key in PropertyStatus]: string } = {
        [PropertyStatus.PENDING]: 'bg-yellow-100 text-yellow-800 border-yellow-300 hover:bg-yellow-200',
        [PropertyStatus.VERIFIED]: 'bg-green-100 text-green-800 border-green-300 hover:bg-green-200',
        [PropertyStatus.REJECTED]: 'bg-red-100 text-red-800 border-red-300 hover:bg-red-200',
    };
    
    return (
        <button 
            onClick={onClick}
            className={`w-full text-left p-4 flex justify-between items-center transition-colors ${statusClasses[property.status]}`}
        >
            <div>
                <p className="font-bold text-gray-800">{property.title}</p>
                <p className="text-sm text-gray-600">{property.owner} - {property.location}</p>
                {property.blockchainHash && <p className="text-xs text-gray-500 font-mono mt-1">Hash: {property.blockchainHash.substring(0, 24)}...</p>}
            </div>
            <div className="flex items-center gap-4">
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusClasses[property.status].split(' ')[0]} ${statusClasses[property.status].split(' ')[1]}`}>
                    {property.status}
                </span>
                <ChevronRightIcon />
            </div>
        </button>
    );
};


const EyeIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
    <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
    <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.022 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
  </svg>
);

const ChevronUpIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
    </svg>
);
const ChevronDownIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
);
const ChevronRightIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
);
const DocumentIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
);
const XCircleIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);
const CheckCircleIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

export default VerifierDashboard;