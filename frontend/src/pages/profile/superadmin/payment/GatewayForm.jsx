import { useState } from "react";
import TestConnectionMessage from "./TestConnectionMessage";

export default function GatewayForm({ gateway }) {
  const [mode, setMode] = useState("test");
  const [testResult, setTestResult] = useState(null);

  const handleTestConnection = () => {
    // Mock connection test
    setTestResult({
      status: "success",
      message: `${gateway} connected successfully in ${mode.toUpperCase()} mode.`,
    });
  };

  return (
    <div className="bg-gray-800 p-6 rounded-xl shadow-lg space-y-4">
      {/* Mode Toggle */}
      <div className="flex items-center justify-between">
        <label className="font-medium">Mode</label>
        <select
          className="bg-gray-700 text-white rounded px-3 py-1"
          value={mode}
          onChange={(e) => setMode(e.target.value)}
        >
          <option value="test">Test</option>
          <option value="live">Live</option>
        </select>
      </div>

      {/* API Keys */}
      <div className="space-y-3">
        <input
          className="w-full bg-gray-700 p-2 rounded text-sm"
          placeholder="Public / API Key"
        />
        <input
          className="w-full bg-gray-700 p-2 rounded text-sm"
          type="password"
          placeholder="Secret Key"
        />
      </div>

  
      {/* Webhook URL */}
      <div className="flex items-center justify-between">
        <span className="text-sm">https://yourdomain.com/webhook/{gateway.toLowerCase()}</span>
        <button className="text-blue-400 text-sm hover:underline">Copy</button>
      </div>

      {/* Status + Test */}
      <div className="flex justify-between items-center mt-4">
        <span className="text-green-400 text-sm">Connected ✅</span>
        <button
          className="bg-indigo-600 hover:bg-indigo-700 px-4 py-1 rounded text-white text-sm"
          onClick={handleTestConnection}
        >
          Test Connection
        </button>
      </div>

      {/* Test Result */}
      {testResult && <TestConnectionMessage result={testResult} />}
    </div>
  );
}
