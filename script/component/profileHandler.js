import { showToast } from "./updateHandler.js";
import { closeSidePanel, isSidePanelOpen } from "./sidepanelHandler.js";

const profileModal = document.querySelector('.profile-modal');
const profilePreview = document.querySelector('#profile-preview-image');
const profileFileInput = document.querySelector('#profile-file-input');
const profileAvatarButton = document.querySelector('#profile-avatar-button');
const profileNameInput = document.querySelector('#profile-name-input');
const sideProfileAvatar = document.querySelector('#side-profile-avatar');
const sideProfileName = document.querySelector('#side-profile-name');
const editProfileButton = document.querySelector('#edit-profile-btn');

const profileDatabaseName = 'heyJarvisProfile';
const profileStoreName = 'settings';
const avatarStorageKey = 'avatar';
const profileStorageKey = 'profile';
const maxAvatarSize = 5 * 1024 * 1024;
const defaultAvatar = profilePreview?.getAttribute('src') || '../image/avatar-xmas.png';

let profileAvatarObjectUrl = null;
let lastProfileTrigger = null;

function openProfileDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(profileDatabaseName, 1);

    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(profileStoreName)) {
        request.result.createObjectStore(profileStoreName);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Unable to open profile photo storage.'));
  });
}

function runProfileTransaction(mode, operation) {
  return openProfileDatabase().then(db => new Promise((resolve, reject) => {
    const transaction = db.transaction(profileStoreName, mode);
    const request = operation(transaction.objectStore(profileStoreName));
    let result;

    request.onsuccess = () => {
      result = request.result;
    };

    request.onerror = () => {
      db.close();
      reject(request.error || new Error('Unable to access the saved profile photo.'));
    };

    transaction.oncomplete = () => {
      db.close();
      resolve(result);
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error || new Error('Unable to save the profile photo.'));
    };

    transaction.onabort = () => {
      db.close();
      reject(transaction.error || new Error('Profile photo storage was interrupted.'));
    };
  }));
}

function setProfileAvatar(blob) {
  const objectUrl = URL.createObjectURL(blob);
  if (profileAvatarObjectUrl) {
    URL.revokeObjectURL(profileAvatarObjectUrl);
  }
  profileAvatarObjectUrl = objectUrl;
  if (profilePreview) profilePreview.src = objectUrl;
  if (sideProfileAvatar) sideProfileAvatar.src = objectUrl;
}

export async function loadProfileAvatar() {
  const avatar = await runProfileTransaction('readonly', store => store.get(avatarStorageKey));
  if (avatar instanceof Blob) {
    setProfileAvatar(avatar);
  }
}

function openProfileModal() {
  if (!profileModal) return;
  lastProfileTrigger = editProfileButton;
  profileModal.classList.add('is-visible');
  loadProfileDetails();
  profileModal.querySelector('.close')?.focus();
}

function closeProfileModal() {
  if (!profileModal) return;
  profileModal.classList.remove('is-visible');
  if (lastProfileTrigger) lastProfileTrigger.focus();
}

async function loadProfileDetails() {
  let profile = {};
  try {
    profile = await runProfileTransaction('readonly', store => store.get(profileStorageKey)) || {};
  } catch (error) {
    console.warn('Unable to load profile details:', error);
  }

  const name = typeof profile.name === 'string' && profile.name.trim()
    ? profile.name.trim()
    : 'Jarvis User';

  if (profileNameInput) profileNameInput.value = name;
  if (sideProfileName) sideProfileName.textContent = name;
}

async function saveProfileDetails() {
  const name = profileNameInput?.value.trim();
  if (!name) {
    showToast('Display name cannot be empty.');
    profileNameInput?.focus();
    return;
  }

  try {
    await runProfileTransaction('readwrite', store => store.put({
      name
    }, profileStorageKey));
    if (sideProfileName) sideProfileName.textContent = name;
    showToast('Profile updated.');
  } catch (error) {
    console.error('Unable to save profile details:', error);
    showToast('Unable to save profile details.');
  }
}

function resetProfile() {
  return runProfileTransaction('readwrite', store => {
    store.delete(avatarStorageKey);
    store.delete(profileStorageKey);
  }).then(() => {
    if (profileAvatarObjectUrl) {
      URL.revokeObjectURL(profileAvatarObjectUrl);
      profileAvatarObjectUrl = null;
    }
    if (profilePreview) profilePreview.src = defaultAvatar;
    if (sideProfileAvatar) sideProfileAvatar.src = defaultAvatar;
    if (profileNameInput) profileNameInput.value = 'Jarvis User';
    if (sideProfileName) sideProfileName.textContent = 'Jarvis User';
    showToast('Profile reset.');
  }).catch(error => {
    console.error('Unable to reset profile:', error);
    showToast('Unable to reset profile.');
  });
}

editProfileButton?.addEventListener('click', openProfileModal);

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    if (profileModal?.classList.contains('is-visible')) closeProfileModal();
    else if (isSidePanelOpen()) closeSidePanel();
  }
});

profileModal?.querySelector('.close')?.addEventListener('click', closeProfileModal);
profileModal?.addEventListener('click', event => {
  if (event.target === profileModal) closeProfileModal();
});

profileAvatarButton?.addEventListener('click', () => {
  profileFileInput.value = '';
  profileFileInput.click();
});

profileModal?.querySelector('#save-profile-btn')?.addEventListener('click', saveProfileDetails);
profileModal?.querySelector('.reset-btn')?.addEventListener('click', resetProfile);

profileFileInput?.addEventListener('change', async () => {
  const file = profileFileInput.files[0];
  if (!file) return;

  if (!file.size || !file.type.startsWith('image/') || file.type === 'image/svg+xml') {
    showToast('Choose a supported image file.');
    profileFileInput.value = '';
    return;
  }

  if (file.size > maxAvatarSize) {
    showToast('Choose an image smaller than 5 MB.');
    profileFileInput.value = '';
    return;
  }

  try {
    await runProfileTransaction('readwrite', store => store.put(file, avatarStorageKey));
    setProfileAvatar(file);
    showToast('Profile photo updated.');
  } catch (error) {
    console.error('Unable to save profile photo:', error);
    showToast('Unable to save the profile photo.');
  }

  profileFileInput.value = '';
});

loadProfileDetails();