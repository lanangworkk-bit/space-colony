#include <stdio.h>
#include <stdlib.h>
#include <time.h>
#include "game.h"
#include "research.h"

void initResources(struct Resources *resources) {
    if (resources == NULL) {
        return;
    }

    resources->food = INITIAL_FOOD;
    resources->water = INITIAL_WATER;
    resources->oxygen = INITIAL_OXYGEN;
    resources->energy = INITIAL_ENERGY;
    resources->material = INITIAL_MATERIAL;
    resources->researchPoints = 0;
}

void initPopulation(struct Game *game) {
    if (game == NULL) {
        return;
    }

    game->populationCount = STARTING_POPULATION;

    for (int i = 0; i < STARTING_POPULATION; i++) {
        game->colonists[i].id = i;
        snprintf(game->colonists[i].name, sizeof(game->colonists[i].name), "Colonist-%02d", i + 1);
        game->colonists[i].health = 100;
        game->colonists[i].morale = 80;
        game->colonists[i].productivity = 100;
        game->colonists[i].occupation = (enum Occupation)(i % 5);
        game->colonists[i].isAlive = 1;
    }
}

void initMap(struct Game *game) {
    if (game == NULL) {
        return;
    }

    for (int y = 0; y < MAP_SIZE; y++) {
        for (int x = 0; x < MAP_SIZE; x++) {
            game->map[y][x].buildingId = -1;

            if (x >= 3 && x <= 6 && y >= 3 && y <= 6) {
                game->map[y][x].isExplored = 1;
            } else {
                game->map[y][x].isExplored = 0;
            }

            if (x >= 4 && x <= 5 && y >= 4 && y <= 5) {
                game->map[y][x].type = PLAIN;
            } else {
                int roll = rand() % 100;
                if (roll < 60) {
                    game->map[y][x].type = PLAIN;
                } else if (roll < 75) {
                    game->map[y][x].type = WATER_SOURCE;
                } else if (roll < 90) {
                    game->map[y][x].type = MINERAL_DEPOSIT;
                } else {
                    game->map[y][x].type = ROCKY;
                }
            }
        }
    }
}

void initGame(struct Game *game) {
    if (game == NULL) {
        return;
    }

    srand((unsigned int)time(NULL));

    game->day = 1;
    game->status = STATUS_STABLE;
    game->isRunning = 1;

    game->buildingCount = 0;
    game->technologyCount = 0;

    game->totalDeaths = 0;
    game->totalExplorations = 0;
    game->score = 0;

    initResources(&game->resources);
    initPopulation(game);
    initMap(game);
    initTechnologies(game);
}

void printColonyStatus(const struct Game *game) {
    if (game == NULL) {
        return;
    }

    const char *statusText = "UNKNOWN";
    switch (game->status) {
        case STATUS_STABLE:
            statusText = "STABLE";
            break;
        case STATUS_WARNING:
            statusText = "WARNING";
            break;
        case STATUS_CRITICAL:
            statusText = "CRITICAL";
            break;
        case STATUS_GAME_OVER:
            statusText = "GAME OVER";
            break;
    }

    int aliveCount = 0;
    for (int i = 0; i < game->populationCount; i++) {
        if (game->colonists[i].isAlive) {
            aliveCount++;
        }
    }

    printf("\n=== NOVA-7 COLONY DASHBOARD (DAY %d) ===\n", game->day);
    printf("Colony Status : %s\n", statusText);
    printf("Population    : %d alive / %d total\n", aliveCount, game->populationCount);
    printf("Buildings     : %d / %d\n", game->buildingCount, MAX_BUILDINGS);
    printf("--- Resources ---\n");
    printf("Food: %d | Water: %d | Oxygen: %d\n",
           game->resources.food, game->resources.water, game->resources.oxygen);
    printf("Energy: %d | Material: %d | Research: %d\n",
           game->resources.energy, game->resources.material, game->resources.researchPoints);
    printf("========================================\n");
}
