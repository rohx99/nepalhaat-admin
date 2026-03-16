import secureLocalStorage from "react-secure-storage";
import userLogo from "../assets/user.png";
import { useEffect, useState } from "react";

const Header = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = secureLocalStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(storedUser);
      } catch {
        setUser(null);
      }
    }
  }, []);

  return (
    <nav className="bg-[#f5eaff] px-4 py-2 flex items-center justify-end space-x-3">
      <img
        src={
          user?.profilePicture
            ? `${import.meta.env.VITE_IMG_URL}/${user.profilePicture.replace(
                /\\/g,
                "/"
              )}`
            : userLogo
        }
        alt="Profile"
        className="h-10 w-10 rounded-full object-cover"
      />
      <div className="text-[#632d90] flex flex-col items-end">
        <div className="font-bold text-base">{user?.name}</div>
        <div className="font-normal text-sm">{user?.email}</div>
      </div>
    </nav>
  );
};

export default Header;
