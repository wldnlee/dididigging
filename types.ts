
export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  year?: string;
  duration?: string;
  thumbnail: string;
  youtubeId?: string;
  youtubeMusicUrl?: string;
}

export enum ViewState {
  HOME = 'HOME',
  SEARCH_RESULTS = 'SEARCH_RESULTS',
  DETAIL = 'DETAIL',
  SAVED = 'SAVED'
}
