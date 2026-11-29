import React, { useState } from "react";

const CompanyWorkflowBuilder = () => {
  const [workflowName, setWorkflowName] = useState("");
  const [steps, setSteps] = useState([
    { id: 1, name: "", approver: "", notifications: "" },
  ]);

  const handleStepChange = (id, field, value) => {
    setSteps((prev) =>
      prev.map((step) =>
        step.id === id ? { ...step, [field]: value } : step
      )
    );
  };

  const addStep = () => {
    setSteps((prev) => [
      ...prev,
      { id: prev.length + 1, name: "", approver: "", notifications: "" },
    ]);
  };

  const removeStep = (id) => {
    setSteps((prev) => prev.filter((step) => step.id !== id));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const workflowData = {
      workflowName,
      steps,
    };
    console.log("Workflow submitted:", workflowData);
    alert("Workflow saved! Check console for details.");
    // Here you can add API call to save the workflow on backend
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-gray-800 rounded shadow">
      <h2 className="text-2xl font-bold mb-6">Workflow Builder</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block font-semibold mb-1" htmlFor="workflowName">
            Workflow Name
          </label>
          <input
            id="workflowName"
            type="text"
            value={workflowName}
            onChange={(e) => setWorkflowName(e.target.value)}
            required
            className="w-full border border-gray-300 rounded p-2"
            placeholder="Enter workflow name"
          />
        </div>

        <div>
          <h3 className="font-semibold mb-2">Steps</h3>
          {steps.map((step, index) => (
            <div
              key={step.id}
              className="border p-4 rounded mb-4 bg-gray-900 relative"
            >
              <div className="mb-2">
                <label className="block mb-1 font-medium">Step Name</label>
                <input
                  type="text"
                  value={step.name}
                  onChange={(e) =>
                    handleStepChange(step.id, "name", e.target.value)
                  }
                  required
                  placeholder={`Step #${index + 1} name`}
                  className="w-full border border-gray-300 rounded p-2"
                />
              </div>
              <div className="mb-2">
                <label className="block mb-1 font-medium">Approver</label>
                <input
                  type="text"
                  value={step.approver}
                  onChange={(e) =>
                    handleStepChange(step.id, "approver", e.target.value)
                  }
                  placeholder="Enter approver name or role"
                  className="w-full border border-gray-300 rounded p-2"
                />
              </div>
              <div>
                <label className="block mb-1 font-medium">Notification Message</label>
                <input
                  type="text"
                  value={step.notifications}
                  onChange={(e) =>
                    handleStepChange(step.id, "notifications", e.target.value)
                  }
                  placeholder="E.g., Notify manager on approval"
                  className="w-full border border-gray-300 rounded p-2"
                />
              </div>

              {steps.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeStep(step.id)}
                  className="absolute top-2 right-2 text-red-600 font-bold hover:underline"
                >
                  Remove
                </button>
              )}
            </div>
          ))}

          <button
            type="button"
            onClick={addStep}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            + Add Step
          </button>
        </div>

        <button
          type="submit"
          className="bg-green-600 text-white px-6 py-3 rounded hover:bg-green-700"
        >
          Save Workflow
        </button>
      </form>
    </div>
  );
};

export default CompanyWorkflowBuilder;
