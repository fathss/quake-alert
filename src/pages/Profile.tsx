import { useEffect, useState } from "react";
import axios from "axios";
import toast, { Toaster } from 'react-hot-toast';
import { LogIn } from "lucide-react";
import ProfileData from "../components/profile/ProfileData";
import ChangesBar from "../components/profile/ChangesBar";
import ProfileReachCenter from "../components/profile/ProfileReachCenter";
import ProfileNotificationParams from "../components/profile/ProfileNotifcationReach";
import ProfileLogout from "../components/profile/ProfileLogout";
import ProfileModal from "../components/ProfileModal";

interface ProfileDataType {
  fullName: string;
  email: string;
}

interface UserInformationResponse {
  lat: number;
  lng: number;
  radiusKm: number;
}

interface UpdateUserRequest {
  name: string;
  lat: number;
  lng: number;
  radiusKm: number;
}

interface SavedProfileSnapshot {
  profileData: ProfileDataType;
  location: {
    latitude: number;
    longitude: number;
  };
  radius: number;
}

const defaultLocation = {
  latitude: -6.2088,
  longitude: 106.8456,
};

const createProfileState = (fullName = "", email = "") => ({
  fullName,
  email,
});

export default function Profile() {
  // =================================================================
  // STATE OTENTIKASI
  // =================================================================
  const [isLoggedIn, setIsLoggedIn] = useState(false); 

  // =================================================================
  // STATE PROFILE
  // =================================================================
  const [profileData, setProfileData] = useState<ProfileDataType>(createProfileState());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'login' | 'register'>('register');
  const [radius, setRadius] = useState(250);
  const [magnitude, setMagnitude] = useState("4.0");
  const [channels, setChannels] = useState({
    email: true,
    web: false,
  });

  const [location, setLocation] = useState({
    latitude: defaultLocation.latitude, // Default Jakarta
    longitude: defaultLocation.longitude,
  });
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [savedSnapshot, setSavedSnapshot] = useState<SavedProfileSnapshot>({
    profileData: createProfileState(),
    location: defaultLocation,
    radius: 250,
  });

  const syncLoggedInUser = async (email: string, name?: string, lat?: number, lng?: number) => {
    const displayName = name?.trim() || localStorage.getItem('quake_user_name') || email.split('@')[0];

    localStorage.setItem('quake_user_name', displayName);
    localStorage.setItem('quake_user_email', email);

    if (typeof lat === 'number' && typeof lng === 'number') {
      localStorage.setItem('quake_user_lat', lat.toString());
      localStorage.setItem('quake_user_lng', lng.toString());
    }

    // Langsung masukkan displayName, tidak perlu dipecah lagi
    const syncedProfile = createProfileState(displayName, email); 

    setProfileData(syncedProfile);
    setSavedSnapshot({
      profileData: syncedProfile,
      location:
        typeof lat === 'number' && typeof lng === 'number'
          ? { latitude: lat, longitude: lng }
          : defaultLocation,
      radius: 250,
    });
    setIsLoggedIn(true);

    try {
      const response = await axios.get<UserInformationResponse>(`http://localhost:5100/api/users/${encodeURIComponent(email)}`);

      const syncedLocation = {
        latitude: response.data.lat,
        longitude: response.data.lng,
      };

      localStorage.setItem('quake_user_lat', String(syncedLocation.latitude));
      localStorage.setItem('quake_user_lng', String(syncedLocation.longitude));

      setLocation(syncedLocation);
      setRadius(response.data.radiusKm);
      setSavedSnapshot({
        profileData: syncedProfile,
        location: syncedLocation,
        radius: response.data.radiusKm,
      });
    } catch (error) {
      console.error('Gagal memuat data pengguna dari backend.', error);
      toast.error('Gagal memuat data pengguna dari backend.');
    }
  };

  useEffect(() => {
    const syncUserFromStorage = () => {
      const savedName = localStorage.getItem('quake_user_name');
      const savedEmail = localStorage.getItem('quake_user_email');

      if (savedEmail) {
        void syncLoggedInUser(savedEmail, savedName ?? undefined);
      }
    };

    syncUserFromStorage();
  }, []);

  // =================================================================
  // HANDLERS
  // =================================================================
  const handleSaveChanges = async () => {
    if (!isLoggedIn || !profileData.email) return;

    const payload: UpdateUserRequest = {
    name: profileData.fullName.trim(), // Sesuai dengan model User.Name di C#
    lat: location.latitude,
    lng: location.longitude,
    radiusKm: radius,
  };

    setIsSavingProfile(true);

    try {
      await axios.put(`http://localhost:5100/api/users/${encodeURIComponent(profileData.email)}`, payload);
      localStorage.setItem('quake_user_name', payload.name);
      localStorage.setItem('quake_user_email', profileData.email);
      localStorage.setItem('quake_user_lat', String(location.latitude));
      localStorage.setItem('quake_user_lng', String(location.longitude));

      setSavedSnapshot({
        profileData,
        location,
        radius,
      });
      toast.success("Perubahan berhasil disimpan.");
    } catch (error) {
      console.error('Gagal menyimpan perubahan profil.', error);
      toast.error('Gagal menyimpan perubahan.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleCancelChanges = () => {
    setProfileData(savedSnapshot.profileData);
    setLocation(savedSnapshot.location);
    setRadius(savedSnapshot.radius);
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
    localStorage.removeItem('quake_user_name');
    localStorage.removeItem('quake_user_email');
    localStorage.removeItem('quake_user_lat');
    localStorage.removeItem('quake_user_lng');
    toast.success("Berhasil Logout");
  };

  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-6 md:p-8 space-y-6 pt-4 md:pt-8 pb-24 md:pb-8">
      <Toaster position="top-right" reverseOrder={false} />
      <div className="mb-8 border-b border-slate-200 pb-6">
        <h1 className="text-2xl md:text-3xl font-black text-[#1C2434] tracking-tight">
          Profil & Setting
        </h1>
      </div>
      {/* ================================================================= */}
      {/* ZONA AKUN (Hanya muncul jika Login, jika tidak muncul Banner) */}
      {/* ================================================================= */}
      {isLoggedIn ? (
        <ProfileData
          fullName={profileData.fullName}
          email={profileData.email}
          onFullNameChange={(value) => setProfileData((prev) => ({ ...prev, fullName: value }))}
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
              onClick={() => {
                setModalMode('login');
                setIsModalOpen(true);
              }}  
              className="flex-1 sm:flex-none px-6 py-2.5 bg-[#1C2434] text-white font-bold rounded-xl shadow-sm hover:bg-[#2a364f] active:scale-95 transition-all"
            >
              Masuk
            </button>
            <button 
              onClick={() => {
                setModalMode('register');
                setIsModalOpen(true);
              }}
              className="flex-1 sm:flex-none px-6 py-2.5 bg-white hover:bg-gray-50 text-slate-700 font-bold rounded-xl transition-all border border-gray-200">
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
      
      {/* ================================================================= */}
      {/* MODAL LOGIN/REGISTER (Hanya muncul jika klik Masuk/Daftar) */}
      {/* ================================================================= */}
      <ProfileModal 
        key={`${modalMode}-${isModalOpen}`}
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        mode={modalMode}
        onVerified={(user) => {
          syncLoggedInUser(user.email, user.name, user.lat, user.lng);
          toast.success('Verifikasi Berhasil! Notifikasi aktif.');
        }}
      />

      <ChangesBar
        hasChanges={
          isLoggedIn && (
            profileData.fullName !== savedSnapshot.profileData.fullName ||
            profileData.email !== savedSnapshot.profileData.email ||
            location.latitude !== savedSnapshot.location.latitude ||
            location.longitude !== savedSnapshot.location.longitude ||
            radius !== savedSnapshot.radius
          )
        }
        isSaving={isSavingProfile}
        onSave={handleSaveChanges}
        onCancel={handleCancelChanges}
      />
    </div>
  );
}