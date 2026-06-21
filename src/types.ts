export interface UserProfile {
  id: string;
  username: string;
  name: string;
  avatar: string;
  bio: string;
  coverImage?: string;
  coverColor: string;
  followersCount: number;
  followingCount: number;
  website?: string;
  location?: string;
  interests: string[];
  isPremium?: boolean;
}

export type MediaType = 'image' | 'video' | 'none';

export interface Post {
  id: string;
  userId: string;
  author: UserProfile;
  content: string;
  mediaUrl?: string;
  mediaType: MediaType;
  tags: string[];
  likes: string[]; // List of user IDs who liked
  likesCount: number;
  commentsCount: number;
  createdAt: string;
  isAiGenerated?: boolean;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  author: UserProfile;
  content: string;
  createdAt: string;
}

export type NotificationType = 'like' | 'comment' | 'follow' | 'post_mention' | 'system';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  sender?: UserProfile;
  postId?: string;
  content: string;
  createdAt: string;
  read: boolean;
}

export interface AppState {
  currentUser: UserProfile;
  profiles: Record<string, UserProfile>;
  posts: Post[];
  comments: Record<string, Comment[]>; // Key is postId
  notifications: Notification[];
  trendingTags: Array<{ tag: string; count: number }>;
  followingIds: string[]; // List of user IDs current user follows
}
