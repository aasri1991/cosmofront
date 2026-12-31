import { createContext, useContext } from "react";

export interface EmbedState {
  src: string;
  title: string;
  shown: boolean;
  show: () => void;
}

export const EmbedContext = createContext<EmbedState | undefined>(undefined);

export function useEmbed(part: string): EmbedState {
  const state = useContext(EmbedContext);
  if (state === undefined) {
    throw new Error(`Embed.${part} goes inside Embed.Root.`);
  }
  return state;
}
