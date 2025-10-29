

import React from 'react';
import { User, Property, Page, PropertyStatus } from '../types';

interface LandOwnerDashboardProps {
  user: User;
  properties: Property[];
  onLogout: () => void;
  onNavigate: (page: Page) => void;
  onViewProperty: (property: Property) => void;
}

const LandOwnerDashboard: React.FC<LandOwnerDashboardProps> = ({ user, properties, onLogout, onNavigate, onViewProperty }) => {
  // Explicitly filter properties to ensure only the owner's are shown.
  const userProperties = properties.filter(p => p.userId === user.userId);

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Land Owner Dashboard</h1>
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
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">My Properties</h2>
            <p className="text-gray-600">Manage your property registrations</p>
          </div>
          <button onClick={() => onNavigate(Page.PROPERTY_REGISTRATION)} className="bg-brand-blue text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-2 hover:bg-blue-700 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Register New Property
          </button>
        </div>
        
        {userProperties.length === 0 ? (
          <div className="text-center bg-white p-12 rounded-lg border-2 border-dashed border-gray-300">
            <div className="mx-auto bg-gray-100 p-4 rounded-full w-20 h-20 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    {/* FIX: Corrected the broken SVG path data. */}
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
            </div>
            <h3 className="mt-4 text-xl font-medium text-gray-900">No Properties Yet</h3>
            <p className="mt-1 text-sm text-gray-500">Start by registering your first property on blockchain</p>
            <div className="mt-6">
              <button onClick={() => onNavigate(Page.PROPERTY_REGISTRATION)} className="bg-brand-blue text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-2 hover:bg-blue-700 transition-colors mx-auto">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Register Property
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {userProperties.map(prop => <PropertyCard key={prop.id} property={prop} onView={() => onViewProperty(prop)} />)}
          </div>
        )}
      </main>
    </div>
  );
};

const EyeIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
    <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
    <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.022 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
  </svg>
);


const PropertyCard: React.FC<{ property: Property, onView: () => void }> = ({ property, onView }) => {
    const statusClasses: { [key in PropertyStatus]: string } = {
        [PropertyStatus.PENDING]: 'bg-yellow-100 text-yellow-800',
        [PropertyStatus.VERIFIED]: 'bg-green-100 text-green-800',
        [PropertyStatus.REJECTED]: 'bg-red-100 text-red-800',
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition-shadow flex flex-col h-full">
            <div>
                <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-gray-800">{property.title}</h3>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusClasses[property.status]}`}>
                        {property.status}
                    </span>
                </div>
                <p className="text-gray-500 mb-4">{property.type} - <span className="font-semibold">{property.acquisitionType}</span></p>
                
                <div className="space-y-2 text-sm text-gray-700">
                    <p><span className="font-semibold">Survey No:</span> {property.surveyNumber}</p>
                    <p><span className="font-semibold">Khata No:</span> {property.khataNumber}</p>
                    <p><span className="font-semibold">Location:</span> <span className="font-bold">{property.location}</span></p>
                </div>

                {property.status === PropertyStatus.REJECTED && property.rejectionReason && (
                    <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
                        <p className="font-semibold text-sm text-red-800">Reason for Rejection:</p>
                        <p className="text-sm text-red-700 mt-1">{property.rejectionReason}</p>
                    </div>
                )}

                {property.blockchainHash && (
                    <div className="mt-4 pt-4 border-t border-gray-200 text-xs text-gray-500">
                        <p className="font-mono truncate"><span className="font-semibold">Blockchain Hash:</span> {property.blockchainHash}</p>
                        <p><span className="font-semibold">Block:</span> #{property.block}</p>
                    </div>
                )}
            </div>

            <div className="mt-auto pt-6">
                <button 
                    onClick={onView} 
                    className="w-full text-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors flex items-center justify-center gap-2"
                >
                    <EyeIcon />
                    View Details
                </button>
            </div>
        </div>
    );
}


export default LandOwnerDashboard;