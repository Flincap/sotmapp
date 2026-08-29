export type Message = {
  id: string;
  title: string;
  speaker: string;
  size?: string;
  downloadUrl: string;
  imageUrl?: string;
  date: string;
  category: string[];
  isSeries: boolean;
  seriesTitle?: string;
  specialMeeting: boolean;
  specialMeetingName?: string;
  description?: string;
  duration?: number;
  createdAt: string;
  updatedAt: string;
  featured: boolean;
};

export type Speaker = {
  id: string;
  name: string;
  messageCount: number;
  createdAt: string;
  updatedAt: string;
};

export type Series = {
  id: string;
  title: string;
  messageCount: number;
  createdAt: string;
  updatedAt: string;
};

export interface Admin {
  id: string;
  email: string;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  createdAt: string;
  updatedAt: string;
}
