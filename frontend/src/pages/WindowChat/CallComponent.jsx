import {
  useHMSActions,
  useHMSStore,
  selectPeers,
  selectVideoTrackByPeerID,
  selectAudioTrackByPeerID,
} from "@100mslive/hms-video-react";
import { useState } from "react";
import { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import socket from "../../utils/socket";
import { Mic, MicOff, PhoneOff, Volume2, VolumeX } from "lucide-react";

const PeerVideo = ({ peer }) => {
  const metadata = peer.metadata ? JSON.parse(peer.metadata) : {};
  const videoRef = useRef(null);
  const videoTrack = useHMSStore(selectVideoTrackByPeerID(peer.id));
  const audioRef = useRef(null);
  const audioTrack = useHMSStore(selectAudioTrackByPeerID(peer.id));

  useEffect(() => {
    if (audioTrack?.track && audioRef.current) {
      audioTrack.track.attach(audioRef.current);
      return () => {
        audioTrack.track.detach(audioRef.current);
      };
    }
  }, [audioTrack, peer.id]);

  useEffect(() => {
    if (videoTrack?.track && videoRef.current) {
      videoTrack.track.attach(videoRef.current);
      return () => {
        videoTrack.track.detach(videoRef.current);
      };
    }
  }, [videoTrack, peer.id]);

  const isVideoAvailable = !!videoTrack?.track;

  return (
    <div className="w-64 h-48 bg-black rounded-lg overflow-hidden flex items-center justify-center relative text-white">
      {isVideoAvailable ? (
        <video
          autoPlay
          playsInline
          muted={peer.isLocal}
          ref={videoRef}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="flex flex-col items-center justify-center">
          {metadata.profileImage ? (
            <img
              src={metadata.profileImage}
              alt={`${peer.name} profile`}
              className="w-16 h-16 rounded-full mb-2"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-gray-700 flex items-center justify-center mb-2 text-xl">
              {peer.name?.charAt(0)?.toUpperCase()}
            </div>
          )}
          <span className="text-sm">{peer.name}</span>
          <span className="text-xs text-gray-300">🎧 Audio Only</span>
        </div>
      )}
    </div>
  );
};

const CallComponent = ({
  setShowCallUI,
  setToken,
  callType,
  token,
  onCallEnd,
  receiver,
  callStartTime,
  callDuration,
}) => {
  const { id, name, profileImage } = useSelector(
    (state) => state?.employee?.profile || {}
  );

  const hmsActions = useHMSActions();

  const peers = useHMSStore(selectPeers);

  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);
  const [audioOutputDevices, setAudioOutputDevices] = useState([]);

  useEffect(() => {
    const fetchAudioOutputDevices = async () => {
      try {
        if (
          !navigator.mediaDevices ||
          !navigator.mediaDevices.enumerateDevices
        ) {
          console.warn("Browser does not support media device enumeration.");
          return;
        }

        const devices = await navigator.mediaDevices.enumerateDevices();
        const audioOutputs = devices.filter((d) => d.kind === "audiooutput");

        setAudioOutputDevices(audioOutputs);
      } catch (err) {
        console.error("Failed to enumerate audio devices:", err);
      }
    };

    fetchAudioOutputDevices();
  }, []);

  const handleToggleMute = async () => {
    try {
      if (
        !hmsActions ||
        typeof hmsActions.setLocalAudioEnabled !== "function"
      ) {
        console.error("hmsActions.setLocalAudioEnabled method not found.");
        return;
      }
      await hmsActions.setLocalAudioEnabled(isMuted);
      setIsMuted(!isMuted);
      console.info(`Audio ${isMuted ? "unmuted" : "muted"} successfully.`);
    } catch (error) {
      console.error("Failed to toggle mute:", error);
    }
  };

  const handleToggleSpeaker = async () => {
    try {
      const audioElements = document.querySelectorAll("audio");
      if (!audioElements.length) {
        console.warn("No audio elements found to switch output device.");
        return;
      }
      const supportsSetSinkId =
        typeof HTMLMediaElement.prototype.setSinkId === "function";
      if (!supportsSetSinkId) {
        console.warn(
          "Browser does not support audio output device selection (setSinkId)."
        );
        return;
      }
      const defaultDeviceId = "default";
      let targetDeviceId = defaultDeviceId;

      if (!isSpeakerOn) {
        const alternativeDevice = audioOutputDevices.find(
          (dev) => dev.deviceId !== defaultDeviceId
        );
        if (alternativeDevice) {
          targetDeviceId = alternativeDevice.deviceId;
        } else {
          console.info(
            "No alternative audio output device found; staying on default."
          );
        }
      }

      await Promise.all(
        Array.from(audioElements).map(async (audio) => {
          try {
            await audio.setSinkId(targetDeviceId);
          } catch (err) {
            console.warn(`Failed to set audio output device on element:`, err);
          }
        })
      );

      setIsSpeakerOn(!isSpeakerOn);
      console.info(
        `Speaker toggled ${
          !isSpeakerOn ? "ON" : "OFF"
        }. Using device id: ${targetDeviceId}`
      );
    } catch (error) {
      console.error("Failed to toggle speaker:", error);
    }
  };

  const handleEndCall = async () => {
    try {
      await hmsActions.leave();
    } catch (err) {
      console.error(err.message);
    }

    onCallEnd?.();

    socket.emit("call:hangup", {
      toUserId: receiver?.otherParticipant?.id,
      roomId: receiver?.roomId,
    });
  };

  useEffect(() => {
    const handleCallEnd = async () => {
      try {
        await hmsActions.leave();
      } catch (err) {
        console.error("Leave HMS error (receiver):", err);
      }

      onCallEnd?.();
    };

    socket.on("call:end", handleCallEnd);

    return () => {
      socket.off("call:end", handleCallEnd);
    };
  }, [hmsActions, onCallEnd]);

  useEffect(() => {
    const handleCallRejected = async ({ status, roomId }) => {
      if (status === "rejected") {
        console.log("Call rejected, cleaning up room", roomId);
        try {
          await hmsActions.leave();
        } catch (error) {
          console.error(error.message);
        }
        onCallEnd?.();
      }
    };

    socket.on("call:response", handleCallRejected);

    return () => {
      socket.off("call:response", handleCallRejected);
    };
  }, [hmsActions, onCallEnd]);

  useEffect(() => {
    if (!token || !name) return;

    const joinRoom = async () => {
      try {

        await hmsActions.join({
          userName: name,
          authToken: token,
          metadata: JSON.stringify({ profileImage, name, id }),
          settings: {
            isAudioMuted: false,
            isVideoMuted: callType === "audio",
          },
        });

        if (callType === "video") {
          await hmsActions.setLocalVideoEnabled(true);
          console.log("Local video enabled");
        }
      } catch (error) {
        console.error(error.message);
      }
    };

    joinRoom();
  }, [token, name, callType, hmsActions, profileImage, id]);

  function formatDuration(seconds) {
    let mins = Math.floor(seconds / 60);
    let secs = seconds % 60;
    return String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
  }

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-80 flex items-center justify-center">
      <div className="bg-[#1e1e1e] text-white rounded-2xl shadow-2xl w-[90%] max-w-md p-6 relative">
        <div className="flex flex-col items-center gap-4">
          {receiver?.otherParticipant?.image?.url ? (
            <img
              src={receiver.otherParticipant.image.url}
              alt={receiver.otherParticipant.name}
              className="w-24 h-24 rounded-full border-4 border-gray-700 shadow-md"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-gray-700 flex items-center justify-center text-4xl font-bold shadow-md">
              {receiver?.otherParticipant?.name?.charAt(0)?.toUpperCase()}
            </div>
          )}

          <div className="text-center">
            <h2 className="text-2xl font-semibold">
              {receiver?.otherParticipant?.name || "Unknown User"}
            </h2>
            <p className="text-gray-400 mt-1 text-sm">
              {callType === "audio"
                ? "📞 Audio Calling..."
                : "🎥 Video Calling..."}
            </p>
            {callStartTime && (
              <p className="text-green-400 mt-2 text-lg font-medium">
                ⏱ {formatDuration(callDuration)}
              </p>
            )}
          </div>
        </div>

        {callType === "video" && (
          <div className="mt-6 flex justify-center">
            <div className="w-full rounded-lg overflow-hidden border border-gray-600 shadow-sm">
              {peers.map((peer) => (
                <PeerVideo key={peer.id} peer={peer} />
              ))}
            </div>
          </div>
        )}

        {callType === "audio" && (
          <div className="mt-6 flex flex-col gap-3">
            {peers
              .filter((peer) => peer.id === receiver?.otherParticipant?.id)
              .map((peer) => (
                <PeerVideo key={peer.id} peer={peer} />
              ))}
          </div>
        )}

        <div className="flex justify-center mt-8 gap-6 items-center">
          <button
            onClick={handleToggleMute}
            className="w-12 h-12 flex items-center justify-center bg-gray-700 hover:bg-gray-600 rounded-full shadow transition"
          >
            {isMuted ? (
              <MicOff className="text-white w-5 h-5" />
            ) : (
              <Mic className="text-white w-5 h-5" />
            )}
          </button>

          <button
            onClick={handleEndCall}
            className="w-16 h-16 flex items-center justify-center bg-red-600 hover:bg-red-700 rounded-full shadow-lg transition"
          >
            <PhoneOff className="text-white w-6 h-6" />
          </button>

          <button
            onClick={handleToggleSpeaker}
            className="w-12 h-12 flex items-center justify-center bg-gray-700 hover:bg-gray-600 rounded-full shadow transition"
          >
            {isSpeakerOn ? (
              <Volume2 className="text-white w-5 h-5" />
            ) : (
              <VolumeX className="text-white w-5 h-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CallComponent;
