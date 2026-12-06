import { useEffect, useState } from 'react';
import { getGameFieldPreview, releaseGameField } from '../api/stadiumApi';

export const useGameField = (gameId) => {
    const [field, setField] = useState(null);

    useEffect(() => {
        let active = true;
        setField(null);
        if (gameId != null) {
            getGameFieldPreview(gameId)
                .then((loaded) => active && setField(loaded))
                .catch((error) => {
                    if (active) {
                        console.error('Failed to load game field:', error);
                    }
                });
        }
        return () => {
            active = false;
            if (gameId != null) {
                releaseGameField(gameId);
            }
        };
    }, [gameId]);

    return field;
};
