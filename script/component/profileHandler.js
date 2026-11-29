import { showToast } from "./updateHandler.js";

const profileButton = document.querySelector('#profile');
const profileModal = document.querySelector('.profile-modal');
const profileAvatar = profileButton.querySelector('img');
const profilePreview = document.querySelector('#profile-preview-image');
const profileFileInput = document.querySelector('#profile-file-input');

const defaultAvater = profileAvatar.getAttribute('src');

const profileDatabaseName = 'heyJarvisProfile';
const profileStoreName = 'settings';
const avatarStorageKey = 'avatar';
const maxAvatarSize = 5 * 1024 * 1024;

// -------------------------------
let profileAvatarObjectUrl = null;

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
  profileAvatar.src = objectUrl;
  profilePreview.src = objectUrl;
}



export async function loadProfileAvatar() {
  const avatar = await runProfileTransaction('readonly', store => store.get(avatarStorageKey));
  if (avatar instanceof Blob) {
    setProfileAvatar(avatar);
  }
}


function openProfileModal() {
  profilePreview.src = profileAvatar.src;
  profileModal.classList.add('is-visible');
  profileModal.querySelector('.close').focus();
}

function closeProfileModal() {
  profileModal.classList.remove('is-visible');
  profileButton.focus();
}

// Events Linsteners
// open close
profileButton.addEventListener('click', openProfileModal);
profileModal.querySelector('.close').addEventListener('click', closeProfileModal);

// click too close
profileModal.addEventListener('click', event => {
  if (event.target === profileModal) {
    closeProfileModal();
  }
});


document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && profileModal.classList.contains('is-visible')) {
    closeProfileModal();
  }
});

profileModal.querySelector('.edit-btn').addEventListener('click', () => {
  profileFileInput.value = '';
  profileFileInput.click();
});

profileFileInput.addEventListener('change', async () => {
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


// reset profile 
profileModal.querySelector('.reset-btn').addEventListener('click', async () => {
  try {
    await runProfileTransaction('readwrite', store => store.delete(avatarStorageKey));
    if (profileAvatarObjectUrl) {
      URL.revokeObjectURL(profileAvatarObjectUrl);
      profileAvatarObjectUrl = null;
    }
    profileAvatar.src = defaultAvater;
    profilePreview.src = defaultAvater;
    showToast('Profile photo reset.');
  } catch (error) {
    console.error('Unable to reset profile photo:', error);
    showToast('Unable to reset the profile photo.');
  }
});