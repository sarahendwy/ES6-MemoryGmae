import { Icard } from "./card.model";
export interface Iprepare {
    cards: Icard[];
    selectedCard_1: Icard | null;
    selectedCard_2: Icard | null;
    selectedIndex_1: number | null;
    selectedIndex_2: number | null;
    progress: number;
    fullTrack: HTMLAudioElement;
    flipAudio: HTMLAudioElement;
    goodAudio: HTMLAudioElement;
    failAudio: HTMLAudioElement;
    gameOverAudio: HTMLAudioElement;
}
//# sourceMappingURL=prepare.model.d.ts.map