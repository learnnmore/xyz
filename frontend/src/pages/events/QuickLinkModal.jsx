import React, { useState, useEffect } from "react";

const QuickLinkModal = ({
  isOpen,
  onClose,
  onSave,
  editMode = false,
  quickLinks = [],
  selectedLink = null,
}) => {
  const [links, setLinks] = useState([]);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (isOpen && editMode && !selectedLink) {
      setLinks(quickLinks || []);
    }
  }, [isOpen, editMode, quickLinks, selectedLink]);

  useEffect(() => {
    if (isOpen && editMode && selectedLink) {
      setTitle(selectedLink.title || "");
      setUrl(selectedLink.url || "");
      setDescription(selectedLink.description || "");
    } else if (!selectedLink) {
      setTitle("");
      setUrl("");
      setDescription("");
    }
  }, [isOpen, editMode, selectedLink]);

  const handleSaveNew = () => {
    const newLink = { title, url, description };
    onSave(newLink);
    setTitle("");
    setUrl("");
    setDescription("");
  };

  const handleLinkChange = (index, field, value) => {
    const updated = [...links];
    updated[index][field] = value;
    setLinks(updated);
  };

  const handleRemoveLink = (index) => {
    const updated = [...links];
    updated.splice(index, 1);
    setLinks(updated);
  };

  const handleSaveEditedLinks = () => {
    onSave(links);
  };

  const handleSaveEditedSingleLink = () => {
    onSave({ title, url, description });
  };

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-900 rounded-lg shadow-lg p-6 w-[90%] max-w-xl text-white">
            <h2 className="text-lg font-bold mb-6">
              {editMode
                ? selectedLink
                  ? "Edit Quick Link"
                  : "Edit Quick Links"
                : "Add Quick Link"}
            </h2>

            {editMode ? (
              selectedLink ? (
                <>
                  <label className="block mb-1 text-sm font-medium">
                    Title:
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Leave Tracker"
                    className="w-full mb-4 p-2 rounded border border-gray-400"
                  />

                  <label className="block mb-1 text-sm font-medium">URL:</label>
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="/leave-tracker"
                    className="w-full mb-4 p-2 rounded border border-gray-400"
                  />

                  <label className="block mb-1 text-sm font-medium">
                    Description:
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Used to apply leaves"
                    rows="3"
                    className="w-full mb-6 p-2 rounded border border-gray-400"
                  ></textarea>
                </>
              ) : (
                // Editing linklist
                <>
                  {links.map((link, index) => (
                    <div key={index} className="mb-4 border-b pb-4">
                      <input
                        type="text"
                        value={link.title}
                        onChange={(e) =>
                          handleLinkChange(index, "title", e.target.value)
                        }
                        placeholder="Title"
                        className="w-full mb-2 p-2 rounded border border-gray-400"
                      />
                      <input
                        type="url"
                        value={link.url}
                        onChange={(e) =>
                          handleLinkChange(index, "url", e.target.value)
                        }
                        placeholder="URL"
                        className="w-full mb-2 p-2 rounded border border-gray-400"
                      />
                      <textarea
                        value={link.description}
                        onChange={(e) =>
                          handleLinkChange(index, "description", e.target.value)
                        }
                        placeholder="Description"
                        className="w-full mb-2 p-2 rounded border border-gray-400"
                      />
                      <button
                        className="text-red-400 text-sm hover:underline"
                        onClick={() => handleRemoveLink(index)}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </>
              )
            ) : (
              <>
                <label className="block mb-1 text-sm font-medium">Title:</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Leave Tracker"
                  className="w-full mb-4 p-2 rounded border border-gray-400"
                />

                <label className="block mb-1 text-sm font-medium">URL:</label>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="/leave-tracker"
                  className="w-full mb-4 p-2 rounded border border-gray-400"
                />

                <label className="block mb-1 text-sm font-medium">
                  Description:
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Used to apply leaves"
                  rows="3"
                  className="w-full mb-6 p-2 rounded border border-gray-400"
                ></textarea>
              </>
            )}

            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={() => {
                  onClose();
                }}
                className="px-4 py-2 bg-gray-300 text-gray-800 rounded"
              >
                Cancel
              </button>

              <button
                onClick={
                  editMode
                    ? selectedLink
                      ? handleSaveEditedSingleLink
                      : handleSaveEditedLinks
                    : handleSaveNew
                }
                className="px-4 py-2 bg-blue-600 text-white rounded"
                disabled={!editMode && (!title.trim() || !url.trim())}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default QuickLinkModal;
