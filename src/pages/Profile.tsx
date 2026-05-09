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
    // TODO: Implement location update logic
    alert("Update location functionality to be implemented");
  };

  const handleLogout = () => {
    // TODO: Implement logout logic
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
        latitude={-6.2088}
        longitude={106.8456}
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
