// src/components/Profile/types.ts
export interface UserProfile {
  id: string;          // _id côté API, mappé en string
  prenom: string;
  nom: string;
  email: string;
  bio?: string;
  avatarUrl?: string;
  createdAt: string;   // ISO string
  updatedAt?: string;  // ISO string
  lastLogin?: string;  // ISO string
}

// petit helper si tu veux combiner prénom/nom côté UI
export function toFullName(u: Pick<UserProfile, "prenom" | "nom">): string {
  return [u.prenom, u.nom].filter(Boolean).join(" ");
}
