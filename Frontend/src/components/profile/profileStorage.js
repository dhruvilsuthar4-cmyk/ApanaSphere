
const readJSON = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const userKey = (userId, section) =>
  `apanasphere_${section}_${userId || "guest"}`;

export const getProfile = (userId, initialProfile = {}) => {
  return {
    fullName: "",
    email: "",
    bio: "",
    location: "",
    phone: "",
    photo: "",
    ...initialProfile,
    ...readJSON(userKey(userId, "profile"), {})
  };
};

export const saveProfile = (userId, profile) => {
  localStorage.setItem(
    userKey(userId, "profile"),
    JSON.stringify(profile)
  );
};

export const getSavedPosts = (userId) =>
  readJSON(userKey(userId, "saved_posts"), []);

export const saveSavedPosts = (userId, posts) => {
  const uniquePosts = Array.from(
    new Map(posts.map(post => [String(post.id), post])).values()
  );

  localStorage.setItem(
    userKey(userId, "saved_posts"),
    JSON.stringify(uniquePosts)
  );
};

export const toggleSavedPost = (userId, post) => {
  const current = getSavedPosts(userId);
  const exists = current.some(
    item => String(item.id) === String(post.id)
  );

  const updated = exists
    ? current.filter(item => String(item.id) !== String(post.id))
    : [post, ...current];

  saveSavedPosts(userId, updated);
  return updated;
};

export const isPostSaved = (userId, postId) =>
  getSavedPosts(userId).some(
    post => String(post.id) === String(postId)
  );

export const removeSavedPost = (userId, postId) => {
  const updated = getSavedPosts(userId).filter(
    post => String(post.id) !== String(postId)
  );

  saveSavedPosts(userId, updated);
  return updated;
};
 