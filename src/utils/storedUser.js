const STORAGE_KEY = 'makwanpur_user';

export const getStoredUser = () => {
  try {
    const user = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return user?.token ? user : null;
  } catch {
    return null;
  }
};

export const saveStoredUser = (user) => localStorage.setItem(STORAGE_KEY, JSON.stringify(user));

export const clearStoredUser = () => localStorage.removeItem(STORAGE_KEY);
