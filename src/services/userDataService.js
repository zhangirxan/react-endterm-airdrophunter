// Firestore: everything personal lives under users/{uid}/...
// The security rules (firestore.rules) allow a user to read and write only their own folder.

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore'
import { db } from './firebase.js'

const userCollection = (uid, name) => collection(db, 'users', uid, name)
const userDoc = (uid, name, id) => doc(db, 'users', uid, name, String(id))

// live subscription: onChange gets the full list every time something changes
export function subscribe(uid, name, onChange, onError) {
  const q = query(userCollection(uid, name), orderBy('createdAt', 'desc'))
  return onSnapshot(
    q,
    (snapshot) => onChange(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError
  )
}

// ---------- wallets ----------

function walletFields(values) {
  return {
    label: values.label.trim(),
    address: values.address.trim(),
    chainId: values.chainId,
    budgetUsd: Number(values.budgetUsd),
    notes: values.notes.trim(),
  }
}

export function createWallet(uid, values) {
  return addDoc(userCollection(uid, 'wallets'), {
    ...walletFields(values),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export function updateWallet(uid, id, values) {
  return updateDoc(userDoc(uid, 'wallets', id), { ...walletFields(values), updatedAt: serverTimestamp() })
}

export function deleteWallet(uid, id) {
  return deleteDoc(userDoc(uid, 'wallets', id))
}

// ---------- hunts ----------

export function createHunt(uid, hunt) {
  return addDoc(userCollection(uid, 'hunts'), { ...hunt, createdAt: serverTimestamp() })
}

export function updateHunt(uid, id, changes) {
  return updateDoc(userDoc(uid, 'hunts', id), changes)
}

export function deleteHunt(uid, id) {
  return deleteDoc(userDoc(uid, 'hunts', id))
}

// ---------- watchlist ----------

export function saveWatchItem(uid, item) {
  return setDoc(userDoc(uid, 'watchlist', item.projectId), { ...item, createdAt: item.createdAt || serverTimestamp() })
}

export function updateWatchNote(uid, projectId, note) {
  return updateDoc(userDoc(uid, 'watchlist', projectId), { note })
}

export function removeWatchItem(uid, projectId) {
  return deleteDoc(userDoc(uid, 'watchlist', projectId))
}

// after login: what the guest saved locally is moved to the account
export function importWatchlist(uid, items) {
  const batch = writeBatch(db)
  items.forEach((item) => {
    batch.set(userDoc(uid, 'watchlist', item.projectId), { ...item, createdAt: serverTimestamp() }, { merge: true })
  })
  return batch.commit()
}
