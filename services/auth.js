import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://192.168.1.104:5000/api/auth';

export const signUp = async (email, password, displayName) => {
  console.log('Attempting signup to:', `${API_BASE_URL}/signup`);
  const response = await fetch(`${API_BASE_URL}/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, displayName }),
  });

  if (!response.ok) {
    const err = await response.json();
    console.log('Server response error:', err);
    throw new Error(err.error || 'Signup failed');
  }

  const data = await response.json();
  console.log('Signup response:', data);

  await AsyncStorage.setItem('token', data.token);
  await AsyncStorage.setItem('user', JSON.stringify({
    id: data.uid,
    email: email,
    displayName: displayName,
    role: data.role || 'student',
    isTeacher: data.role === 'teacher',
  }));

  return { user: { email, displayName, role: data.role }, idToken: data.token };
};

export const logIn = async (email, password) => {
  const response = await fetch(`${API_BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'Login failed');
  }

  const data = await response.json();
  console.log('Login response data:', data);

  await AsyncStorage.setItem('token', data.token);
  await AsyncStorage.setItem('user', JSON.stringify({
    id: data.uid,
    email: email,
    role: data.role || 'student',
    isTeacher: data.role === 'teacher',
  }));

  return { user: { email, role: data.role }, idToken: data.token };
};

export const getStoredToken = async () => {
  return await AsyncStorage.getItem('token');
};

export const getStoredUser = async () => {
  const userString = await AsyncStorage.getItem('user');
  return userString ? JSON.parse(userString) : null;
};

export const clearStoredData = async () => {
  await AsyncStorage.multiRemove(['token', 'user']);
  console.log('All stored data cleared');
};

export const isAuthenticated = async () => {
  const token = await getStoredToken();
  const user = await getStoredUser();
  return !!(token && user);
};

export const getAuthData = async () => {
  const token = await getStoredToken();
  const user = await getStoredUser();
  return { token, user };
};