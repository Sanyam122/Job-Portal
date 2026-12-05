import httpClient from '../config/httpClient';
import { API_ENDPOINTS, getAcceptHeader } from '../config/api';

/**
 * Accept header for binary downloads (picture / resume).
 * The version is still negotiated through the vendor media type, but we also
 * accept any other type so the backend can return image/* or application/pdf
 * without a 406 Not Acceptable.
 */
const binaryHeaders = () => ({ Accept: `${getAcceptHeader()}, */*;q=0.8` });

/**
 * When responseType is 'blob', an error body (JSON) also arrives as a Blob, so
 * error.response.data.message is undefined. Convert it back to an object.
 */
const normalizeBlobError = async (error) => {
  const data = error?.response?.data;
  if (data instanceof Blob) {
    try {
      const text = await data.text();
      try {
        error.response.data = JSON.parse(text);
      } catch {
        error.response.data = { message: text };
      }
    } catch {
      // leave the error untouched if the blob can't be read
    }
  }
  return error;
};

/**
 * Read the filename from the Content-Disposition header.
 */
const getFilenameFromHeaders = (headers, fallback = 'resume') => {
  const disposition = headers?.['content-disposition'];
  if (!disposition) return fallback;

  const encoded = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (encoded) {
    try {
      return decodeURIComponent(encoded[1]);
    } catch {
      // fall through
    }
  }

  const plain = disposition.match(/filename="?([^";]+)"?/i);
  return plain ? plain[1] : fallback;
};

/**
 * Get the current user's profile.
 * A first-time user has no profile yet (404), which is not an error.
 */
export const getProfile = async () => {
  try {
    const response = await httpClient.get(API_ENDPOINTS.JOBSEEKER_PROFILE);
    return response.data;
  } catch (error) {
    if (error.response?.status === 404) return null;
    console.error('Error fetching profile:', error);
    throw error;
  }
};

/**
 * Create or update user profile
 * @param {Object} profileData - Profile data (jobTitle, location, etc.)
 * @param {File|null} profilePicture - Profile picture file (a real File, not a preview URL)
 * @param {File|null} resume - Resume file
 */
export const updateProfile = async (profileData, profilePicture, resume) => {
  try {
    const formData = new FormData();

    // The controller takes "profile" as a plain String part, so send JSON text
    formData.append('profile', JSON.stringify(profileData ?? {}));

    // Optional files (part names must match the controller's @RequestPart names)
    if (profilePicture instanceof File) {
      formData.append('profilePicture', profilePicture);
    } else if (profilePicture) {
      // FIX: catches the common bug of passing a preview/blob URL string instead of the File
      console.warn('[updateProfile] profilePicture is not a File - it will NOT be uploaded:', profilePicture);
    }

    if (resume instanceof File) {
      formData.append('resume', resume);
    } else if (resume) {
      console.warn('[updateProfile] resume is not a File - it will NOT be uploaded:', resume);
    }

    // PUT (the controller is @PutMapping); no manual Content-Type so the
    // browser adds the multipart boundary.
    const response = await httpClient.put(API_ENDPOINTS.JOBSEEKER_PROFILE, formData);

    return response.data;
  } catch (error) {
    console.error('Error updating profile:', error);
    throw error;
  }
};

/**
 * Get profile picture URL
 * Returns a blob URL that can be used in img src.
 * The caller must call URL.revokeObjectURL(url) when the image is replaced or
 * the component unmounts.
 *
 * FIX: this used `${API_ENDPOINTS.PROFILE}/picture`, which is
 * /api/users/profile/jobseeker/picture. The real endpoint is
 * /api/users/profile/picture/jobseeker, so the picture could be saved but
 * would never load.
 */
export const getProfilePictureUrl = async () => {
  try {
    const response = await httpClient.get(API_ENDPOINTS.JOBSEEKER_PROFILE_PICTURE, {
      responseType: 'blob',
      headers: binaryHeaders(),
    });

    return URL.createObjectURL(response.data);
  } catch (error) {
    if (error.response?.status === 404) {
      console.warn('[getProfilePictureUrl] 404 - no picture stored, or the endpoint path is wrong');
    } else {
      console.error('Error fetching profile picture:', error);
    }
    return null;
  }
};

/**
 * Download resume
 * FIX: same wrong path as the picture; now uses JOBSEEKER_PROFILE_RESUME
 */
export const downloadResume = async () => {
  try {
    const response = await httpClient.get(API_ENDPOINTS.JOBSEEKER_PROFILE_RESUME, {
      responseType: 'blob',
      headers: binaryHeaders(),
    });

    const filename = getFilenameFromHeaders(response.headers, 'resume.pdf');
    const url = URL.createObjectURL(response.data);

    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Revoking immediately can cancel the download in some browsers
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    await normalizeBlobError(error);
    console.error('Error downloading resume:', error);
    throw error;
  }
};

/**
 * Get resume as blob URL for preview.
 * The caller must call URL.revokeObjectURL(url) when finished.
 */
export const getResumeUrl = async () => {
  try {
    const response = await httpClient.get(API_ENDPOINTS.JOBSEEKER_PROFILE_RESUME, {
      responseType: 'blob',
      headers: binaryHeaders(),
    });

    return URL.createObjectURL(response.data);
  } catch (error) {
    if (error.response?.status === 404) {
      console.warn('[getResumeUrl] 404 - no resume stored, or the endpoint path is wrong');
    } else {
      console.error('Error fetching resume:', error);
    }
    return null;
  }
};