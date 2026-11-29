import { X, UserPlus, Shield, Bell, Image, Trash } from "lucide-react";
import { useState } from "react";
import GroupInfo from "./GroupInfo";
import Members from "./Members";
import AdminControl from "./AdminControl";
import GroupMedia from "./GroupMedia";

export default function GroupManagerDrawer({ isOpen, onClose }) {
  const [mediaDrawerOpen, setMediaDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("media");

  const mediaItems = [
    "https://media.licdn.com/dms/image/v2/D5603AQExMQzZh5TZQA/profile-displayphoto-shrink_800_800/profile-displayphoto-shrink_800_800/0/1714241785466?e=1753920000&v=beta&t=wcS9Jo30Z2rDpv4Dqtk-CNqi7PtoctKxsA17xB8-euE",
    "https://media.licdn.com/dms/image/v2/D5603AQExMQzZh5TZQA/profile-displayphoto-shrink_800_800/profile-displayphoto-shrink_800_800/0/1714241785466?e=1753920000&v=beta&t=wcS9Jo30Z2rDpv4Dqtk-CNqi7PtoctKxsA17xB8-euE",
    "https://media.licdn.com/dms/image/v2/D5603AQExMQzZh5TZQA/profile-displayphoto-shrink_800_800/profile-displayphoto-shrink_800_800/0/1714241785466?e=1753920000&v=beta&t=wcS9Jo30Z2rDpv4Dqtk-CNqi7PtoctKxsA17xB8-euE",
    "https://media.licdn.com/dms/image/v2/D5603AQExMQzZh5TZQA/profile-displayphoto-shrink_800_800/profile-displayphoto-shrink_800_800/0/1714241785466?e=1753920000&v=beta&t=wcS9Jo30Z2rDpv4Dqtk-CNqi7PtoctKxsA17xB8-euE",
  ];

  const linkItems = [
    { title: "Google", url: "https://google.com" },
    { title: "YouTube", url: "https://youtube.com" },
    { title: "GitHub", url: "https://github.com" },
  ];

  const fileItems = [
    { name: "Document.pdf", size: "2 MB" },
    { name: "Report.docx", size: "1.5 MB" },
    { name: "Presentation.pptx", size: "4 MB" },
  ];

  return (
    <div
      className={`fixed top-0 left-0 h-full w-96 bg-gray-900 shadow-2xl transform ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      } transition-transform duration-300 ease-in-out z-50 border-r border-gray-700`}
    >
      <div className="flex items-center justify-between p-5 border-b border-gray-700 bg-gray-800">
        <h2 className="text-xl font-semibold text-gray-100 tracking-wide">
          Group Manager
        </h2>
        <button
          onClick={onClose}
          className="p-2 rounded-full hover:bg-gray-700 transition"
        >
          <X size={22} className="text-gray-300" />
        </button>
      </div>

      <div className="p-5 space-y-6 overflow-y-auto h-full scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-900">
        <GroupInfo />

        <div className="border-t border-gray-700"></div>

        <Members />

        <div className="border-t border-gray-700"></div>

        <AdminControl />

        <div className="border-t border-gray-700"></div>

        <div className="border-t border-gray-700"></div>

        <GroupMedia
          mediaItems={mediaItems}
          fileItems={fileItems}
          linkItems={linkItems}
          setActiveTab={setActiveTab}
          activeTab={activeTab}
          mediaDrawerOpen={mediaDrawerOpen}
          setMediaDrawerOpen={setMediaDrawerOpen}
        />

      

        <section>
          <h3 className="text-sm font-semibold uppercase text-red-500 mb-3">
            <Trash size={16} className="inline mr-2" />
            Danger Zone
          </h3>
          <button className="text-red-500 text-sm hover:underline">
            Delete Group
          </button>
        </section>
      </div>
    </div>
  );
}
