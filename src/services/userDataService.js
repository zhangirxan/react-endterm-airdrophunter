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

// Firestore shows a change on the screen at once, but the promise waits for the server.
// Offline we don't wait: the change is kept on the device and sent when the network is back.
function write(promise) {
  if (navigator.onLine) return promise
  promise.catch(() => {})
  return Promise.resolve()
}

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
  return write(
    addDoc(userCollection(uid, 'wallets'), {
      ...walletFields(values),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  )
}

export function updateWallet(uid, id, values) {
  return write(updateDoc(userDoc(uid, 'wallets', id), { ...walletFields(values), updatedAt: serverTimestamp() }))
}

export function deleteWallet(uid, id) {
  return write(deleteDoc(userDoc(uid, 'wallets', id)))
}

// ---------- hunts ----------

// the id is created on the device, so the page can open the new hunt even offline
export async function createHunt(uid, hunt) {
  const ref = doc(userCollection(uid, 'hunts'))
  await write(setDoc(ref, { ...hunt, createdAt: serverTimestamp() }))
  return ref.id
}

export function updateHunt(uid, id, changes) {
  return write(updateDoc(userDoc(uid, 'hunts', id), changes))
}

export function deleteHunt(uid, id) {
  return write(deleteDoc(userDoc(uid, 'hunts', id)))
}

// ---------- watchlist ----------

export function saveWatchItem(uid, item) {
  return write(setDoc(userDoc(uid, 'watchlist', item.projectId), { ...item, createdAt: item.createdAt || serverTimestamp() }))
}

export function updateWatchNote(uid, projectId, note) {
  return write(updateDoc(userDoc(uid, 'watchlist', projectId), { note }))
}

export function removeWatchItem(uid, projectId) {
  return write(deleteDoc(userDoc(uid, 'watchlist', projectId)))
}

// after login: what the guest saved locally is moved to the account
export function importWatchlist(uid, items) {
  const batch = writeBatch(db)
  items.forEach((item) => {
    batch.set(userDoc(uid, 'watchlist', item.projectId), { ...item, createdAt: serverTimestamp() }, { merge: true })
  })
  return batch.commit()
}
