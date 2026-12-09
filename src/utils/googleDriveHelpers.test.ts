import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DRIVE_UPLOAD_LIMITS,
  GOOGLE_DRIVE_SCOPES,
  classifyDriveApiError,
  validateDrivePickedDoc,
} from './googleDriveHelpers';

test('Google Drive requests minimal Picker scopes only', () => {
  assert.deepEqual([...GOOGLE_DRIVE_SCOPES], [
    'https://www.googleapis.com/auth/drive.file',
    'https://www.googleapis.com/auth/drive.metadata.readonly',
  ]);
});

test('validateDrivePickedDoc accepts valid image, audio, and video files including extension fallback', () => {
  const img = validateDrivePickedDoc(
    { id: 'f1', name: 'street-water.jpg', mimeType: 'image/jpg', sizeBytes: 500_000 },
    'image',
  );
  assert.equal(img.ok, true);
  assert.equal(img.resolvedMimeType, 'image/jpeg');

  const audio = validateDrivePickedDoc(
    { id: 'f2', name: 'voice-memo.m4a', mimeType: 'application/octet-stream', sizeBytes: 1_200_000 },
    'audio',
  );
  assert.equal(audio.ok, true);
  assert.equal(audio.resolvedMimeType, 'audio/mp4');

  const video = validateDrivePickedDoc(
    { id: 'f3', name: 'bridge-clip.mp4', mimeType: 'video/mp4', sizeBytes: 4_000_000 },
    'video',
  );
  assert.equal(video.ok, true);
  assert.equal(video.resolvedMimeType, 'video/mp4');
});

test('validateDrivePickedDoc rejects Google Workspace docs, unsupported formats, and oversized files', () => {
  const workspaceDoc = validateDrivePickedDoc(
    { id: 'doc-1', name: 'Incident Notes', mimeType: 'application/vnd.google-apps.document' },
    'image',
  );
  assert.equal(workspaceDoc.ok, false);
  assert.match(workspaceDoc.error || '', /Google Workspace document/i);

  const badFormat = validateDrivePickedDoc(
    { id: 'svg-1', name: 'diagram.svg', mimeType: 'image/svg+xml', sizeBytes: 1200 },
    'image',
  );
  assert.equal(badFormat.ok, false);
  assert.match(badFormat.error || '', /Unsupported format/i);

  const hugeVideo = validateDrivePickedDoc(
    { id: 'vid-big', name: 'large.mp4', mimeType: 'video/mp4', sizeBytes: DRIVE_UPLOAD_LIMITS.video + 1 },
    'video',
  );
  assert.equal(hugeVideo.ok, false);
  assert.match(hugeVideo.error || '', /50 MB/i);
});

test('classifyDriveApiError maps expired tokens, revoked access, missing files, and network errors', () => {
  const expired = classifyDriveApiError(401);
  assert.equal(expired.code, 'TOKEN_EXPIRED');
  assert.equal(expired.shouldClearToken, true);

  const denied = classifyDriveApiError(403);
  assert.equal(denied.code, 'PERMISSION_DENIED');
  assert.equal(denied.shouldClearToken, false);

  const missing = classifyDriveApiError(404);
  assert.equal(missing.code, 'FILE_UNAVAILABLE');

  const net = classifyDriveApiError(503);
  assert.equal(net.code, 'NETWORK_ERROR');
});
