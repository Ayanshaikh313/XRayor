// pages/hospitals.js or app/hospitals/page.js
import OSMHospitalLocator from '@/components/OSMHospitalLocator';
import Navbar from '@/components/Navbar';
export default function HospitalsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar/>  
      <OSMHospitalLocator />
    </div>
  );
}