export interface WatchlistState {
  /** In the order they were starred. */
  symbols: string[];
  /** False until the saved watchlist has been read from storage. */
  isLoaded: boolean;
}

export interface WatchlistButtonProps {
  symbol: string;
}

export interface WatchlistCardProps {
  symbol: string;
  width: number;
}
