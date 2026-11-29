export default function TestConnectionMessage({ result }) {
    return (
      <div
        className={`mt-3 p-3 rounded text-sm ${
          result.status === "success" ? "bg-green-600" : "bg-red-600"
        }`}
      >
        {result.message}
      </div>
    );
  }
  