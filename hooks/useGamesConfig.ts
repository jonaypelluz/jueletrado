import { GamesRoutes, isGameAvailable } from '@config/gamesRoutes';
import { GamesCards } from '@config/translations/Games';
import { GameCardPreConfig, GameCopy } from '@models/interfaces';
import { GameCardInfo, GameConfig } from '@models/types';

const createAllGamesConfig = (locale: string): GameCardInfo[] => {
    return GamesCards.filter((card: GameCardPreConfig) => isGameAvailable(card.id, locale)).map(
        (card: GameCardPreConfig) => ({
            id: card.id,
            link: GamesRoutes[locale][card.id],
            imgSrc: card.imgSrc,
            title: card.title[locale as keyof typeof card.title],
            subtitle: card.subtitle[locale as keyof typeof card.subtitle],
        }),
    );
};

const createGamesConfig = (locale: string, copy: GameCopy): GameConfig | null => {
    const card = GamesCards.find((game: GameCardPreConfig) => game.id === copy.id);

    if (card === undefined || !isGameAvailable(card.id, locale)) {
        return null;
    }

    return {
        id: card.id,
        link: GamesRoutes[locale][card.id],
        imgSrc: card.imgSrc,
        title: card.title[locale as keyof typeof card.title],
        description: copy.description[locale as keyof typeof copy.description],
        subtitle: card.subtitle[locale as keyof typeof card.subtitle],
        gameRules: copy.gameRules[locale as keyof typeof copy.gameRules],
    };
};

export { createGamesConfig, createAllGamesConfig };
