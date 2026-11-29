// src/utils/reactSelectClassNames.js
export const customSelectClassNames = {
  control: ({ isFocused }) =>
    `bg-gray-900 text-white border ${
      isFocused ? "border-blue-500" : "border-gray-700"
    } rounded-md shadow-sm hover:border-gray-500 transition min-h-[42px] flex flex-wrap`,

  menu: () =>
    "bg-gray-900 text-white border border-gray-700 mt-1 rounded-md shadow-lg z-50",

  option: ({ isFocused, isSelected }) => {
    if (isSelected) {
      return "bg-blue-600 text-white px-4 py-2 text-sm cursor-pointer";
    }
    if (isFocused) {
      return "bg-gray-700 text-white px-4 py-2 text-sm cursor-pointer";
    }
    return "bg-gray-900 text-white px-4 py-2 text-sm cursor-pointer";
  },

  singleValue: () => "text-white text-sm",

  placeholder: () => "text-gray-400 text-sm",
  input: () => "text-white text-sm",

  multiValue: () =>
    "bg-gray-700 text-white rounded-md px-2 py-1 text-xs flex items-center gap-1 mr-1 mb-1",

  multiValueLabel: () => "text-white text-xs",

  multiValueRemove: () =>
    "text-red-400 hover:text-white hover:bg-red-500 rounded px-1 transition",

  noOptionsMessage: () => "text-gray-400 px-4 py-2 text-sm",
};
