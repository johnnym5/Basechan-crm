
import { initializeApp, deleteApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword, signOut } from "firebase/auth";
import { firebaseConfig } from "@/firebase/config";
import { doc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AGENCY_ID } from "@/lib/agency";

/**
 * Derives a clean Full Name and Username from a basechan email.
 */
function deriveProfile(email: string) {
  const localPart = email.split('@')[0];
  const parts = localPart.split('.');
  
  const firstName = parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
  const lastName = parts.length > 1 ? parts[1].charAt(0).toUpperCase() + parts[1].slice(1) : "";
  
  // Clean branding if present in name parts
  const cleanLastName = lastName.replace(/basechaninternational/i, "Basechan");
  const fullName = cleanLastName ? `${firstName} ${cleanLastName}` : firstName;
  const username = firstName.toLowerCase() + (cleanLastName ? cleanLastName.toLowerCase().slice(0, 3) : "");

  return { fullName, username };
}

export async function createBatchStaffAccount(email: string, password: string = "00000000") {
  const { fullName, username } = deriveProfile(email);
  
  // Initialize a unique secondary app to prevent session conflict
  const appName = `batch-provision-${crypto.randomUUID()}`;
  const tempApp = initializeApp(firebaseConfig, appName);
  const tempAuth = getAuth(tempApp);

  try {
    const userCred = await createUserWithEmailAndPassword(tempAuth, email, password);
    const uid = userCred.user.uid;

    // Commit to the central SIS registry
    const userData = {
      uid,
      id: uid,
      email: email.toLowerCase().trim(),
      fullName,
      name: fullName,
      username: username.toLowerCase().trim(),
      role: 'counselor',
      status: 'Active',
      isActive: true,
      passphrase: password,
      agencyId: AGENCY_ID,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    await setDoc(doc(db, "users", uid), userData);

    // Finalize node
    await signOut(tempAuth);
    await deleteApp(tempApp);
    
    return { success: true, email, name: fullName };
  } catch (error: any) {
    try { await deleteApp(tempApp); } catch (e) {}
    return { success: false, email, error: error.message };
  }
}
