
export enum UserRole {
  GROWER = "Grower",
  PROCESSOR = "Processor",
  SELLER = "Seller",
  RESEARCHER = "Researcher",
  ENTHUSIAST = "Enthusiast",
  COMPANY = "Company",
}

export interface UserProfile {
  id: string;
  email: string;
  password: string;
  name: string;
  role: UserRole;
  avatarUrl: string;
  coverPhotoUrl: string;
  location: string;
  bio: string;
  isCompany: boolean;
  isAdmin?: boolean;
  connections: string[]; // Array of user IDs
  // FIX: The `connectionRequests` property should be an array type to match its usage.
  connectionRequests: { fromUserId: string }[]; // Array of incoming request objects
}

export enum ContributionType {
  QUESTION = "Question",
  KNOWLEDGE = "Knowledge Sharing",
  SERVICE = "Service Offer",
}

export interface Comment {
  id: string;
  authorId: string;
  content: string;
  timestamp: string;
}

export interface Post {
  id: string;
  authorId: string;
  type: ContributionType;
  title: string;
  content: string;
  imageUrl?: string;
  videoUrl?: string;
  timestamp: string;
  likedBy: string[];
  comments: Comment[];
  serviceTags?: string[];
}
