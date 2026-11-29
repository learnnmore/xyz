import React from "react";

const GroupInfo = () => {
  return (
    <section className="bg-gradient-to-br from-gray-900/70 to-gray-800/60 backdrop-blur-md p-6 rounded-2xl shadow-xl">
      <h3 className="text-sm font-semibold uppercase text-gray-400 mb-5">
        Group Info
      </h3>

      <div className="flex items-center gap-4">
        <img
          src="https://media.licdn.com/dms/image/v2/D5603AQExMQzZh5TZQA/profile-displayphoto-shrink_800_800/profile-displayphoto-shrink_800_800/0/1714241785466?e=1753920000&v=beta&t=wcS9Jo30Z2rDpv4Dqtk-CNqi7PtoctKxsA17xB8-euE"
          alt="Group"
          className="w-16 h-16 rounded-full border-2 border-gray-700 shadow-md hover:scale-105 transition-transform"
        />
        <div>
          <p className="text-gray-100 font-semibold text-base">Group Name</p>
          <button className="text-sm text-blue-400 hover:underline hover:text-blue-300 transition-colors mt-1">
            Edit
          </button>
        </div>
      </div>
    </section>
  );
};

export default GroupInfo;
