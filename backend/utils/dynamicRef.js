// Utility function to get the correct model reference based on user role
export const getModelByRole = (role) => {
  const roleModelMap = {
    'Admin': 'Admin',
    'Manager': 'Manager', 
    'Onboarding': 'Onboarding'
  };
  
  return roleModelMap[role] || 'Manager'; // Default to Manager if role not found
};

// Function to populate dynamic references
export const populateDynamicRefs = (doc, role) => {
  const modelName = getModelByRole(role);
  return doc.populate({
    path: 'userId',
    select: 'jobInfo.name profileImage',
    model: modelName
  });
};

// Function to validate ObjectId and convert to proper reference
export const validateAndConvertRef = (id, role) => {
  if (!id || !require('mongoose').Types.ObjectId.isValid(id)) {
    return null;
  }
  
  return {
    id: id,
    model: getModelByRole(role)
  };
}; 