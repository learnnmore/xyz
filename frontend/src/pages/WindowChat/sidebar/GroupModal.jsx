import { useEffect } from "react";
import { useState } from "react";
import axiosInstanceEmployee from "../../../components/ui/reusable/axiosInstanceEmployee";
import { ImagePlus } from "lucide-react";
import {
  notifyError,
  notifySuccess,
} from "../../../components/ui/reusable/toast";

const GroupModal = ({ showGroupModal, setShowGroupModal }) => {
  const [searchUserQuery, setSearchUserQuery] = useState("");
  const [allUsers, setAllUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [groupName, setGroupName] = useState("");
  const [groupDescription, setGroupDescription] = useState("");
  const [isCreateDisabled, setIsCreateDisabled] = useState(false);


  useEffect(() => {
    if (!searchUserQuery.trim()) {
      setAllUsers([]);
      return;
    }

    const timeout = setTimeout(() => {
      axiosInstanceEmployee
        .get(`/chat/search-user?search=${searchUserQuery}`, {
          withCredentials: true,
        })
        .then((res) => {
          if (res.data.success) {
            setAllUsers(res.data.emails);
          }
        })
        .catch((err) => {
          console.error(err.message);
        });
    }, 500);

    return () => clearTimeout(timeout);
  }, [searchUserQuery]);

  const handleUserSelect = (user) => {
    setSelectedUsers((prev) => {
      const exists = prev.find((u) => u.id === user.id);
      if (exists) {
        return prev.filter((u) => u.id !== user.id);
      } else {
        return [...prev, user];
      }
    });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarUrl(file);
    }
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim() || selectedUsers.length === 0) {
      notifyError("Group name and participants are required");
      return;
    }

    setIsCreateDisabled(true);

    try {
      const formData = new FormData();
      formData.append("name", groupName);
      formData.append("groupDescription", groupDescription);
      const participantsPayload = selectedUsers.map(({ id, model }) => ({
        id,
        model,
      }));
      formData.append("participants", JSON.stringify(participantsPayload));

      if (avatarUrl) formData.append("avatarUrl", avatarUrl);

      const { data } = await axiosInstanceEmployee.post(
        "/chat/create-group-conversation",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          withCredentials: true,
        }
      );

      if (data.success) {
        notifySuccess(data.message);
      }
    } catch (error) {
      const message = error?.response?.data?.message;
      console.error(message);
    } finally {
      setIsCreateDisabled(false);
    }
  };

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape") {
        setShowGroupModal(false);
      }
    }

    if (showGroupModal) {
      document.addEventListener("keydown", onKeyDown);
    }

    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [showGroupModal, setShowGroupModal]);

  return (
    <>
      {showGroupModal && (
        <div
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center"
          onClick={() => setShowGroupModal(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="group-modal-title"
        >
          <div
            className="bg-[#1f2937] text-white rounded-2xl shadow-2xl w-[500px] max-h-[90vh] overflow-y-auto p-6 transition-all duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="group-modal-title"
              className="text-xl font-bold mb-6 border-b pb-2"
            >
              Create a New Group
            </h2>

            <div className="flex flex-col items-center space-y-2">
              <label
                htmlFor="group-avatar"
                className="relative w-20 h-20 rounded-full overflow-hidden bg-gray-600 cursor-pointer hover:ring-2 ring-blue-500 transition"
              >
                {avatarUrl ? (
                  <img
                    src={URL.createObjectURL(avatarUrl)}
                    alt="Group Avatar"
                    className="object-cover w-full h-full"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300">
                    <ImagePlus className="w-6 h-6" />
                  </div>
                )}
                <input
                  id="group-avatar"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </label>
              <span className="text-xs mb-5 text-gray-400"></span>
            </div>

            <div className="space-y-4">
              <input
                type="text"
                placeholder="Enter group name"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-gray-700 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="Group Name"
                autoFocus
              />

              <textarea
                placeholder="Write a description..."
                value={groupDescription}
                onChange={(e) => setGroupDescription(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-gray-700 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="Group Description"
                rows={3}
              />

              <input
                type="text"
                placeholder="Search users..."
                value={searchUserQuery}
                onChange={(e) => setSearchUserQuery(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-gray-700 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="Search users"
              />

              <div className="max-h-48 thin-scrollbar overflow-y-auto border border-gray-600 rounded-md p-2 bg-gray-900">
                {allUsers?.length > 0 ? (
                  allUsers
                    .filter((user) =>
                      user.name
                        .toLowerCase()
                        .includes(searchUserQuery.toLowerCase())
                    )
                    .map((user) => {
                      const isSelected = selectedUsers.some(
                        (u) => u.id === user.id && u.model === user.model
                      );

                      return (
                        <div
                          key={user.id}
                          className={`flex items-center justify-between px-3 py-2 rounded cursor-pointer select-none transition ${
                            isSelected
                              ? "bg-blue-700 hover:bg-blue-800"
                              : "hover:bg-gray-700"
                          }`}
                          onClick={() => handleUserSelect(user)}
                          role="option"
                          aria-selected={isSelected}
                        >
                          <div className="flex items-center space-x-3">
                            {user.image?.url ? (
                              <img
                                src={user.image.url}
                                alt={user.name}
                                className="w-10 h-10 rounded-full object-cover"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-gray-600 flex items-center justify-center text-base uppercase font-semibold text-gray-300">
                                {user.name[0]}
                              </div>
                            )}
                            <div className="truncate max-w-[200px]">
                              <p className="text-sm font-semibold truncate">
                                {user.name}
                              </p>
                              <p className="text-xs text-gray-400 truncate">
                                {user.email}
                              </p>
                            </div>
                          </div>

                          <div
                            className={`relative w-10 h-5 flex-shrink-0 rounded-full transition duration-300 ease-in-out ${
                              isSelected ? "bg-blue-600" : "bg-gray-600"
                            }`}
                          >
                            <span
                              className={`absolute top-[2px] left-[2px] w-[14px] h-[14px] bg-white rounded-full shadow-md transform transition-transform ${
                                isSelected ? "translate-x-5" : "translate-x-0"
                              }`}
                            />
                          </div>
                        </div>
                      );
                    })
                ) : (
                  <div className="text-sm text-gray-400 text-center">
                    No users found
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-700">
                <button
                  onClick={() => setShowGroupModal(false)}
                  className="px-4 py-2 rounded-lg bg-gray-600 hover:bg-gray-700 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateGroup}
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    isCreateDisabled
                      ? "bg-blue-400 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700"
                  }`}
                  disabled={isCreateDisabled}
                >
                  Create Group
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default GroupModal;
