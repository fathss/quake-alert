import { useState } from "react";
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
  const [profileData, setProfileData] =
    useState<ProfileDataType>(mockProfileData);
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
      alert("Browser Anda tidak mendukung fitur pelacakan lokasi.");
      return;
    }

    const options = {
      enableHighAccuracy: true,
      timeout: 15000, // Beri waktu 10 detik agar GPS benar-benar mengunci titik
      maximumAge: 0, // Jangan gunakan cache lokasi lama
    };

    navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        console.log(`Akurasi lokasi: ${accuracy} meter`); // Anda bisa cek tingkat akurasi di sini
        setLocation({ latitude, longitude });
      },
      (error) => {
        switch (error.code) {
          case error.PERMISSION_DENIED:
            alert("Akses lokasi ditolak. Harap izinkan GPS pada browser Anda.");
            break;
          case error.POSITION_UNAVAILABLE:
            alert("Informasi lokasi tidak tersedia.");
            break;
          case error.TIMEOUT:
            alert("Waktu permintaan lokasi habis (timeout).");
            break;
          default:
            alert("Terjadi kesalahan yang tidak diketahui saat memuat lokasi.");
        }
      },
      options,
    );
  };

  const handleLogout = () => {
    alert("Logout functionality to be implemented");
  };

  return (
    <div className="mx-auto max-w-7xl p-6 sm:p-8 space-y-6">
      <ProfileData
        firstName={profileData.firstName}
        lastName={profileData.lastName}
        email={profileData.email}
        password={profileData.password}
        onUpdate={handleUpdateProfile}
      />

      <ProfileReachCenter
        latitude={location.latitude}
        longitude={location.longitude}
        radius={radius} // Tambahkan baris ini
        onUpdateLocation={handleUpdateLocation}
      />

      <ProfileNotificationParams
        radius={radius}
        magnitude={magnitude}
        channels={channels}
        onRadiusChange={handleRadiusChange}
        onMagnitudeChange={handleMagnitudeChange}
        onChannelToggle={handleChannelToggle}
      />

      <ProfileLogout onLogout={handleLogout} />
    </div>
  );
}
