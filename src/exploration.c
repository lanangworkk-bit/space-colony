#include <stdio.h>
#include <stdlib.h>
#include "exploration.h"

static int hasExploredNeighbor(const struct Game *game, int x, int y) {
    const int dx[4] = {0, 0, -1, 1};
    const int dy[4] = {-1, 1, 0, 0};

    for (int i = 0; i < 4; i++) {
        int nx = x + dx[i];
        int ny = y + dy[i];
        if (nx >= 0 && nx < MAP_SIZE && ny >= 0 && ny < MAP_SIZE) {
            if (game->map[ny][nx].isExplored == 1) {
                return 1;
            }
        }
    }
    return 0;
}

static int hasAnyExploredTile(const struct Game *game) {
    for (int y = 0; y < MAP_SIZE; y++) {
        for (int x = 0; x < MAP_SIZE; x++) {
            if (game->map[y][x].isExplored == 1) {
                return 1;
            }
        }
    }
    return 0;
}

static int collectAliveIndices(const struct Game *game, int *indices, int maxCount) {
    int count = 0;
    for (int i = 0; i < game->populationCount && count < maxCount; i++) {
        if (game->colonists[i].isAlive) {
            indices[count++] = i;
        }
    }
    return count;
}

struct ExplorationResult exploreTile(struct Game *game, int x, int y) {
    struct ExplorationResult result = {0, ""};

    if (game == NULL) {
        snprintf(result.message, sizeof(result.message), "Invalid game state.");
        return result;
    }

    if (x < 0 || x >= MAP_SIZE || y < 0 || y >= MAP_SIZE) {
        snprintf(result.message, sizeof(result.message),
                 "Coordinates (%d, %d) are out of bounds.", x, y);
        return result;
    }

    if (game->map[y][x].isExplored == 1) {
        snprintf(result.message, sizeof(result.message),
                 "Tile (%d, %d) has already been explored.", x, y);
        return result;
    }

    int aliveIndices[MAX_POPULATION];
    int aliveCount = collectAliveIndices(game, aliveIndices, MAX_POPULATION);
    if (aliveCount <= 0) {
        snprintf(result.message, sizeof(result.message),
                 "No alive colonists available for an expedition.");
        return result;
    }

    if (hasAnyExploredTile(game) && !hasExploredNeighbor(game, x, y)) {
        snprintf(result.message, sizeof(result.message),
                 "Tile (%d, %d) must be adjacent to an explored tile.", x, y);
        return result;
    }

    game->map[y][x].isExplored = 1;
    game->totalExplorations++;
    result.success = 1;

    switch (game->map[y][x].type) {
        case MINERAL_DEPOSIT: {
            int found = 25 + (rand() % 21);
            game->resources.material += found;
            snprintf(result.message, sizeof(result.message),
                     "Explored (%d, %d): Mineral deposit found! +%d Material.",
                     x, y, found);
            break;
        }
        case WATER_SOURCE: {
            int found = 25 + (rand() % 16);
            game->resources.water += found;
            snprintf(result.message, sizeof(result.message),
                     "Explored (%d, %d): Subsurface ice aquifer found! +%d Water.",
                     x, y, found);
            break;
        }
        case PLAIN: {
            int roll = rand() % 3;
            if (roll == 0) {
                game->resources.food += 15;
                snprintf(result.message, sizeof(result.message),
                         "Explored (%d, %d): Edible flora samples collected (+15 Food).",
                         x, y);
            } else if (roll == 1) {
                game->resources.oxygen += 15;
                snprintf(result.message, sizeof(result.message),
                         "Explored (%d, %d): Salvaged oxygen canisters (+15 Oxygen).",
                         x, y);
            } else {
                game->resources.researchPoints += 10;
                snprintf(result.message, sizeof(result.message),
                         "Explored (%d, %d): Unusual geological data recorded (+10 Research).",
                         x, y);
            }
            break;
        }
        case ROCKY: {
            int materialFound = 10 + (rand() % 11);
            game->resources.material += materialFound;

            if (rand() % 2 == 0) {
                int chosenIdx = aliveIndices[rand() % aliveCount];
                struct Population *colonist = &game->colonists[chosenIdx];
                colonist->health -= 10;

                if (colonist->health <= 0) {
                    colonist->health = 0;
                    colonist->morale = 0;
                    colonist->productivity = 0;
                    colonist->isAlive = 0;
                    game->totalDeaths++;
                    if (aliveCount - 1 <= 0) {
                        game->status = STATUS_GAME_OVER;
                        game->isRunning = 0;
                    }
                    snprintf(result.message, sizeof(result.message),
                             "Explored (%d, %d): Rocky landslide killed %.30s! +%d Material.",
                             x, y, colonist->name, materialFound);
                } else {
                    snprintf(result.message, sizeof(result.message),
                             "Explored (%d, %d): Rocky hazard injured %.30s (-10 HP), +%d Material.",
                             x, y, colonist->name, materialFound);
                }
            } else {
                snprintf(result.message, sizeof(result.message),
                         "Explored (%d, %d): Navigated rocky terrain safely! +%d Material.",
                         x, y, materialFound);
            }
            break;
        }
    }

    return result;
}
