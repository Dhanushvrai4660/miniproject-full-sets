import React from 'react';
import { Role } from '../types';

interface LandingPageProps {
  onSelectRole: (role: Role) => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onSelectRole }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-white to-blue-50">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-800">Property Records</h1>
        <h2 className="text-5xl font-extrabold text-blue-600">Blockchain System</h2>
        <p className="mt-4 text-lg text-gray-600">Secure, Transparent, and Tamper-Proof Property Management</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl w-full px-4">
        <RoleCard
          icon={<UserIcon />}
          title="Land Owner"
          description="Register and manage your property records"
          buttonText="Continue as Land Owner"
          onClick={() => onSelectRole(Role.LAND_OWNER)}
        />
        <RoleCard
          icon={<ShieldIcon />}
          title="Verifier"
          description="Verify and approve property submissions"
          buttonText="Continue as Verifier"
          onClick={() => onSelectRole(Role.VERIFIER)}
        />
      </div>

      <div className="mt-16 text-center text-gray-500">
        <p className="flex items-center justify-center gap-2">
          <LockIcon />
          Powered by Blockchain Technology
        </p>
        <p className="text-sm mt-2">Every transaction is immutable and transparently recorded</p>
      </div>
    </div>
  );
};

interface RoleCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  buttonText: string;
  onClick: () => void;
}

const RoleCard: React.FC<RoleCardProps> = ({ icon, title, description, buttonText, onClick }) => (
  <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200 flex flex-col items-center text-center">
    <div className="bg-blue-100 p-4 rounded-full mb-4">
      {icon}
    </div>
    <h3 className="text-2xl font-semibold text-gray-800 mb-2">{title}</h3>
    <p className="text-gray-600 mb-6 h-12">{description}</p>
    <button
      onClick={onClick}
      className="w-full bg-brand-blue text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
    >
      {buttonText}
    </button>
  </div>
);


const UserIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
);

const ShieldIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
);

const LockIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
);


export default LandingPage;