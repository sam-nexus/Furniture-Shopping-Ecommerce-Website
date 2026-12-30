export function createUsers(db) {
  return {
    async fromToken(token) {
      const { data, error } = await db.auth.getUser(token);
      if (error) return null;

      const profile = await db.from('profiles').select('role, full_name').eq('id', data.user.id).single();
      if (profile.error) throw new Error(profile.error.message);

      return { id: data.user.id, email: data.user.email, ...profile.data };
    },
  };
}