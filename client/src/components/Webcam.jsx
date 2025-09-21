import React, { useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';
import * as faceapi from 'face-api.js';
import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Webcam = forwardRef(({ enableAttendanceMarking = true, onToggleWebcam, onToggleMic }, ref) => {
  const videoRef = useRef();
  const canvasRef = useRef();
  const [labels, setLabels] = useState([]);
  const [isModelsLoaded, setIsModelsLoaded] = useState(false);
  const [webcamStatus, setWebcamStatus] = useState('Initializing webcam...'); // New state for status messages
  const [isWebcamOn, setIsWebcamOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const streamRef = useRef(null);

  useEffect(() => {
    async function startWebcam() {
      try {
        setWebcamStatus('Loading facial recognition models...');
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
          faceapi.nets.faceRecognitionNet.loadFromUri('/models'),
          faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
        ]);
        setIsModelsLoaded(true);
        setWebcamStatus('Models loaded. Starting video stream...');

        const video = videoRef.current;
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });

        streamRef.current = stream;
        video.srcObject = stream;
        setWebcamStatus('Video stream started. Detecting faces...');

        // Mute video by default for better user experience on load
        video.muted = true;

      } catch (error) {
        console.error('Error starting webcam or loading models:', error);
        setWebcamStatus('Error: Could not start webcam or load models. Please ensure camera access and correct model paths. ' + error.message);
        toast.error('Camera access denied or models failed to load. Please check permissions.', { autoClose: 5000 });
      }
    }
    startWebcam();
  }, []);

  useEffect(() => {
    async function recognizeFaces() {
      if (!isModelsLoaded) return; // Wait until models are loaded

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const displaySize = { width: video.width, height: video.height };
      faceapi.matchDimensions(canvas, displaySize);

      // Only load face data and run detection if attendance marking is enabled
      if (enableAttendanceMarking) {
        let labeledFaceDescriptors = [];
        try {
          setWebcamStatus('Fetching registered face data...');
          labeledFaceDescriptors = await getLabeledFaceDescriptions();
          if (labeledFaceDescriptors.length === 0) {
            setWebcamStatus('No registered faces found. Please register users first.');
          } else {
            setWebcamStatus('Registered face data loaded. Beginning detection...');
          }
        } catch (error) {
          console.error('Error fetching labeled face descriptions:', error);
          setWebcamStatus('Error loading face data. Check server connection. ' + error.message);
          toast.error('Failed to load registered faces. Server might be down.', { autoClose: 5000 });
          return;
        }

        const faceMatcher = new faceapi.FaceMatcher(labeledFaceDescriptors);

        video.addEventListener('play', () => {
          let lastAttendanceMarkedTime = 0;

          const intervalId = setInterval(async () => {
            const currentTime = new Date().getTime();
            // Debounce attendance marking to prevent spamming the API
            if (currentTime - lastAttendanceMarkedTime < 3000) { // 3-second debounce
              return;
            }

            const detections = await faceapi
              .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
              .withFaceLandmarks()
              .withFaceDescriptors();

            const resizedDetections = faceapi.resizeResults(
              detections,
              displaySize
            );

            // Clear canvas before drawing new detections
            canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);

            if (resizedDetections.length === 0) {
              setWebcamStatus('No face detected.');
            } else {
              setWebcamStatus('Face detected. Recognizing...');
            }

            resizedDetections.forEach(async (detection) => {
              const result = faceMatcher.findBestMatch(detection.descriptor);
              const box = detection.detection.box;

              const labelToDisplay = result.label === 'unknown' ? 'Unknown Person' : result.label;
              const drawBox = new faceapi.draw.DrawBox(
                {
                  x: box.x,
                  y: box.y,
                  width: box.width,
                  height: box.height,
                },
                {
                  label: labelToDisplay,
                  lineWidth: 2,
                  boxColor: result.label === 'unknown' ? 'red' : 'green'
                }
              );
              drawBox.draw(canvas);

              // This original canvas style update is redundant if the parent handles centering.
              // Keeping it but noting its potential irrelevance in a structured layout.
              canvas.style.position = 'absolute';
              canvas.style.top = `${video.offsetTop + box.y}px`; // Adjust relative to video's position
              canvas.style.left = `${video.offsetLeft + box.x}px`; // Adjust relative to video's position


              if (result.label !== 'unknown' && result.distance < 0.6) { // Added distance threshold for better accuracy
                setWebcamStatus(`Recognized: ${result.label}. Marking attendance...`);
                try {
                  const response = await axios.post('http://localhost:8000/markAttendance', {
                    name: result.label,
                  });

                  lastAttendanceMarkedTime = new Date().getTime(); // Update timestamp immediately after successful call
                  
                  toast.success(response.data.message, { autoClose: 3000, position: toast.POSITION.TOP_CENTER });
                  setWebcamStatus(`Attendance marked for ${result.label}!`);

                } catch (error) {
                  console.error('Failed to mark attendance:', error);
                  const errorMessage = error.response?.data?.message || 'Failed to mark attendance. Server error.';
                  toast.error(errorMessage, { autoClose: 3000, position: toast.POSITION.TOP_CENTER });
                  setWebcamStatus(`Error marking attendance for ${result.label}.`);
                }
              } else if (result.label === 'unknown') {
                setWebcamStatus('Unknown person detected. Please register.');
              }
            });
          }, 300); // Run detection every 300ms to improve performance

          // Cleanup interval on component unmount or video pause
          return () => clearInterval(intervalId);
        });
      } else {
        // If attendance marking is disabled, set a simple status
        setWebcamStatus('Video stream started.');
        video.addEventListener('play', () => {
          // Clear canvas
          canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
        });
      }
    }
    // Only run recognizeFaces when models are loaded
    if (isModelsLoaded) {
      recognizeFaces();
    }
  }, [isModelsLoaded, enableAttendanceMarking]); // Dependency on isModelsLoaded and enableAttendanceMarking

  const toggleWebcam = () => {
    if (streamRef.current) {
      const videoTracks = streamRef.current.getVideoTracks();
      videoTracks.forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsWebcamOn(!isWebcamOn);
      if (onToggleWebcam) onToggleWebcam(!isWebcamOn);
    }
  };

  const toggleMic = () => {
    if (streamRef.current) {
      const audioTracks = streamRef.current.getAudioTracks();
      audioTracks.forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsMicOn(!isMicOn);
      if (onToggleMic) onToggleMic(!isMicOn);
    }
  };

  useImperativeHandle(ref, () => ({
    toggleWebcam,
    toggleMic
  }));

  async function fetchStudentNames() {
    try {
      const response = await axios.get('http://localhost:8000/getAllStudentNames');
      return response.data.studentNames;
    } catch (error) {
      console.error('Failed to fetch student names:', error);
      toast.error('Failed to load registered student names. Check server connection.', { autoClose: 5000 });
      return [];
    }
  }

  async function getLabeledFaceDescriptions() {
    const fetchedLabels = await fetchStudentNames();
    setLabels(fetchedLabels); // Update labels state

    const labeledFaceDescriptors = [];

    await Promise.all(
      fetchedLabels.map(async (label) => {
        try {
          // Fetch 2 images per label as per your original logic
          const response = await axios.get(`http://localhost:8000/getCloudinaryImages/${label}/2`);
          const imageUrls = response.data.images;
          
          if (!Array.isArray(imageUrls) || imageUrls.length === 0) {
            console.warn(`No images found for label: ${label}. Skipping.`);
            return;
          }

          const descriptorsForLabel = [];
          for (const imgUrl of imageUrls) {
            try {
              const img = await faceapi.fetchImage(imgUrl);
              const detection = await faceapi
                .detectSingleFace(img)
                .withFaceLandmarks()
                .withFaceDescriptor();

              if (detection && detection.descriptor) {
                descriptorsForLabel.push(detection.descriptor);
              } else {
                console.warn(`No face detected in image: ${imgUrl} for label: ${label}`);
              }
            } catch (imgError) {
              console.error(`Error processing image ${imgUrl} for label ${label}:`, imgError);
            }
          }

          if (descriptorsForLabel.length > 0) {
            labeledFaceDescriptors.push(
              new faceapi.LabeledFaceDescriptors(label, descriptorsForLabel)
            );
          } else {
            console.warn(`No valid face descriptors generated for label: ${label}.`);
          }
        } catch (labelError) {
          console.error(`Error fetching or processing data for label ${label}:`, labelError);
        }
      })
    );
    return labeledFaceDescriptors;
  }

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center bg-black rounded-lg overflow-hidden">
      {/* Video element and Canvas for drawing detections */}
      <video ref={videoRef} width="600" height="450" autoPlay playsInline className="rounded-lg" />
      <canvas
        ref={canvasRef}
        width="600"
        height="450"
        className="absolute top-0 left-0"
        style={{ pointerEvents: 'none' }} // Prevents canvas from interfering with video events
      />

      {/* Status Overlay for user feedback */}
      <div className="absolute bottom-0 w-full bg-gradient-to-t from-black to-transparent py-4 text-center text-white text-sm">
        <p className="font-semibold">{webcamStatus}</p>
        {!isModelsLoaded && (
            <p className="text-xs text-gray-300 animate-pulse">
                Please wait while models load... This may take a moment.
            </p>
        )}
      </div>
    </div>
  );
}
);

export default Webcam;