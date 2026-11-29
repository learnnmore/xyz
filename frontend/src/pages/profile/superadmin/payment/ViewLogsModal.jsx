export default function ViewLogsModal({ onClose }) {
    const logs = [
      { date: "2025-05-07", gateway: "Stripe", action: "Test Connection", status: "Success" },
      // more log entries
    ];
  
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-gray-800 p-6 rounded-lg text-white w-full max-w-2xl">
          <h2 className="text-lg font-bold mb-4">Integration Logs</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-400 border-b border-gray-700">
                <th className="text-left py-2">Date</th>
                <th className="text-left py-2">Gateway</th>
                <th className="text-left py-2">Action</th>
                <th className="text-left py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log, i) => (
                <tr key={i} className="border-b border-gray-700">
                  <td className="py-1">{log.date}</td>
                  <td>{log.gateway}</td>
                  <td>{log.action}</td>
                  <td className={`text-${log.status === "Success" ? "green" : "red"}-400`}>
                    {log.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="text-right mt-4">
            <button onClick={onClose} className="bg-gray-600 px-4 py-1 rounded">Close</button>
          </div>
        </div>
      </div>
    );
  }
  