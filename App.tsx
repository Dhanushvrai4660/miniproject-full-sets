import React, { useState, useCallback } from 'react';
import { Page, Role, User, Property, PropertyStatus, Document } from './types';
import LandingPage from './components/LandingPage';
import LoginPage from './components/LoginPage';
import LandOwnerDashboard from './components/LandOwnerDashboard';
import VerifierDashboard from './components/VerifierDashboard';
import PropertyRegistration from './components/PropertyRegistration';
import RegistrationPage from './components/RegistrationPage';
import PropertyDetailsPage from './components/PropertyDetailsPage';

const SubmissionSuccessPage: React.FC<{
  result: { block: number; hash: string };
  onDone: () => void;
}> = ({ result, onDone }) => (
  <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-white to-green-50">
    <div className="bg-white p-8 sm:p-12 rounded-2xl shadow-lg border border-gray-200 w-full max-w-lg text-center">
      <div className="mx-auto bg-green-100 p-4 rounded-full w-20 h-20 flex items-center justify-center border-4 border-green-200">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h2 className="text-3xl font-bold text-gray-800 mt-6">Submission Successful!</h2>
      <p className="text-gray-500 mt-2">Your property has been successfully submitted to the blockchain for verification.</p>
      
      <div className="mt-8 text-left bg-gray-50 p-4 rounded-lg border border-gray-200 space-y-2">
        <p className="text-sm"><span className="font-semibold text-gray-600">Block Index:</span> <span className="font-mono text-gray-800">#{result.block}</span></p>
        <p className="text-sm"><span className="font-semibold text-gray-600">Transaction Hash:</span></p>
        <p className="font-mono text-xs text-gray-800 break-all">{result.hash}</p>
      </div>

      <div className="mt-8">
        <button
          onClick={onDone}
          className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-brand-blue hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
        >
          Return to Dashboard
        </button>
      </div>
    </div>
  </div>
);


const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.LANDING);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [roleForAuth, setRoleForAuth] = useState<Role | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [lastSubmission, setLastSubmission] = useState<{ block: number; hash: string } | null>(null);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);


  const navigate = useCallback((page: Page) => {
    setCurrentPage(page);
  }, []);
  
  const handleViewProperty = (property: Property) => {
    setSelectedProperty(property);
    navigate(Page.PROPERTY_DETAILS);
  };

  const handleSelectRole = (role: Role) => {
    setRoleForAuth(role);
    const verifierExists = users.some(u => u.role === Role.VERIFIER);
    if (role === Role.VERIFIER && !verifierExists) {
        navigate(Page.REGISTRATION);
    } else {
        navigate(Page.LOGIN);
    }
  };

  const handleLogin = (userId: string, password: string): boolean => {
    const user = users.find(u => u.userId === userId && u.password === password && u.role === roleForAuth);
    if (user) {
      setCurrentUser(user);
      if (user.role === Role.LAND_OWNER) {
        navigate(Page.LAND_OWNER_DASHBOARD);
      } else {
        navigate(Page.VERIFIER_DASHBOARD);
      }
      return true;
    }
    alert('Invalid credentials. Please try again.');
    return false;
  };
  
  const handleRegister = (userId: string, password: string, role: Role): boolean => {
      if (users.some(u => u.userId === userId)) {
          alert('User ID already exists. Please choose a different one.');
          return false;
      }
      const newUser: User = { name: userId, userId, password, role };
      setUsers(prev => [...prev, newUser]);
      setCurrentUser(newUser);
      alert(`Registration successful! Welcome, ${userId}.`);
      
      if (role === Role.LAND_OWNER) {
        navigate(Page.LAND_OWNER_DASHBOARD);
      } else {
        navigate(Page.VERIFIER_DASHBOARD);
      }
      return true;
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setRoleForAuth(null);
    navigate(Page.LANDING);
  };
  
  const addProperty = (
    newProperty: Omit<Property, 'id' | 'status' | 'documents' | 'blockchainHash' | 'block' | 'userId'>,
    newDocuments: Omit<Document, 'verified'>[]
  ) => {
    if (!currentUser) return;
    const property: Property = {
        ...newProperty,
        id: `prop-${Date.now()}`,
        userId: currentUser.userId,
        status: PropertyStatus.PENDING,
        blockchainHash: '0095d190676199505a8ea90c22acf5e12f2fa565081d7c365b26c75a29dc1dd4',
        block: properties.length + 4,
        documents: newDocuments.map(doc => ({...doc, verified: false}))
    };
    setProperties(prev => [...prev, property]);
    if (property.block && property.blockchainHash) {
      setLastSubmission({ block: property.block, hash: property.blockchainHash });
    }
    navigate(Page.SUBMISSION_SUCCESS);
  };

  const updatePropertyStatus = (propertyId: string, status: PropertyStatus, reason?: string) => {
    setProperties(prev => 
      prev.map(p => p.id === propertyId ? { 
        ...p, 
        status, 
        rejectionReason: status === PropertyStatus.REJECTED ? reason : undefined 
      } : p)
    );
    alert(`Property status has been updated to: ${status}`);
  };
  
  const updatePropertyDocuments = (propertyId: string, documents: Document[]) => {
    setProperties(prev => 
      prev.map(p => p.id === propertyId ? { ...p, documents } : p)
    );
  };


  const renderPage = () => {
    switch (currentPage) {
      case Page.LANDING:
        return <LandingPage onSelectRole={handleSelectRole} />;
      case Page.LOGIN:
        if (!roleForAuth) return <LandingPage onSelectRole={handleSelectRole} />;
        return <LoginPage 
                  role={roleForAuth} 
                  onLogin={handleLogin} 
                  onBack={() => navigate(Page.LANDING)}
                  onNavigateToRegister={() => navigate(Page.REGISTRATION)}
               />;
      case Page.LAND_OWNER_DASHBOARD:
        if (!currentUser) return <LandingPage onSelectRole={handleSelectRole} />;
        return <LandOwnerDashboard 
                  user={currentUser} 
                  properties={properties.filter(p => p.userId === currentUser.userId)} 
                  onLogout={handleLogout} 
                  onNavigate={navigate}
                  onViewProperty={handleViewProperty} 
               />;
      case Page.VERIFIER_DASHBOARD:
         if (!currentUser) return <LandingPage onSelectRole={handleSelectRole} />;
        return <VerifierDashboard 
                    user={currentUser} 
                    properties={properties} 
                    onLogout={handleLogout} 
                    onUpdateStatus={updatePropertyStatus}
                    onUpdateDocuments={updatePropertyDocuments}
                    onViewProperty={handleViewProperty}
                />;
      case Page.PROPERTY_REGISTRATION:
        if (!currentUser) return <LandingPage onSelectRole={handleSelectRole} />;
        return <PropertyRegistration user={currentUser} onBack={() => navigate(Page.LAND_OWNER_DASHBOARD)} onSubmit={addProperty} />;
      case Page.REGISTRATION:
        if (!roleForAuth) return <LandingPage onSelectRole={handleSelectRole} />;
        return <RegistrationPage 
                    role={roleForAuth}
                    onRegister={(userId, password) => handleRegister(userId, password, roleForAuth)}
                    onBack={() => {
                        if (roleForAuth === Role.LAND_OWNER) {
                            navigate(Page.LOGIN);
                        } else {
                            navigate(Page.LANDING);
                        }
                    }}
                />;
      case Page.SUBMISSION_SUCCESS:
        if (!lastSubmission) {
          navigate(Page.LAND_OWNER_DASHBOARD);
          return null;
        }
        return <SubmissionSuccessPage 
                  result={lastSubmission}
                  onDone={() => {
                    setLastSubmission(null);
                    navigate(Page.LAND_OWNER_DASHBOARD);
                  }}
               />;
      case Page.PROPERTY_DETAILS:
        if (!currentUser || !selectedProperty) {
            if (currentUser?.role === Role.VERIFIER) {
                navigate(Page.VERIFIER_DASHBOARD);
            } else {
                navigate(Page.LAND_OWNER_DASHBOARD);
            }
          return null;
        }
        return <PropertyDetailsPage 
                  property={selectedProperty} 
                  onBack={() => {
                    if (currentUser?.role === Role.VERIFIER) {
                        navigate(Page.VERIFIER_DASHBOARD);
                    } else {
                        navigate(Page.LAND_OWNER_DASHBOARD);
                    }
                  }} 
                />;
      default:
        return <LandingPage onSelectRole={handleSelectRole} />;
    }
  };

  return <div className="min-h-screen bg-slate-50">{renderPage()}</div>;
};

export default App;