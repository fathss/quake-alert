import { useState } from "react";
import toast, { Toaster } from 'react-hot-toast';
import { LogIn } from "lucide-react";
import ProfileData from "../components/profile/ProfileData";
import ProfileReachCenter from "../components/profile/ProfileReachCenter";
import ProfileNotificationParams from "../components/profile/ProfileNotifcationReach";
import ProfileLogout from "../components/profile/ProfileLogout";

interface ProfileDataType {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

const mockProfileData: ProfileDataType = {
  firstName: "Hendrik",
  lastName: "Kusuma",
  email: "h.kusuma@seismicguard.gov",
  password: "••••••••••",
};

export default function Profile() {
  // =================================================================
  // STATE OTENTIKASI
  // =================================================================
  const [isLoggedIn, setIsLoggedIn] = useState(false); 

  // =================================================================
  // STATE PROFILE
  // =================================================================
  const [profileData, setProfileData] = useState<ProfileDataType>(mockProfileData);
  const [radius, setRadius] = useState(250);
  const [magnitude, setMagnitude] = useState("4.0");
  const [channels, setChannels] = useState({
    email: true,
    web: true,
  });

  const [location, setLocation] = useState({
    latitude: -6.2088, // Default Jakarta
    longitude: 106.8456,
  });

  // =================================================================
  // HANDLERS
  // =================================================================
  const handleUpdateProfile = (data: {
    firstName: string;
    lastName: string;
  }) => {
    setProfileData({ ...profileData, ...data });
  };

  const handleRadiusChange = (value: number) => {
    setRadius(value);
  };

  const handleMagnitudeChange = (value: string) => {
    setMagnitude(value);
  };

  const handleChannelToggle = (channel: "email" | "web") => {
    setChannels({ ...channels, [channel]: !channels[channel] });
  };

  const handleUpdateLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Browser Anda tidak mendukung fitur GPS.");
      return;
    }

    // Munculkan toast loading yang tidak bisa hilang sampai proses selesai
    const toastId = toast.loading("Mencari lokasi satelit...");

    const options = {
      enableHighAccuracy: true,
      timeout: 10000, 
      maximumAge: 0, 
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setLocation({ latitude, longitude });
        
        // Ubah toast loading menjadi sukses!
        toast.success("Lokasi berhasil diperbarui!", { id: toastId });
      },
      (error) => {
        // Ubah toast loading menjadi error!
        switch (error.code) {
          case error.PERMISSION_DENIED:
            toast.error("Akses lokasi ditolak browser.", { id: toastId });
            break;
          case error.POSITION_UNAVAILABLE:
            toast.error("Sinyal GPS tidak tersedia.", { id: toastId });
            break;
          case error.TIMEOUT:
            toast.error("Waktu pencarian lokasi habis.", { id: toastId });
            break;
          default:
            toast.error("Gagal memuat lokasi.", { id: toastId });
        }
      },
      options
    );
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    alert("Berhasil Logout");
  };

  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-6 md:p-8 space-y-6 pt-4 md:pt-8 pb-24 md:pb-8">
      <Toaster position="top-right" reverseOrder={false} />
      {/* ================================================================= */}
      {/* ZONA AKUN (Hanya muncul jika Login, jika tidak muncul Banner) */}
      {/* ================================================================= */}
      {isLoggedIn ? (
        <ProfileData
          firstName={profileData.firstName}
          lastName={profileData.lastName}
          email={profileData.email}
          password={profileData.password}
          onUpdate={handleUpdateProfile}
        />
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl p-6 md:p-8 shadow-sm flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-4">
            <LogIn size={32} className="text-[#1C2434]" />
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-2">Simpan Preferensi Anda</h2>
          <p className="text-sm text-slate-500 mb-6 max-w-md">
            Masuk atau daftar untuk mendapatkan notifikasi gempa via Email, menyimpan histori lokasi, dan mengamankan pengaturan Anda.
          </p>
          <div className="flex gap-3 w-full sm:w-auto">
            <button 
              onClick={() => setIsLoggedIn(true)} 
              className="flex-1 sm:flex-none px-6 py-2.5 bg-[#1C2434] text-white font-bold rounded-xl shadow-sm hover:bg-[#2a364f] active:scale-95 transition-all"
            >
              Masuk
            </button>
            <button className="flex-1 sm:flex-none px-6 py-2.5 bg-white hover:bg-gray-50 text-slate-700 font-bold rounded-xl transition-all border border-gray-200">
              Daftar
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* ZONA PUBLIK (Bisa diakses siapa saja, dengan atau tanpa login) */}
      {/* ================================================================= */}
      <ProfileReachCenter
        latitude={location.latitude}
        longitude={location.longitude}
        radius={radius}
        onUpdateLocation={handleUpdateLocation}
      />

      <ProfileNotificationParams
        radius={radius}
        magnitude={magnitude}
        channels={channels}
        onRadiusChange={handleRadiusChange}
        onMagnitudeChange={handleMagnitudeChange}
        onChannelToggle={handleChannelToggle}
        isGuest={!isLoggedIn} 
      />

      {/* ================================================================= */}
      {/* ZONA LOGOUT (Hanya muncul jika sudah Login) */}
      {/* ================================================================= */}
      {isLoggedIn && <ProfileLogout onLogout={handleLogout} />}
      
    </div>
  );
}