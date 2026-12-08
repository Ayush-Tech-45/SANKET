import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  Check,
  FileAudio,
  ImagePlus,
  Loader2,
  MapPin,
  Mic,
  Paperclip,
  RotateCcw,
  Square,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import type {
  AudioEvidenceInput,
  ComposerPayload,
  ImageEvidenceInput,
  IncidentCategory,
  SupportedLanguage,
  VideoEvidenceInput,
  VideoSampledFrame,
} from '../types/sanket';
import {
  INCIDENT_CATEGORIES,
  detectLanguageFromText,
  formatDuration,
  getLanguageOption,
  getUiLabels,
  isRtlLanguage,
  validateComposerInput,
} from '../utils/incidentLogic';
import { SAMPLE_COMPOSER_SCENARIOS } from '../data/seedData';
import { LanguageSelector } from './LanguageSelector';

interface MultimodalComposerProps {
  interfaceLanguage: SupportedLanguage;
  defaultOutputLanguage: SupportedLanguage;
  autoDetectDefault: boolean;
  defaultLocation?: string;
  locationDraft?: string;
  onConsumeLocationDraft?: () => void;
  isSubmitting: boolean;
  apiError?: { message: string; pendingPayload: ComposerPayload } | null;
  onRunSimulationFallback?: (payload: ComposerPayload) => void;
  onDismissApiError?: () => void;
  onSubmit: (payload: ComposerPayload) => void;
  onNotify: (type: 'info' | 'success' | 'warning' | 'error', message: string) => void;
}

const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const MAX_VIDEO_INLINE_BYTES = 6 * 1024 * 1024;
const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
const MAX_AUDIO_BYTES = 20 * 1024 * 1024;
const MAX_INLINE_AI_BYTES = 3.5 * 1024 * 1024;
const MAX_INLINE_AUDIO_BYTES = 4.5 * 1024 * 1024;

function inferMimeFromExtension(name: string, kind: 'image' | 'audio' | 'video'): string {
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  if (kind === 'image') {
    if (ext === 'png') return 'image/png';
    if (ext === 'webp') return 'image/webp';
    if (ext === 'gif') return 'image/gif';
    if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
    return '';
  }
  if (kind === 'audio') {
    if (ext === 'mp3') return 'audio/mpeg';
    if (ext === 'wav') return 'audio/wav';
    if (ext === 'm4a') return 'audio/mp4';
    if (ext === 'ogg') return 'audio/ogg';
    if (ext === 'webm') return 'audio/webm';
    if (ext === 'aac') return 'audio/aac';
    if (ext === 'flac') return 'audio/flac';
    return '';
  }
  if (ext === 'mp4') return 'video/mp4';
  if (ext === 'webm') return 'video/webm';
  if (ext === 'mov') return 'video/quicktime';
  return '';
}

function readBlobAsBase64(blob: Blob, maxBytes: number): Promise<string | undefined> {
  return new Promise((resolve) => {
    if (blob.size > maxBytes) {
      resolve(undefined);
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : undefined;
      resolve(base64);
    };
    reader.onerror = () => resolve(undefined);
    reader.readAsDataURL(blob);
  });
}

async function extractVideoFramesAndDuration(
  objectUrl: string,
  fallbackDurationSec?: number,
): Promise<{ durationSec: number; sampledFrames: VideoSampledFrame[] }> {
  return new Promise((resolve) => {
    const videoEl = document.createElement('video');
    videoEl.muted = true;
    videoEl.playsInline = true;
    videoEl.preload = 'auto';

    let finished = false;
    const finish = (durationSec: number, sampledFrames: VideoSampledFrame[]) => {
      if (finished) return;
      finished = true;
      window.clearTimeout(timer);
      videoEl.removeAttribute('src');
      videoEl.load();
      resolve({ durationSec, sampledFrames });
    };

    const timer = window.setTimeout(() => {
      finish(Math.max(1, Math.round(fallbackDurationSec ?? 12)), []);
    }, 6000);

    videoEl.onerror = () => {
      finish(Math.max(1, Math.round(fallbackDurationSec ?? 12)), []);
    };

    videoEl.onloadedmetadata = async () => {
      const rawDur =
        Number.isFinite(videoEl.duration) && videoEl.duration > 0
          ? videoEl.duration
          : fallbackDurationSec ?? 12;
      const durationSec = Math.max(1, Math.round(rawDur));

      const fractions = rawDur >= 4 ? [0.15, 0.4, 0.65, 0.85] : [0.2, 0.7];
      const sampledFrames: VideoSampledFrame[] = [];

      const captureAt = (sec: number): Promise<VideoSampledFrame | null> =>
        new Promise((resFrame) => {
          const onSeeked = () => {
            videoEl.removeEventListener('seeked', onSeeked);
            try {
              const vw = videoEl.videoWidth || 640;
              const vh = videoEl.videoHeight || 360;
              const scale = Math.min(1, 640 / vw);
              const canvas = document.createElement('canvas');
              canvas.width = Math.max(1, Math.round(vw * scale));
              canvas.height = Math.max(1, Math.round(vh * scale));
              const ctx = canvas.getContext('2d');
              if (!ctx) {
                resFrame(null);
                return;
              }
              ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
              const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
              const base64Data = dataUrl.includes(',') ? dataUrl.split(',')[1] : '';
              if (!base64Data) {
                resFrame(null);
                return;
              }
              resFrame({
                timestampSec: Math.max(0, Math.round(sec)),
                mimeType: 'image/jpeg',
                base64Data,
              });
            } catch {
              resFrame(null);
            }
          };

          const seekTimeout = window.setTimeout(() => {
            videoEl.removeEventListener('seeked', onSeeked);
            resFrame(null);
          }, 1500);

          videoEl.addEventListener(
            'seeked',
            () => {
              window.clearTimeout(seekTimeout);
              onSeeked();
            },
            { once: true },
          );
          try {
            videoEl.currentTime = Math.min(Math.max(0, sec), Math.max(0.1, rawDur - 0.1));
          } catch {
            window.clearTimeout(seekTimeout);
            resFrame(null);
          }
        });

      for (const frac of fractions) {
        const frame = await captureAt(rawDur * frac);
        if (frame) sampledFrames.push(frame);
      }

      finish(durationSec, sampledFrames);
    };

    videoEl.src = objectUrl;
  });
}

export function MultimodalComposer({
  interfaceLanguage,
  defaultOutputLanguage,
  autoDetectDefault,
  defaultLocation = '',
  locationDraft = '',
  onConsumeLocationDraft,
  isSubmitting,
  apiError,
  onRunSimulationFallback,
  onDismissApiError,
  onSubmit,
  onNotify,
}: MultimodalComposerProps) {
  const [activeSampleId, setActiveSampleId] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [location, setLocation] = useState(locationDraft || defaultLocation);
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | undefined>(
    undefined,
  );
  const [category, setCategory] = useState<IncidentCategory>('flooding');
  const [preferredLanguage, setPreferredLanguage] =
    useState<SupportedLanguage>(defaultOutputLanguage);
  const [autoDetectLanguage, setAutoDetectLanguage] = useState(autoDetectDefault);

  // Audio state
  const [audio, setAudio] = useState<AudioEvidenceInput | null>(null);
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [audioRecordSeconds, setAudioRecordSeconds] = useState(0);
  const [audioError, setAudioError] = useState('');
  const audioRecorderRef = useRef<MediaRecorder | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<BlobPart[]>([]);
  const audioTimerRef = useRef<number | null>(null);

  // Image state
  const [images, setImages] = useState<ImageEvidenceInput[]>([]);
  const [imageError, setImageError] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);

  // Video state
  const [video, setVideo] = useState<VideoEvidenceInput | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isRecordingVideo, setIsRecordingVideo] = useState(false);
  const [isProcessingVideo, setIsProcessingVideo] = useState(false);
  const [videoRecordSeconds, setVideoRecordSeconds] = useState(0);
  const [videoError, setVideoError] = useState('');
  const liveVideoRef = useRef<HTMLVideoElement | null>(null);
  const videoStreamRef = useRef<MediaStream | null>(null);
  const videoRecorderRef = useRef<MediaRecorder | null>(null);
  const videoChunksRef = useRef<BlobPart[]>([]);
  const videoTimerRef = useRef<number | null>(null);

  // Track unsubmitted blob URLs for clean revocation without breaking submitted report history
  const activeSampleRef = useRef<string | null>(null);
  const submittedUrlsRef = useRef<Set<string>>(new Set());

  // Location & Validation state
  const [isLocating, setIsLocating] = useState(false);
  const [validationError, setValidationError] = useState('');

  const detectedLang = detectLanguageFromText(text);
  const detectedLangOption = getLanguageOption(detectedLang);
  const preferredLangOption = getLanguageOption(preferredLanguage);
  const labels = getUiLabels(interfaceLanguage);
  const isTextRtl = isRtlLanguage(detectedLang) || isRtlLanguage(preferredLanguage);

  const safeRevokeBlobUrl = (url?: string) => {
    if (url && url.startsWith('blob:') && !submittedUrlsRef.current.has(url)) {
      URL.revokeObjectURL(url);
    }
  };

  useEffect(() => {
    setPreferredLanguage(defaultOutputLanguage);
  }, [defaultOutputLanguage]);

  useEffect(() => {
    if (locationDraft) {
      setLocation(locationDraft);
      onConsumeLocationDraft?.();
    }
  }, [locationDraft, onConsumeLocationDraft]);

  useEffect(() => {
    if (defaultLocation && !location && !locationDraft) {
      setLocation(defaultLocation);
    }
  }, [defaultLocation, location, locationDraft]);

  useEffect(() => {
    return () => {
      if (audioTimerRef.current) window.clearInterval(audioTimerRef.current);
      if (videoTimerRef.current) window.clearInterval(videoTimerRef.current);
      audioStreamRef.current?.getTracks().forEach((t) => t.stop());
      videoStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const stopAudioStream = () => {
    if (audioTimerRef.current) {
      window.clearInterval(audioTimerRef.current);
      audioTimerRef.current = null;
    }
    audioStreamRef.current?.getTracks().forEach((t) => t.stop());
    audioStreamRef.current = null;
  };

  const stopVideoStream = () => {
    if (videoTimerRef.current) {
      window.clearInterval(videoTimerRef.current);
      videoTimerRef.current = null;
    }
    videoStreamRef.current?.getTracks().forEach((t) => t.stop());
    videoStreamRef.current = null;
    setIsCameraOpen(false);
    setIsRecordingVideo(false);
  };

  const handleStartVoiceRecording = async () => {
    setAudioError('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setAudioError(
        'Microphone recording is not supported in this browser. Upload an audio file or attach a sample clip.',
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStreamRef.current = stream;
      audioChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      audioRecorderRef.current = recorder;

      let seconds = 0;
      setAudioRecordSeconds(0);
      setIsRecordingAudio(true);

      audioTimerRef.current = window.setInterval(() => {
        seconds += 1;
        setAudioRecordSeconds(seconds);
      }, 1000);

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        const base64Data = await readBlobAsBase64(blob, MAX_INLINE_AUDIO_BYTES);
        setAudio((prev) => {
          safeRevokeBlobUrl(prev?.url);
          return {
            name: `voice-note-${Date.now()}.webm`,
            durationSec: Math.max(1, seconds),
            url,
            mimeType,
            source: 'recorded',
            base64Data,
            inlineLimitExceeded: !base64Data && blob.size > MAX_INLINE_AUDIO_BYTES,
          };
        });
        setIsRecordingAudio(false);
        stopAudioStream();
        onNotify('success', 'Voice recording attached to report.');
      };

      recorder.start();
    } catch {
      stopAudioStream();
      setIsRecordingAudio(false);
      setAudioError(
        'Microphone permission was denied or no microphone is connected. Upload an audio file or attach a sample clip.',
      );
    }
  };

  const handleStopVoiceRecording = () => {
    if (audioRecorderRef.current && audioRecorderRef.current.state !== 'inactive') {
      audioRecorderRef.current.stop();
    }
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setAudioError('');
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const effectiveMime = file.type || inferMimeFromExtension(file.name, 'audio');
    if (!effectiveMime.startsWith('audio/')) {
      setAudioError('Please select a valid audio file (MP3, WAV, M4A, OGG, or WebM).');
      return;
    }
    if (file.size > MAX_AUDIO_BYTES) {
      setAudioError('Audio file exceeds the 20 MB upload limit.');
      return;
    }

    const url = URL.createObjectURL(file);
    const base64Data = await readBlobAsBase64(file, MAX_INLINE_AUDIO_BYTES);
    const inlineLimitExceeded = !base64Data && file.size > MAX_INLINE_AUDIO_BYTES;

    const attachUploadedAudio = (durationSec: number) => {
      setAudio((prev) => {
        safeRevokeBlobUrl(prev?.url);
        return {
          name: file.name,
          durationSec: Math.max(1, durationSec),
          url,
          mimeType: effectiveMime,
          source: 'uploaded',
          base64Data,
          inlineLimitExceeded,
        };
      });
    };

    const probe = document.createElement('audio');
    probe.src = url;
    probe.onloadedmetadata = () => {
      const durationSec = Number.isFinite(probe.duration) ? Math.round(probe.duration) : 15;
      attachUploadedAudio(durationSec);
      onNotify(
        inlineLimitExceeded ? 'warning' : 'success',
        inlineLimitExceeded
          ? `Audio "${file.name}" attached (exceeds 4.5 MB live AI inline transfer limit).`
          : `Audio "${file.name}" attached.`,
      );
    };
    probe.onerror = () => {
      attachUploadedAudio(15);
    };
  };

  const processImageFiles = async (fileList: FileList | File[]) => {
    setImageError('');
    const incoming = Array.from(fileList);
    const accepted: ImageEvidenceInput[] = [];
    const errors: string[] = [];

    for (const file of incoming) {
      const effectiveMime = file.type || inferMimeFromExtension(file.name, 'image');
      if (!effectiveMime.startsWith('image/')) {
        const msg = `Skipped "${file.name}" — only image files (JPEG, PNG, WebP, GIF) are supported.`;
        errors.push(msg);
        onNotify('warning', msg);
        continue;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        const msg = `"${file.name}" exceeds the 15 MB image limit.`;
        errors.push(msg);
        onNotify('warning', msg);
        continue;
      }
      const url = URL.createObjectURL(file);
      const base64Data = await readBlobAsBase64(file, MAX_INLINE_AI_BYTES);
      const inlineLimitExceeded = !base64Data && file.size > MAX_INLINE_AI_BYTES;
      accepted.push({
        id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        sizeBytes: file.size,
        url,
        mimeType: effectiveMime,
        base64Data,
        inlineLimitExceeded,
      });
    }

    if (errors.length > 0) {
      setImageError(errors[0]);
    }

    if (accepted.length > 0) {
      setImages((prev) => [...prev, ...accepted]);
      const oversizedAi = accepted.filter((i) => i.inlineLimitExceeded).length;
      if (oversizedAi > 0) {
        onNotify(
          'warning',
          `Added ${accepted.length} image(s); files over 3.5 MB are previewed locally only.`,
        );
      } else {
        onNotify(
          'success',
          `Added ${accepted.length} image${accepted.length > 1 ? 's' : ''} to report.`,
        );
      }
    }
  };

  const handleOpenCamera = async () => {
    setVideoError('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setVideoError(
        'Camera recording is not supported in this browser. Upload an MP4, WebM, or MOV file instead.',
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: true,
      });
      videoStreamRef.current = stream;
      setIsCameraOpen(true);
      setTimeout(() => {
        if (liveVideoRef.current) {
          liveVideoRef.current.srcObject = stream;
          liveVideoRef.current.play().catch(() => {});
        }
      }, 50);
    } catch {
      setVideoError(
        'Camera permission was denied or no camera device was found. You can still upload a video file.',
      );
    }
  };

  const finalizeAttachedVideo = async (
    blobOrFile: Blob,
    name: string,
    mimeType: string,
    source: 'recorded' | 'uploaded',
    fallbackDurationSec?: number,
  ) => {
    const url = URL.createObjectURL(blobOrFile);
    setIsProcessingVideo(true);
    setVideoError('');

    try {
      const [base64Data, extracted] = await Promise.all([
        readBlobAsBase64(blobOrFile, MAX_VIDEO_INLINE_BYTES),
        extractVideoFramesAndDuration(url, fallbackDurationSec),
      ]);

      if (!base64Data && extracted.sampledFrames.length === 0) {
        URL.revokeObjectURL(url);
        setIsProcessingVideo(false);
        setVideoError(
          'Unable to decode frames from this video and the file exceeds the 6 MB inline upload limit. Please upload an MP4 or WebM clip that plays in your browser.',
        );
        return;
      }

      setVideo((prev) => {
        safeRevokeBlobUrl(prev?.url);
        return {
          name,
          sizeBytes: blobOrFile.size,
          durationSec: extracted.durationSec,
          url,
          mimeType,
          source,
          base64Data,
          sampledFrames: extracted.sampledFrames,
        };
      });
      setIsProcessingVideo(false);

      if (!base64Data && extracted.sampledFrames.length > 0) {
        onNotify(
          'info',
          `Video "${name}" attached (${extracted.sampledFrames.length} keyframes extracted; audio exceeds 6 MB inline limit).`,
        );
      } else {
        onNotify(
          'success',
          source === 'recorded'
            ? 'Camera video clip captured for multimodal analysis.'
            : `Video "${name}" attached for multimodal analysis.`,
        );
      }
    } catch {
      URL.revokeObjectURL(url);
      setIsProcessingVideo(false);
      setVideoError('Could not process this video clip. Please try a standard MP4 or WebM file.');
    }
  };

  const handleStartVideoRecording = () => {
    const stream = videoStreamRef.current;
    if (!stream) return;
    setVideoError('');
    videoChunksRef.current = [];
    const recorder = new MediaRecorder(stream);
    videoRecorderRef.current = recorder;

    let seconds = 0;
    setVideoRecordSeconds(0);
    setIsRecordingVideo(true);

    videoTimerRef.current = window.setInterval(() => {
      seconds += 1;
      setVideoRecordSeconds(seconds);
    }, 1000);

    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) videoChunksRef.current.push(ev.data);
    };

    recorder.onstop = () => {
      const mimeType = recorder.mimeType || 'video/webm';
      const blob = new Blob(videoChunksRef.current, { type: mimeType });
      stopVideoStream();
      void finalizeAttachedVideo(
        blob,
        `camera-capture-${Date.now()}.webm`,
        mimeType,
        'recorded',
        Math.max(1, seconds),
      );
    };

    recorder.start();
  };

  const handleStopVideoRecording = () => {
    if (videoRecorderRef.current && videoRecorderRef.current.state !== 'inactive') {
      videoRecorderRef.current.stop();
    }
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setVideoError('');
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const effectiveMime = file.type || inferMimeFromExtension(file.name, 'video');
    const allowedTypes = ['video/mp4', 'video/webm', 'video/quicktime'];
    if (!allowedTypes.includes(effectiveMime) && !effectiveMime.startsWith('video/')) {
      setVideoError('Unsupported format. Please upload MP4, WebM, or MOV video.');
      return;
    }
    if (file.size > MAX_VIDEO_BYTES) {
      setVideoError('Video file exceeds the 50 MB prototype limit.');
      return;
    }

    void finalizeAttachedVideo(file, file.name, effectiveMime, 'uploaded');
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      onNotify('warning', 'Browser geolocation is unavailable. Please type your location.');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lng = Number(pos.coords.longitude.toFixed(4));
        setCoordinates({ lat, lng });
        setLocation((prev) => (prev.trim() ? prev : `Near ${lat}° N, ${lng}° E`));
        setIsLocating(false);
        onNotify('success', 'Current coordinates attached.');
      },
      () => {
        setIsLocating(false);
        onNotify(
          'warning',
          'Location access denied. Please enter your neighborhood or landmark manually.',
        );
      },
      { timeout: 6000 },
    );
  };

  const handleLoadSample = (scenarioId: string) => {
    const found = SAMPLE_COMPOSER_SCENARIOS.find((s) => s.id === scenarioId);
    if (!found) return;
    activeSampleRef.current = scenarioId;
    setActiveSampleId(scenarioId);
    setValidationError('');
    setAudioError('');
    setImageError('');
    setVideoError('');
    setText(found.payload.text ?? '');
    setAdditionalNotes(found.payload.additionalNotes ?? '');
    setLocation(found.payload.location ?? '');
    setCategory(found.payload.category ?? 'flooding');
    setPreferredLanguage(found.payload.preferredLanguage ?? 'en');
    setAutoDetectLanguage(found.payload.autoDetectLanguage ?? true);

    images.forEach((img) => safeRevokeBlobUrl(img.url));
    if (found.payload.sampleImage) {
      const sampleImgId = `sample-${found.id}`;
      const sampleUrl = found.payload.sampleImage.url;
      setImages([
        {
          id: sampleImgId,
          name: found.payload.sampleImage.name,
          sizeBytes: 245000,
          url: sampleUrl,
          mimeType: 'image/jpeg',
        },
      ]);
      // Pre-encode bundled asset so live Gemini receives image bytes immediately
      fetch(sampleUrl)
        .then((res) => (res.ok ? res.blob() : null))
        .then(async (blob) => {
          if (!blob || activeSampleRef.current !== scenarioId) return;
          const b64 = await readBlobAsBase64(blob, MAX_INLINE_AI_BYTES);
          if (!b64 || activeSampleRef.current !== scenarioId) return;
          setImages((prev) =>
            prev.map((img) =>
              img.id === sampleImgId
                ? { ...img, sizeBytes: blob.size, mimeType: blob.type || img.mimeType, base64Data: b64 }
                : img,
            ),
          );
        })
        .catch(() => {});
    } else {
      setImages([]);
    }

    safeRevokeBlobUrl(audio?.url);
    if (found.payload.sampleVoiceHint) {
      setAudio({
        name: 'marathi-voice-sample.wav',
        durationSec: 18,
        url: '',
        mimeType: 'audio/wav',
        source: 'uploaded',
        sampleTranscriptHint: found.payload.sampleVoiceHint,
        sampleTranscriptEnglish: found.payload.sampleVoiceEnglish,
      });
    } else {
      setAudio(null);
    }

    safeRevokeBlobUrl(video?.url);
    setVideo(null);
    onNotify('info', `Loaded sample scenario: ${found.label}`);
  };

  const handleResetAll = () => {
    activeSampleRef.current = null;
    setActiveSampleId(null);
    setText('');
    setAdditionalNotes('');
    setLocation('');
    setCoordinates(undefined);
    images.forEach((img) => safeRevokeBlobUrl(img.url));
    safeRevokeBlobUrl(audio?.url);
    safeRevokeBlobUrl(video?.url);
    setImages([]);
    setAudio(null);
    setVideo(null);
    setValidationError('');
    setAudioError('');
    setImageError('');
    setVideoError('');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isRecordingAudio || isRecordingVideo) {
      setValidationError('Please finish or stop active voice/video recording before analyzing.');
      return;
    }
    if (isProcessingVideo) {
      setValidationError('Video frames are still preparing; please wait a moment before submitting.');
      return;
    }

    const payload: ComposerPayload = {
      text,
      additionalNotes,
      location,
      coordinates,
      category,
      preferredLanguage,
      autoDetectLanguage,
      audio,
      images,
      video,
    };
    const validation = validateComposerInput(payload);
    if (!validation.valid) {
      setValidationError(validation.error ?? 'Please add incident details before submitting.');
      return;
    }

    // Mark submitted blob URLs so navigating/re-rendering keeps preview playback working
    if (audio?.url) submittedUrlsRef.current.add(audio.url);
    images.forEach((img) => {
      if (img.url) submittedUrlsRef.current.add(img.url);
    });
    if (video?.url) submittedUrlsRef.current.add(video.url);

    setValidationError('');
    onSubmit(payload);
  };

  const attachmentCount =
    (audio ? 1 : 0) + images.length + (video ? 1 : 0);
  const showAttachmentDock =
    isRecordingAudio ||
    isCameraOpen ||
    isProcessingVideo ||
    Boolean(audio) ||
    images.length > 0 ||
    Boolean(video) ||
    Boolean(audioError) ||
    Boolean(imageError) ||
    Boolean(videoError);

  return (
    <form
      onSubmit={handleFormSubmit}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragOver(false);
        if (e.dataTransfer.files?.length) {
          processImageFiles(e.dataTransfer.files);
        }
      }}
      className={`rounded-xl border transition-colors ${
        isDragOver
          ? 'border-[#35483D] bg-[#FAF9F5]'
          : 'border-[#DEDCD2] bg-[#FAF9F5]'
      } p-5 sm:p-7`}
      noValidate
    >
      {/* Top Language & Sample Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#DEDCD2] pb-5 sm:flex-row sm:items-end">
        <div className="w-full sm:max-w-xs">
          <label className="mb-1.5 block text-xs font-medium text-[#292D29]/75">
            Output Language (Paired with English)
          </label>
          <LanguageSelector
            value={preferredLanguage}
            onChange={setPreferredLanguage}
            variant="field"
            mode="ai"
            label="Preferred output language"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#292D29]/65">Samples:</span>
          {SAMPLE_COMPOSER_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => handleLoadSample(sc.id)}
              className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                activeSampleId === sc.id
                  ? 'border-[#35483D] bg-[#35483D] text-[#FAF9F5]'
                  : 'border-[#DEDCD2] bg-[#F3F0E8]/70 text-[#292D29] hover:border-[#35483D]'
              }`}
            >
              {sc.label}
            </button>
          ))}
          {(text || attachmentCount > 0) && (
            <button
              type="button"
              onClick={handleResetAll}
              className="ml-1 text-xs font-medium text-[#292D29]/70 underline decoration-[#DEDCD2] underline-offset-4 hover:text-[#292D29]"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Honest Model Capability & Language Note */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#292D29]/70">
        <label className="inline-flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={autoDetectLanguage}
            onChange={(e) => setAutoDetectLanguage(e.target.checked)}
            className="h-3.5 w-3.5 accent-[#35483D]"
          />
          <span>Auto-detect input language</span>
        </label>

        <span>
          {preferredLangOption.supportTier.speechToTextVerified &&
          preferredLangOption.supportTier.videoSpeechVerified
            ? `${preferredLangOption.englishName}: Text, voice & video speech supported`
            : preferredLangOption.supportTier.speechToTextVerified
              ? `${preferredLangOption.englishName}: Text & voice supported · video speech experimental`
              : `${preferredLangOption.englishName}: Text guidance available · voice/video ASR unverified`}
        </span>
      </div>

      {/* A. TEXT NARRATIVE */}
      <div className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="incident-description"
            className="font-display text-sm font-semibold text-[#292D29]"
          >
            What is happening?
          </label>
          <div className="flex items-center gap-2.5 text-xs text-[#292D29]/65">
            <span>
              Detected:{' '}
              <strong className="font-medium text-[#35483D]">
                {detectedLangOption.nativeName === detectedLangOption.englishName
                  ? detectedLangOption.englishName
                  : `${detectedLangOption.nativeName} (${detectedLangOption.englishName})`}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{text.length} chars</span>
            {text.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setText('')}
                  aria-label="Clear text input"
                  className="inline-flex items-center gap-1 font-medium text-[#292D29]/70 hover:text-[#292D29]"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              </>
            )}
          </div>
        </div>

        <textarea
          id="incident-description"
          dir={isTextRtl ? 'rtl' : 'ltr'}
          rows={4}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (validationError) setValidationError('');
          }}
          placeholder="Describe what's happening..."
          className="mt-2 w-full resize-y rounded-lg border border-[#DEDCD2] bg-[#F3F0E8]/50 p-4 text-sm leading-relaxed text-[#292D29] placeholder:text-[#292D29]/45 focus:border-[#35483D] focus:bg-[#FAF9F5] focus:outline-none sm:text-base"
        />
      </div>

      {/* UNIFIED MULTIMODAL ACTION BAR */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-y border-[#DEDCD2] py-3.5">
        <div className="flex flex-wrap items-center gap-2">
          {!isRecordingAudio ? (
            <button
              type="button"
              onClick={handleStartVoiceRecording}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#35483D] px-3.5 py-2 text-xs font-medium text-[#FAF9F5] transition-colors hover:bg-[#2a3930]"
            >
              <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Record Voice</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStopVoiceRecording}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#B42318] px-3.5 py-2 text-xs font-medium text-white"
            >
              <Square className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="font-mono-tabular">
                Stop ({formatDuration(audioRecordSeconds)})
              </span>
            </button>
          )}

          <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#DEDCD2] bg-[#F3F0E8]/60 px-3 py-2 text-xs font-medium text-[#292D29] transition-colors hover:border-[#35483D] hover:bg-[#FAF9F5]">
            <Upload className="h-3.5 w-3.5 text-[#35483D]" aria-hidden="true" />
            <span>Upload Audio</span>
            <input
              type="file"
              accept="audio/*"
              onChange={handleAudioUpload}
              className="sr-only"
            />
          </label>

          <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#DEDCD2] bg-[#F3F0E8]/60 px-3 py-2 text-xs font-medium text-[#292D29] transition-colors hover:border-[#35483D] hover:bg-[#FAF9F5]">
            <ImagePlus className="h-3.5 w-3.5 text-[#35483D]" aria-hidden="true" />
            <span>Add Photos</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => {
                if (e.target.files?.length) processImageFiles(e.target.files);
                e.target.value = '';
              }}
              className="sr-only"
            />
          </label>

          {!isCameraOpen ? (
            <button
              type="button"
              onClick={handleOpenCamera}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#DEDCD2] bg-[#F3F0E8]/60 px-3 py-2 text-xs font-medium text-[#292D29] transition-colors hover:border-[#35483D] hover:bg-[#FAF9F5]"
            >
              <Camera className="h-3.5 w-3.5 text-[#35483D]" aria-hidden="true" />
              <span>Record Video</span>
            </button>
          ) : !isRecordingVideo ? (
            <button
              type="button"
              onClick={handleStartVideoRecording}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#C77B5B] px-3 py-2 text-xs font-medium text-[#FAF9F5]"
            >
              <Video className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Start Capture</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStopVideoRecording}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#B42318] px-3 py-2 text-xs font-medium text-white"
            >
              <Square className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="font-mono-tabular">
                Stop Video ({formatDuration(videoRecordSeconds)})
              </span>
            </button>
          )}

          <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#DEDCD2] bg-[#F3F0E8]/60 px-3 py-2 text-xs font-medium text-[#292D29] transition-colors hover:border-[#35483D] hover:bg-[#FAF9F5]">
            <Video className="h-3.5 w-3.5 text-[#35483D]" aria-hidden="true" />
            <span>Upload Video</span>
            <input
              type="file"
              accept="video/mp4,video/webm,video/quicktime,video/*"
              onChange={handleVideoUpload}
              className="sr-only"
            />
          </label>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs text-[#292D29]/65">
          <Paperclip className="h-3.5 w-3.5 text-[#35483D]" aria-hidden="true" />
          <span className="tabular-nums">
            {attachmentCount === 0
              ? 'Drag photos anywhere · Video MP4/WebM/MOV ≤50MB'
              : `${attachmentCount} attachment${attachmentCount > 1 ? 's' : ''} ready`}
          </span>
        </span>
      </div>

      {/* POLISHED ATTACHMENT DOCK (Renders when active/attached) */}
      {showAttachmentDock && (
        <div className="mt-4 space-y-4 rounded-lg bg-[#F3F0E8]/65 p-4">
          {/* Active Audio Recording Indicator */}
          {isRecordingAudio && (
            <div className="flex items-center justify-between gap-4 border-b border-[#DEDCD2] pb-3">
              <div className="flex items-center gap-3">
                <span className="font-mono-tabular text-xs font-semibold text-[#B42318]">
                  RECORDING {formatDuration(audioRecordSeconds)}
                </span>
                <span className="text-xs text-[#292D29]/75">
                  Speak clearly in your preferred language...
                </span>
              </div>
              <button
                type="button"
                onClick={handleStopVoiceRecording}
                className="text-xs font-semibold text-[#B42318] underline"
              >
                Finish
              </button>
            </div>
          )}

          {/* Audio Error with Sample Helper */}
          {audioError && (
            <div className="text-xs leading-relaxed text-[#B42318]" role="alert">
              <p>{audioError}</p>
              <button
                type="button"
                onClick={() => {
                  setAudioError('');
                  setAudio({
                    name: 'sample-voice-marathi.wav',
                    durationSec: 18,
                    url: '',
                    mimeType: 'audio/wav',
                    source: 'uploaded',
                    sampleTranscriptHint:
                      'मुख्य रस्त्यावर पाणी साचले आहे, कृपया सुरक्षित मार्गाची माहिती द्या.',
                    sampleTranscriptEnglish:
                      'Water has accumulated on the main road, please provide safe route guidance.',
                  });
                  onNotify('info', 'Attached prototype Marathi voice clip.');
                }}
                className="mt-1 font-medium text-[#35483D] underline underline-offset-4"
              >
                Attach sample voice clip instead
              </button>
            </div>
          )}

          {/* Attached Voice Preview */}
          {audio && (
            <div className="flex flex-col justify-between gap-3 border-b border-[#DEDCD2] pb-3 last:border-b-0 last:pb-0 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <FileAudio className="h-4 w-4 shrink-0 text-[#35483D]" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="truncate font-medium text-[#292D29]">{audio.name}</span>
                    <span className="font-mono-tabular text-[#292D29]/60">
                      {formatDuration(audio.durationSec)}
                    </span>
                  </div>
                  {audio.url ? (
                    <audio controls src={audio.url} className="mt-1.5 h-8 w-full max-w-sm" />
                  ) : (
                    <p className="mt-0.5 text-xs italic text-[#292D29]/70">
                      Sample voice transcript attached for analysis.
                    </p>
                  )}
                  {audio.inlineLimitExceeded && (
                    <p className="mt-1 text-[11px] text-[#B54708]">
                      Exceeds 4.5 MB live AI inline upload cap; local playback only.
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  safeRevokeBlobUrl(audio.url);
                  setAudio(null);
                }}
                aria-label={`Delete voice attachment ${audio.name}`}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1 self-start text-xs font-medium text-[#B42318] hover:underline sm:self-center"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Remove</span>
              </button>
            </div>
          )}

          {imageError && (
            <p className="text-xs leading-relaxed text-[#B42318]" role="alert">
              {imageError}
            </p>
          )}

          {/* Attached Images Gallery */}
          {images.length > 0 && (
            <div className="border-b border-[#DEDCD2] pb-3 last:border-b-0 last:pb-0">
              <p className="mb-2 text-xs font-medium text-[#292D29]/70">
                Photos ({images.length})
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {images.map((img) => (
                  <div
                    key={img.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[#DEDCD2] bg-[#FAF9F5] p-2"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <img
                        src={img.url}
                        alt={img.name}
                        referrerPolicy="no-referrer"
                        className="h-12 w-14 shrink-0 rounded object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-[#292D29]">
                          {img.name}
                        </p>
                        <p className="font-mono-tabular text-[11px] text-[#292D29]/60">
                          {Math.max(1, Math.round(img.sizeBytes / 1024))} KB
                          {img.inlineLimitExceeded ? ' · >3.5MB preview only' : ''}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        safeRevokeBlobUrl(img.url);
                        setImages((prev) => prev.filter((item) => item.id !== img.id));
                      }}
                      aria-label={`Remove image ${img.name}`}
                      className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded p-1.5 text-[#292D29]/60 hover:bg-[#F3F0E8] hover:text-[#B42318]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Live Camera Viewfinder */}
          {isCameraOpen && (
            <div className="space-y-2 border-b border-[#DEDCD2] pb-3 last:border-b-0 last:pb-0">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#292D29]">
                  {isRecordingVideo
                    ? `Capturing video · ${formatDuration(videoRecordSeconds)}`
                    : 'Camera ready'}
                </span>
                <button
                  type="button"
                  onClick={stopVideoStream}
                  className="text-xs font-medium text-[#292D29]/70 underline"
                >
                  Close camera
                </button>
              </div>
              <video
                ref={liveVideoRef}
                muted
                playsInline
                className="aspect-video max-h-64 w-full rounded-lg border border-[#DEDCD2] bg-[#292D29] object-cover"
              />
            </div>
          )}

          {isProcessingVideo && (
            <div className="flex items-center gap-2 text-xs text-[#35483D]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              <span>Extracting video frames for multimodal analysis...</span>
            </div>
          )}

          {videoError && (
            <p className="text-xs leading-relaxed text-[#B42318]" role="alert">
              {videoError}
            </p>
          )}

          {/* Attached Video Preview */}
          {video && (
            <div className="space-y-2">
              <video
                controls
                src={video.url}
                className="aspect-video max-h-64 w-full rounded-lg border border-[#DEDCD2] bg-[#292D29]"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="truncate font-medium text-[#292D29]">
                  {video.name} · <span className="font-mono-tabular">{formatDuration(video.durationSec)}</span>
                  {video.sampledFrames && video.sampledFrames.length > 0
                    ? ` · ${video.sampledFrames.length} keyframes ready`
                    : ''}
                </span>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      safeRevokeBlobUrl(video.url);
                      setVideo(null);
                      handleOpenCamera();
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1 font-medium text-[#35483D] hover:underline"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Retake</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      safeRevokeBlobUrl(video.url);
                      setVideo(null);
                    }}
                    aria-label={`Delete video ${video.name}`}
                    className="inline-flex min-h-[36px] items-center gap-1 font-medium text-[#B42318] hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* LOCATION, CATEGORY & CONTEXT */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="incident-location" className="block text-xs font-medium text-[#292D29]">
            Location or Landmark
          </label>
          <div className="mt-1.5 flex gap-2">
            <input
              id="incident-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Paud Road, Kothrud"
              className="min-w-0 flex-1 rounded-lg border border-[#DEDCD2] bg-[#F3F0E8]/55 px-3 py-2.5 text-sm text-[#292D29] focus:border-[#35483D] focus:bg-[#FAF9F5] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleDetectLocation}
              disabled={isLocating}
              aria-label="Attach current GPS location"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#DEDCD2] bg-[#F3F0E8]/60 px-3 py-2 text-xs font-medium text-[#35483D] transition-colors hover:border-[#35483D] disabled:opacity-60"
            >
              {isLocating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Locate</span>
            </button>
          </div>
          {coordinates && (
            <p className="font-mono-tabular mt-1 text-[11px] text-[#35483D]">
              GPS: {coordinates.lat}, {coordinates.lng}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="incident-category" className="block text-xs font-medium text-[#292D29]">
            Incident Category
          </label>
          <select
            id="incident-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as IncidentCategory)}
            className="mt-1.5 w-full rounded-lg border border-[#DEDCD2] bg-[#F3F0E8]/55 px-3 py-2.5 text-sm text-[#292D29] focus:border-[#35483D] focus:bg-[#FAF9F5] focus:outline-none"
          >
            {INCIDENT_CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="additional-notes" className="block text-xs font-medium text-[#292D29]">
          Additional Context or Accessibility Needs (Optional)
        </label>
        <input
          id="additional-notes"
          type="text"
          value={additionalNotes}
          onChange={(e) => setAdditionalNotes(e.target.value)}
          placeholder="e.g. Elderly residents nearby, landmark behind school gate"
          className="mt-1.5 w-full rounded-lg border border-[#DEDCD2] bg-[#F3F0E8]/55 px-3.5 py-2.5 text-sm text-[#292D29] focus:border-[#35483D] focus:bg-[#FAF9F5] focus:outline-none"
        />
      </div>

      {/* Validation & Inline API Error */}
      {validationError && (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-lg border border-[#B42318]/30 bg-[#B42318]/5 px-4 py-3 text-sm text-[#B42318]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{validationError}</span>
        </div>
      )}

      {apiError && (
        <div
          role="alert"
          className="mt-4 flex flex-col justify-between gap-3 rounded-lg border border-[#B42318]/30 bg-[#B42318]/5 px-4 py-3.5 text-sm text-[#292D29] sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#B42318]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              <strong>Live Gemini Analysis Unavailable:</strong> {apiError.message}
            </span>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {onRunSimulationFallback && (
              <button
                type="button"
                onClick={() => onRunSimulationFallback(apiError.pendingPayload)}
                className="rounded-md bg-[#35483D] px-3 py-1.5 text-xs font-medium text-[#FAF9F5] hover:bg-[#2a3930]"
              >
                Run Prototype Simulation Instead
              </button>
            )}
            {onDismissApiError && (
              <button
                type="button"
                onClick={onDismissApiError}
                className="rounded-md border border-[#DEDCD2] bg-[#FAF9F5] px-3 py-1.5 text-xs font-medium text-[#292D29]"
              >
                Dismiss
              </button>
            )}
          </div>
        </div>
      )}

      {/* Submit Row */}
      <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-[#DEDCD2] pt-5 sm:flex-row sm:items-center">
        <span className="inline-flex items-center gap-1.5 text-xs text-[#292D29]/75">
          <Check className="h-3.5 w-3.5 text-[#35483D]" aria-hidden="true" />
          Dual output:{' '}
          {preferredLangOption.code === 'en' ||
          preferredLangOption.nativeName === preferredLangOption.englishName
            ? preferredLangOption.englishName
            : `${preferredLangOption.nativeName} (${preferredLangOption.englishName}) + English`}
        </span>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-[46px] w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-lg bg-[#35483D] px-7 py-3 text-sm font-medium text-[#FAF9F5] transition-colors duration-150 hover:bg-[#2a3930] disabled:cursor-not-allowed disabled:opacity-75 sm:w-auto"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Organizing multimodal signals...</span>
            </>
          ) : (
            <span>{labels.analyzeCta}</span>
          )}
        </button>
      </div>
    </form>
  );
}
