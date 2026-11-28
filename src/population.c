#include <stddef.h>
#include "population.h"

int countAliveColonists(const struct Game *game) {
    if (game == NULL) {
        return 0;
    }

    int count = 0;
    for (int i = 0; i < game->populationCount; i++) {
        if (game->colonists[i].isAlive) {
            count++;
        }
    }

    return count;
}

int findColonistById(const struct Game *game, int colonistId) {
    if (game == NULL) {
        return -1;
    }

    for (int i = 0; i < game->populationCount; i++) {
        if (game->colonists[i].id == colonistId) {
            return i;
        }
    }

    return -1;
}

int assignColonistJob(struct Game *game, int colonistId, enum Occupation newJob) {
    if (game == NULL) {
        return 0;
    }

    if (newJob < ENGINEER || newJob > WORKER) {
        return 0;
    }

    int index = findColonistById(game, colonistId);
    if (index == -1 || !game->colonists[index].isAlive) {
        return 0;
    }

    game->colonists[index].occupation = newJob;
    return 1;
}

void sortColonistsByHealth(struct Game *game) {
    if (game == NULL || game->populationCount <= 1) {
        return;
    }

    for (int i = 0; i < game->populationCount - 1; i++) {
        for (int j = 0; j < game->populationCount - 1 - i; j++) {
            int shouldSwap = 0;

            if (!game->colonists[j].isAlive && game->colonists[j + 1].isAlive) {
                shouldSwap = 1;
            } else if (game->colonists[j].isAlive && game->colonists[j + 1].isAlive &&
                       game->colonists[j].health > game->colonists[j + 1].health) {
                shouldSwap = 1;
            }

            if (shouldSwap) {
                struct Population temp = game->colonists[j];
                game->colonists[j] = game->colonists[j + 1];
                game->colonists[j + 1] = temp;
            }
        }
    }
}

void updateDailyPopulation(struct Game *game, struct ResourceShortage shortage) {
    if (game == NULL) {
        return;
    }

    int healthDelta = 0;
    int moraleDelta = 0;

    for (int i = 0; i < game->buildingCount; i++) {
        if (game->buildings[i].isActive && game->buildings[i].health > 0) {
            if (game->buildings[i].type == MEDICAL_CENTER) {
                healthDelta += 5 * game->buildings[i].level;
            } else if (game->buildings[i].type == RECREATION_CENTER) {
                moraleDelta += 5 * game->buildings[i].level;
            }
        }
    }

    if (shortage.foodShortage) {
        healthDelta -= 15;
        moraleDelta -= 10;
    }
    if (shortage.waterShortage) {
        healthDelta -= 20;
        moraleDelta -= 10;
    }
    if (shortage.oxygenShortage) {
        healthDelta -= 40;
        moraleDelta -= 20;
    }
    if (shortage.energyShortage) {
        moraleDelta -= 10;
    }

    if (!shortage.foodShortage && !shortage.waterShortage && !shortage.oxygenShortage) {
        healthDelta += 2;
        moraleDelta += 1;
    }

    for (int i = 0; i < game->populationCount; i++) {
        if (!game->colonists[i].isAlive) {
            continue;
        }

        game->colonists[i].health += healthDelta;
        game->colonists[i].morale += moraleDelta;

        if (game->colonists[i].health > 100) {
            game->colonists[i].health = 100;
        }
        if (game->colonists[i].morale > 100) {
            game->colonists[i].morale = 100;
        }
        if (game->colonists[i].morale < 0) {
            game->colonists[i].morale = 0;
        }

        if (game->colonists[i].health <= 0) {
            game->colonists[i].health = 0;
            game->colonists[i].morale = 0;
            game->colonists[i].productivity = 0;
            game->colonists[i].isAlive = 0;
            game->totalDeaths++;
        } else {
            int prod = game->colonists[i].morale + 20;
            if (game->colonists[i].health < 50) {
                prod -= 30;
            }
            if (prod > 100) {
                prod = 100;
            }
            if (prod < 0) {
                prod = 0;
            }
            game->colonists[i].productivity = prod;
        }
    }

    int alive = countAliveColonists(game);
    if (alive == 0) {
        game->status = STATUS_GAME_OVER;
        game->isRunning = 0;
    } else if (shortage.oxygenShortage || alive <= 5) {
        game->status = STATUS_CRITICAL;
    } else if (shortage.foodShortage || shortage.waterShortage || shortage.energyShortage) {
        game->status = STATUS_WARNING;
    } else {
        game->status = STATUS_STABLE;
    }
}
