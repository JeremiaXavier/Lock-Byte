/* // src/utils/encryptPassword.js
import CryptoJS from "crypto-js";

export function encryptPassword(password, uid) {
  return CryptoJS.AES.encrypt(password, uid).toString();
}

export function decryptPassword(cipherText, uid) {
  const bytes = CryptoJS.AES.decrypt(cipherText, uid);
  return bytes.toString(CryptoJS.enc.Utf8);
}
 */