'use client';

import React from 'react';
import Link from 'next/link';
import { createAllGamesConfig } from '@hooks/useGamesConfig';
import { GameCardInfo } from '@models/types';
import { useWordsContext } from '@store/WordsContext';
import '@styles/Cards.scss';

const GamesList: React.FC = () => {
    const { locale } = useWordsContext();
    const gamesConfig = createAllGamesConfig(locale);

    return (
        <>
            {gamesConfig.length > 0 &&
                gamesConfig.map((game: GameCardInfo, index: number) => (
                    <div key={index}>
                        <Link href={game.link}>
                            <div className="card">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    alt={game.title}
                                    src={game.imgSrc}
                                    width={480}
                                    height={480}
                                    loading={index >= 4 ? 'lazy' : 'eager'}
                                />
                                <div className="card-meta">
                                    <h3>{game.title}</h3>
                                    <p>{game.subtitle}</p>
                                </div>
                            </div>
                        </Link>
                    </div>
                ))}
        </>
    );
};

const Games: React.FC = () => {
    return (
        <div className="content-wrapper">
            <div className="cards-grid">
                <GamesList />
            </div>
        </div>
    );
};

export default Games;
