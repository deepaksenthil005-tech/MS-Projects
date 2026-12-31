import React from "react";
import { User, Building2 } from "lucide-react";

export type ProfileTab = "personal" | "academy";

interface ProfileTabsProps {
  activeTab: ProfileTab;
  onTabChange: (tab: ProfileTab) => void;
}

export const ProfileTabs: React.FC<ProfileTabsProps> = ({
  activeTab,
  onTabChange,
}) => {
  return (
    <div className="flex border-b border-slate-200 gap-2 sm:gap-6 overflow-x-auto no-scrollbar">
      <button
        type="button"
        id="tab-personal"
        onClick={() => onTabChange("personal")}
        className={`flex items-center gap-2 py-3 px-2 border-b-2 text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
          activeTab === "personal"
            ? "border-indigo-600 text-indigo-600"
            : "border-transparent text-slate-500 hover:text-slate-900"
        }`}
      >
        <User className="w-4 h-4" />
        Personal Details
      </button>

      <button
        type="button"
        id="tab-academy"
        onClick={() => onTabChange("academy")}
        className={`flex items-center gap-2 py-3 px-2 border-b-2 text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
          activeTab === "academy"
            ? "border-indigo-600 text-indigo-600"
            : "border-transparent text-slate-500 hover:text-slate-900"
        }`}
      >
        <Building2 className="w-4 h-4" />
        Academy Details
      </button>

      {/* Security tab removed — password change lives at /change-password */}
    </div>
  );
};

export default ProfileTabs;
