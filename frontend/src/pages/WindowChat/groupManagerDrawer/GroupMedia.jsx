import { Link as LinkIcon, File, Image } from "lucide-react";

const GroupMedia = ({
  mediaItems,
  fileItems,
  linkItems,
  setActiveTab,
  activeTab,
  setMediaDrawerOpen,
  mediaDrawerOpen,
}) => {
  return (
    <>
      <section>
        <h3 className="text-sm font-semibold uppercase text-gray-400 mb-3">
          <Image size={16} className="inline mr-2" />
          Group Media
        </h3>

        <div className="bg-gray-800 p-4 rounded-lg space-y-2">
          <div className="grid grid-cols-3 gap-2">
            {mediaItems.slice(0, 3).map((src, index) => (
              <img
                key={index}
                src={src}
                alt={`Media ${index + 1}`}
                className="rounded-lg cursor-pointer hover:opacity-80 transition"
                onClick={() => {
                  setActiveTab("media");
                  setMediaDrawerOpen(true);
                }}
              />
            ))}
          </div>
          <button
            className="mt-3 w-full px-3 py-1 rounded bg-blue-600 text-sm text-white hover:bg-blue-700"
            onClick={() => {
              setMediaDrawerOpen(true);
              setActiveTab("media");
            }}
          >
            View All Media
          </button>
        </div>

        {mediaDrawerOpen && (
          <>
            <div
              className="fixed inset-0 bg-black bg-opacity-70 z-40"
              onClick={() => setMediaDrawerOpen(false)}
            ></div>

            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-70">
              <div
                className="bg-gray-900 rounded-lg shadow-lg p-6 w-[90vw] max-w-3xl"
                style={{ height: "100vh", overflowY: "auto", width: "100%" }}
              >
                <div className="flex justify-between items-center border-b border-gray-700 pb-2 mb-4">
                  <h4 className="text-lg font-semibold">Group Details</h4>
                  <button
                    onClick={() => setMediaDrawerOpen(false)}
                    className="text-gray-400 hover:text-white text-xl font-bold"
                  >
                    ✕
                  </button>
                </div>

                <div className="flex justify-around border-b border-gray-700 mb-4">
                  <button
                    onClick={() => setActiveTab("media")}
                    className={`flex items-center gap-1 px-4 py-2 ${
                      activeTab === "media"
                        ? "border-b-2 border-blue-500 text-blue-400"
                        : "text-gray-400"
                    }`}
                  >
                    <Image size={16} />
                    Media
                  </button>
                  <button
                    onClick={() => setActiveTab("links")}
                    className={`flex items-center gap-1 px-4 py-2 ${
                      activeTab === "links"
                        ? "border-b-2 border-blue-500 text-blue-400"
                        : "text-gray-400"
                    }`}
                  >
                    <LinkIcon size={16} />
                    Links
                  </button>
                  <button
                    onClick={() => setActiveTab("files")}
                    className={`flex items-center gap-1 px-4 py-2 ${
                      activeTab === "files"
                        ? "border-b-2 border-blue-500 text-blue-400"
                        : "text-gray-400"
                    }`}
                  >
                    <File size={16} />
                    Files
                  </button>
                </div>

                <div className="overflow-y-auto" style={{ maxHeight: "80vh" }}>
                  {activeTab === "media" && (
                    <div className="grid grid-cols-3 gap-2">
                      {mediaItems.map((src, index) => (
                        <img
                          key={index}
                          src={src}
                          alt={`Media ${index + 1}`}
                          className="rounded-lg"
                        />
                      ))}
                    </div>
                  )}

                  {activeTab === "links" && (
                    <ul className="space-y-2">
                      {linkItems.map((link, index) => (
                        <li
                          key={index}
                          className="flex justify-between items-center border-b border-gray-700 py-1"
                        >
                          <span>{link.title}</span>
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-400 text-sm hover:underline"
                          >
                            Visit
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}

                  {activeTab === "files" && (
                    <ul className="space-y-2">
                      {fileItems.map((file, index) => (
                        <li
                          key={index}
                          className="flex justify-between items-center border-b border-gray-700 py-1"
                        >
                          <span>{file.name}</span>
                          <span className="text-sm text-gray-400">{file.size}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </section>
    </>
  );
};

export default GroupMedia;
