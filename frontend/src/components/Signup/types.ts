export interface UserProfile {
  id: string;             // _id Mongo
  prenom: string;
  nom: string;
  email: string;
  bio?: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt?: string;
  lastLogin?: string;
}
