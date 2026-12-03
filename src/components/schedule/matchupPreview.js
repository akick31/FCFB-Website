export const isUpcomingGame = (game) =>
    Boolean(game) &&
    game.id != null &&
    game.game_id == null &&
    !game.started &&
    !game.finished &&
    game.home_score == null &&
    game.away_score == null;

export const scheduleIdOf = (game) => game?.id ?? null;
