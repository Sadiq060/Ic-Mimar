export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  links?: { uri: string; title: string }[];
}
