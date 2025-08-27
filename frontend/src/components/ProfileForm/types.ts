// Ce qui est éditable dans le formulaire
export interface ProfileFormValues {
  fullName: string;    // concat prenom + nom, pratique côté UI
  bio?: string;
  avatarUrl?: string;
}
