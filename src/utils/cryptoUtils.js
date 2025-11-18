// src/utils/cryptoUtils.js

// --- Helper Functions for converting data types ---
export const strToUint8 = (str) => new TextEncoder().encode(str);
export const uint8ToBase64 = (arr) => btoa(String.fromCharCode.apply(null, arr));
export const base64ToUint8 = (str) =>
  Uint8Array.from(atob(str), (c) => c.charCodeAt(0));

// --- Key Derivation Function (PBKDF2) ---
// Derives an AES-GCM CryptoKey from a master password, salt, and iterations
export const deriveEncryptionKey = async (masterPassword, saltBytes, iterations) => {
  const passwordBytes = strToUint8(masterPassword);

  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    passwordBytes,
    { name: 'PBKDF2' },
    false, // raw key material is not extractable
    ['deriveBits', 'deriveKey'] // Defines what this key material can be used for
  );

  const derivedKey = await window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: iterations,
      hash: 'SHA-256', // Strong hash algorithm
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 }, // Final derived key will be 256-bit for AES-GCM
    false, // The derived key should also not be extractable from memory for security
    ['encrypt', 'decrypt'] // What the derived key can be used for
  );

  return derivedKey;
};

// --- AES-GCM Encryption ---
// Encrypts plaintext data using an AES-GCM CryptoKey and generates a unique IV
export const encryptWithAesGcm = async (data, key) => {
  const iv = window.crypto.getRandomValues(new Uint8Array(12)); // AES-GCM requires a unique, random 12-byte IV for each encryption

  const plaintextBytes = strToUint8(data);

  const ciphertext = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv }, // Specifies the algorithm and the IV
    key, // The CryptoKey for encryption
    plaintextBytes // The data to encrypt
  );

  return {
    encryptedData: uint8ToBase64(new Uint8Array(ciphertext)), // Base64 encode for storage
    iv: uint8ToBase64(iv), // Base64 encode IV for storage
  };
};

// --- AES-GCM Decryption ---
// Decrypts base64-encoded ciphertext using an AES-GCM CryptoKey and its IV
export const decryptWithAesGcm = async (encryptedBase64, ivBase64, key) => {
  const ciphertextBytes = base64ToUint8(encryptedBase64);
  const ivBytes = base64ToUint8(ivBase64);

  try {
    const decryptedBytes = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: ivBytes },
      key,
      ciphertextBytes
    );
    return new TextDecoder().decode(decryptedBytes); // Decode Uint8Array back to string
  } catch (error) {
    console.error('Decryption failed:', error);
    if (error instanceof DOMException && error.name === 'OperationError') {
      // This specific error indicates authentication tag mismatch (wrong key or corrupted data)
      throw new Error('Incorrect master password or corrupted data.');
    }
    // Re-throw other unexpected errors
    throw new Error('An unexpected decryption error occurred.');
  }
};