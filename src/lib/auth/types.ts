// Shapes of the account data stored in Supabase (see supabase/migrations).


export type Profile = {
  id: string;
  username: string;
  avatar_url: string | null;

  total_score: number;
  games_played: number;

  current_streak: number;
  best_streak: number;
  last_played_on: string | null;

  // Set by hand in Supabase (see the uploads migration). Opens /admin.
  is_admin?: boolean;

  created_at: string;
};


// Usernames: 3-20 characters, lowercase letters, numbers and _.
export const USERNAME_PATTERN = /^[a-z0-9_]{3,20}$/;
