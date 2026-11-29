import React from "react";
import { UserPlus } from "lucide-react";

const Members = () => {
  const members = ["User 1", "User 2"]; 

  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold uppercase text-gray-400 flex items-center">
          <UserPlus size={16} className="mr-2" />
          Members
        </h3>
        <button className="text-xs text-blue-500 hover:underline" aria-label="Add Member">
          + Add Member
        </button>
      </div>

      <ul className="space-y-3">
        {members.map((member, index) => (
          <li key={index} className="flex justify-between items-center text-gray-200">
            <span>{member}</span>
            <button
              className="text-red-400 text-sm hover:underline"
              aria-label={`Remove ${member}`}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Members;
